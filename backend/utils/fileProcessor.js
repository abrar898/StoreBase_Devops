const sharp = require('sharp');
const pdfParse = require('pdf-parse');
const fs = require('fs').promises;
const path = require('path');

/**
 * Process uploaded file based on its type
 * @param {Object} file - The uploaded file object
 * @param {String} filePath - Full path to the file
 * @returns {Object} - Metadata extracted from processing
 */
const processFile = async (file, filePath) => {
    const metadata = {
        compressed: false,
        originalSize: file.size
    };

    try {
        if (file.mimetype.startsWith('image/')) {
            // Process images
            const imageMetadata = await processImage(filePath, file.mimetype);
            Object.assign(metadata, imageMetadata);
        } else if (file.mimetype === 'application/pdf') {
            // Process PDFs
            const pdfMetadata = await processPdf(filePath);
            Object.assign(metadata, pdfMetadata);
        }
    } catch (error) {
        console.error('File processing error:', error.message);
    }

    return metadata;
};

/**
 * Process and optionally compress images
 * @param {String} filePath - Path to the image file
 * @param {String} mimeType - MIME type of the image
 * @returns {Object} - Image metadata
 */
const processImage = async (filePath, mimeType) => {
    const metadata = {};

    try {
        const image = sharp(filePath);
        const imageInfo = await image.metadata();

        metadata.width = imageInfo.width;
        metadata.height = imageInfo.height;

        // Compress large images (larger than 2MB)
        const stats = await fs.stat(filePath);
        if (stats.size > 2 * 1024 * 1024) {
            const ext = path.extname(filePath).toLowerCase();
            const compressedPath = filePath.replace(ext, `_compressed${ext}`);

            let compressedImage;

            if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
                compressedImage = await image
                    .jpeg({ quality: 80, progressive: true })
                    .toFile(compressedPath);
            } else if (mimeType === 'image/png') {
                compressedImage = await image
                    .png({ compressionLevel: 8 })
                    .toFile(compressedPath);
            } else if (mimeType === 'image/webp') {
                compressedImage = await image
                    .webp({ quality: 80 })
                    .toFile(compressedPath);
            }

            if (compressedImage && compressedImage.size < stats.size) {
                // Replace original with compressed
                await fs.unlink(filePath);
                await fs.rename(compressedPath, filePath);
                metadata.compressed = true;
                metadata.originalSize = stats.size;
            } else if (compressedImage) {
                // Keep original if compressed is larger
                await fs.unlink(compressedPath);
            }
        }

        // Generate thumbnail
        const thumbnailDir = path.join(path.dirname(filePath), 'thumbnails');
        await fs.mkdir(thumbnailDir, { recursive: true });

        const thumbnailPath = path.join(
            thumbnailDir,
            `thumb_${path.basename(filePath)}`
        );

        await sharp(filePath)
            .resize(200, 200, { fit: 'cover' })
            .jpeg({ quality: 70 })
            .toFile(thumbnailPath);

        metadata.thumbnailPath = thumbnailPath;

    } catch (error) {
        console.error('Image processing error:', error.message);
    }

    return metadata;
};

/**
 * Process PDF files to extract text and metadata
 * @param {String} filePath - Path to the PDF file
 * @returns {Object} - PDF metadata including extracted text
 */
const processPdf = async (filePath) => {
    const metadata = {};

    try {
        const dataBuffer = await fs.readFile(filePath);
        const pdfData = await pdfParse(dataBuffer);

        metadata.pageCount = pdfData.numpages;

        // Store first 10000 characters of extracted text for search
        metadata.extractedText = pdfData.text
            .substring(0, 10000)
            .replace(/\s+/g, ' ')
            .trim();

    } catch (error) {
        console.error('PDF processing error:', error.message);
    }

    return metadata;
};

/**
 * Delete file and its associated files (thumbnails, etc.)
 * @param {String} filePath - Path to the file
 */
const deleteFile = async (filePath) => {
    try {
        // Delete main file
        await fs.unlink(filePath);

        // Try to delete thumbnail if exists
        const thumbnailPath = path.join(
            path.dirname(filePath),
            'thumbnails',
            `thumb_${path.basename(filePath)}`
        );

        try {
            await fs.unlink(thumbnailPath);
        } catch (err) {
            // Thumbnail might not exist
        }

    } catch (error) {
        console.error('File deletion error:', error.message);
        throw error;
    }
};

/**
 * Format bytes to human readable string
 * @param {Number} bytes - Size in bytes
 * @returns {String} - Formatted size string
 */
const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get file extension icon class
 * @param {String} mimeType - MIME type of the file
 * @returns {String} - Icon class name
 */
const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'spreadsheet';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'presentation';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'archive';
    return 'file';
};

module.exports = {
    processFile,
    processImage,
    processPdf,
    deleteFile,
    formatBytes,
    getFileIcon
};
