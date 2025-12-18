const File = require('../models/File');
const User = require('../models/User');
const { processFile, deleteFile, formatBytes } = require('../utils/fileProcessor');
const { sendUploadNotification, checkAndNotifyStorageLimit } = require('../utils/emailService');
const fs = require('fs').promises;
const path = require('path');

/**
 * @desc    Upload file
 * @route   POST /api/files/upload
 * @access  Private
 */
exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file'
            });
        }

        const filePath = req.file.path;
        const fileSize = req.file.size;

        // Check storage limit
        const user = await User.findById(req.user.id);
        if (user.storageUsed + fileSize > user.storageLimit) {
            // Delete uploaded file
            await fs.unlink(filePath);
            return res.status(400).json({
                success: false,
                message: 'Storage limit exceeded'
            });
        }

        // Process file (compress images, extract PDF text)
        const metadata = await processFile(req.file, filePath);

        // Get final file size after processing
        const stats = await fs.stat(filePath);
        const finalSize = stats.size;

        // Create file record
        const file = await File.create({
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: finalSize,
            path: filePath,
            user: req.user.id,
            folder: req.body.folderId || null,
            metadata,
            tags: req.body.tags ? req.body.tags.split(',').map(t => t.trim()) : []
        });

        // Update user storage
        user.storageUsed += finalSize;
        await user.save();

        // Send upload notification email (async, don't block response)
        sendUploadNotification(user, {
            originalName: file.originalName,
            formattedSize: formatBytes(file.size),
            mimeType: file.mimeType
        }).catch(err => console.error('Upload notification error:', err));

        // Check storage limit and send warning if needed (async)
        checkAndNotifyStorageLimit(user).catch(err =>
            console.error('Storage warning error:', err)
        );

        res.status(201).json({
            success: true,
            file: {
                id: file._id,
                filename: file.filename,
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                formattedSize: formatBytes(file.size),
                createdAt: file.createdAt,
                metadata: file.metadata
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error uploading file',
            error: error.message
        });
    }
};

/**
 * @desc    Get all files for user
 * @route   GET /api/files
 * @access  Private
 */
exports.getFiles = async (req, res) => {
    try {
        const { folder, search, type, sort, favorite, page = 1, limit = 20 } = req.query;

        // Build query
        const query = {
            user: req.user.id,
            isDeleted: false
        };

        // Filter by folder
        if (folder) {
            query.folder = folder;
        } else if (folder === null || folder === 'null') {
            query.folder = null; // Root folder
        }

        // Search by name or tags
        if (search) {
            query.$or = [
                { originalName: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } },
                { 'metadata.extractedText': { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by file type
        if (type) {
            const typeFilters = {
                image: /^image\//,
                video: /^video\//,
                audio: /^audio\//,
                document: /application\/(pdf|msword|vnd\.openxmlformats)/,
                archive: /application\/(zip|x-rar|x-tar|gzip)/
            };
            if (typeFilters[type]) {
                query.mimeType = { $regex: typeFilters[type] };
            }
        }

        // Filter favorites
        if (favorite === 'true') {
            query.isFavorite = true;
        }

        // Sort options
        let sortOption = { createdAt: -1 };
        if (sort === 'name') sortOption = { originalName: 1 };
        if (sort === 'size') sortOption = { size: -1 };
        if (sort === 'oldest') sortOption = { createdAt: 1 };

        // Pagination
        const skip = (page - 1) * limit;

        const files = await File.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(parseInt(limit))
            .populate('folder', 'name');

        const total = await File.countDocuments(query);

        // Format response
        const formattedFiles = files.map(file => {
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            return {
                id: file._id,
                filename: file.filename,
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                formattedSize: formatBytes(file.size),
                folder: file.folder,
                isFavorite: file.isFavorite,
                isPublic: file.isPublic,
                tags: file.tags,
                downloadCount: file.downloadCount,
                createdAt: file.createdAt,
                category: file.getFileCategory(),
                url: `${baseUrl}/uploads/${file.filename}`,
                thumbnailUrl: file.metadata && file.metadata.thumbnailPath
                    ? `${baseUrl}/uploads/thumbnails/thumb_${file.filename}`
                    : null
            };
        });

        res.status(200).json({
            success: true,
            count: files.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            files: formattedFiles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching files',
            error: error.message
        });
    }
};

/**
 * @desc    Get single file
 * @route   GET /api/files/:id
 * @access  Private
 */
exports.getFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        const baseUrl = `${req.protocol}://${req.get('host')}`;

        res.status(200).json({
            success: true,
            file: {
                id: file._id,
                filename: file.filename,
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                formattedSize: formatBytes(file.size),
                path: file.path,
                folder: file.folder,
                isPublic: file.isPublic,
                shareToken: file.shareToken,
                shareExpiry: file.shareExpiry,
                downloadCount: file.downloadCount,
                metadata: file.metadata,
                tags: file.tags,
                isFavorite: file.isFavorite,
                createdAt: file.createdAt,
                updatedAt: file.updatedAt,
                category: file.getFileCategory(),
                url: `${baseUrl}/uploads/${file.filename}`,
                thumbnailUrl: file.metadata && file.metadata.thumbnailPath
                    ? `${baseUrl}/uploads/thumbnails/thumb_${file.filename}`
                    : null
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching file',
            error: error.message
        });
    }
};

/**
 * @desc    Download file
 * @route   GET /api/files/:id/download
 * @access  Private
 */
exports.downloadFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        // Increment download count
        file.downloadCount += 1;
        await file.save();

        res.download(file.path, file.originalName);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error downloading file',
            error: error.message
        });
    }
};

/**
 * @desc    Delete file (soft delete)
 * @route   DELETE /api/files/:id
 * @access  Private
 */
exports.deleteFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        // Soft delete
        file.isDeleted = true;
        file.deletedAt = new Date();
        await file.save();

        // Update user storage
        const user = await User.findById(req.user.id);
        user.storageUsed -= file.size;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'File moved to trash'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting file',
            error: error.message
        });
    }
};

/**
 * @desc    Permanently delete file
 * @route   DELETE /api/files/:id/permanent
 * @access  Private
 */
exports.permanentDelete = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        // Delete from filesystem
        await deleteFile(file.path);

        // Delete from database
        await File.findByIdAndDelete(file._id);

        // Update user storage if not already deducted
        if (!file.isDeleted) {
            const user = await User.findById(req.user.id);
            user.storageUsed -= file.size;
            await user.save();
        }

        res.status(200).json({
            success: true,
            message: 'File permanently deleted'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error permanently deleting file',
            error: error.message
        });
    }
};

/**
 * @desc    Restore file from trash
 * @route   PUT /api/files/:id/restore
 * @access  Private
 */
exports.restoreFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: true
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found in trash'
            });
        }

        // Restore file
        file.isDeleted = false;
        file.deletedAt = null;
        await file.save();

        // Update user storage
        const user = await User.findById(req.user.id);
        user.storageUsed += file.size;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'File restored successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error restoring file',
            error: error.message
        });
    }
};

/**
 * @desc    Toggle favorite
 * @route   PUT /api/files/:id/favorite
 * @access  Private
 */
exports.toggleFavorite = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        file.isFavorite = !file.isFavorite;
        await file.save();

        res.status(200).json({
            success: true,
            isFavorite: file.isFavorite
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating favorite',
            error: error.message
        });
    }
};

/**
 * @desc    Generate share link
 * @route   POST /api/files/:id/share
 * @access  Private
 */
exports.generateShareLink = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        const expiryDays = req.body.expiryDays || 7;
        file.generateShareToken(expiryDays);
        file.isPublic = true;
        await file.save();

        const shareUrl = `${process.env.FRONTEND_URL}/share/${file.shareToken}`;

        res.status(200).json({
            success: true,
            shareToken: file.shareToken,
            shareUrl,
            shareExpiry: file.shareExpiry
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating share link',
            error: error.message
        });
    }
};

/**
 * @desc    Revoke share link
 * @route   DELETE /api/files/:id/share
 * @access  Private
 */
exports.revokeShareLink = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        file.shareToken = null;
        file.shareExpiry = null;
        file.isPublic = false;
        await file.save();

        res.status(200).json({
            success: true,
            message: 'Share link revoked'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error revoking share link',
            error: error.message
        });
    }
};

/**
 * @desc    Access shared file
 * @route   GET /api/files/share/:token
 * @access  Public
 */
exports.accessSharedFile = async (req, res) => {
    try {
        const file = await File.findOne({
            shareToken: req.params.token,
            isPublic: true,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'Shared file not found or link has expired'
            });
        }

        if (!file.isShareValid()) {
            return res.status(410).json({
                success: false,
                message: 'Share link has expired'
            });
        }

        res.status(200).json({
            success: true,
            file: {
                id: file._id,
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                formattedSize: formatBytes(file.size),
                category: file.getFileCategory()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error accessing shared file',
            error: error.message
        });
    }
};

/**
 * @desc    Download shared file
 * @route   GET /api/files/share/:token/download
 * @access  Public
 */
exports.downloadSharedFile = async (req, res) => {
    try {
        const file = await File.findOne({
            shareToken: req.params.token,
            isPublic: true,
            isDeleted: false
        });

        if (!file || !file.isShareValid()) {
            return res.status(404).json({
                success: false,
                message: 'Shared file not found or link has expired'
            });
        }

        // Increment download count
        file.downloadCount += 1;
        await file.save();

        res.download(file.path, file.originalName);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error downloading shared file',
            error: error.message
        });
    }
};

/**
 * @desc    Get deleted files (trash)
 * @route   GET /api/files/trash
 * @access  Private
 */
exports.getTrash = async (req, res) => {
    try {
        const files = await File.find({
            user: req.user.id,
            isDeleted: true
        }).sort({ deletedAt: -1 });

        const formattedFiles = files.map(file => ({
            id: file._id,
            originalName: file.originalName,
            mimeType: file.mimeType,
            size: file.size,
            formattedSize: formatBytes(file.size),
            deletedAt: file.deletedAt,
            category: file.getFileCategory()
        }));

        res.status(200).json({
            success: true,
            count: files.length,
            files: formattedFiles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching trash',
            error: error.message
        });
    }
};

/**
 * @desc    Empty trash
 * @route   DELETE /api/files/trash/empty
 * @access  Private
 */
exports.emptyTrash = async (req, res) => {
    try {
        const files = await File.find({
            user: req.user.id,
            isDeleted: true
        });

        // Delete files from filesystem
        for (const file of files) {
            try {
                await deleteFile(file.path);
            } catch (err) {
                console.error(`Error deleting file ${file.path}:`, err.message);
            }
        }

        // Delete from database
        await File.deleteMany({
            user: req.user.id,
            isDeleted: true
        });

        res.status(200).json({
            success: true,
            message: `${files.length} files permanently deleted`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error emptying trash',
            error: error.message
        });
    }
};

/**
 * @desc    Update file tags
 * @route   PUT /api/files/:id/tags
 * @access  Private
 */
exports.updateTags = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        file.tags = req.body.tags || [];
        await file.save();

        res.status(200).json({
            success: true,
            tags: file.tags
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating tags',
            error: error.message
        });
    }
};

/**
 * @desc    Move file to folder
 * @route   PUT /api/files/:id/move
 * @access  Private
 */
exports.moveFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'File not found'
            });
        }

        file.folder = req.body.folderId || null;
        await file.save();

        res.status(200).json({
            success: true,
            message: 'File moved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error moving file',
            error: error.message
        });
    }
};

/**
 * @desc    Get storage stats
 * @route   GET /api/files/stats
 * @access  Private
 */
exports.getStorageStats = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        // Get file type breakdown
        const typeStats = await File.aggregate([
            { $match: { user: user._id, isDeleted: false } },
            {
                $group: {
                    _id: {
                        $switch: {
                            branches: [
                                { case: { $regexMatch: { input: '$mimeType', regex: /^image\// } }, then: 'Images' },
                                { case: { $regexMatch: { input: '$mimeType', regex: /^video\// } }, then: 'Videos' },
                                { case: { $regexMatch: { input: '$mimeType', regex: /^audio\// } }, then: 'Audio' },
                                { case: { $eq: ['$mimeType', 'application/pdf'] }, then: 'PDFs' },
                                { case: { $regexMatch: { input: '$mimeType', regex: /document|word/ } }, then: 'Documents' }
                            ],
                            default: 'Other'
                        }
                    },
                    count: { $sum: 1 },
                    size: { $sum: '$size' }
                }
            }
        ]);

        // Get recent uploads
        const recentUploads = await File.find({
            user: req.user.id,
            isDeleted: false
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('originalName mimeType size createdAt');

        res.status(200).json({
            success: true,
            stats: {
                storageUsed: user.storageUsed,
                storageLimit: user.storageLimit,
                storagePercentage: user.getStoragePercentage(),
                formattedUsed: formatBytes(user.storageUsed),
                formattedLimit: formatBytes(user.storageLimit),
                typeBreakdown: typeStats,
                recentUploads: recentUploads.map(file => ({
                    id: file._id,
                    name: file.originalName,
                    size: formatBytes(file.size),
                    date: file.createdAt
                }))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching storage stats',
            error: error.message
        });
    }
};
