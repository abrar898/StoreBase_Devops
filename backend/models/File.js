const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const fileSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: [true, 'Filename is required']
    },
    originalName: {
        type: String,
        required: [true, 'Original filename is required']
    },
    mimeType: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    folder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        default: null
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    shareToken: {
        type: String,
        default: null
    },
    shareExpiry: {
        type: Date,
        default: null
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    metadata: {
        // For images
        width: Number,
        height: Number,
        // For PDFs
        pageCount: Number,
        extractedText: String,
        // For all files
        compressed: Boolean,
        originalSize: Number
    },
    tags: [{
        type: String,
        trim: true
    }],
    isFavorite: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Generate share token
fileSchema.methods.generateShareToken = function (expiryDays = 7) {
    this.shareToken = uuidv4();
    this.shareExpiry = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);
    return this.shareToken;
};

// Check if share link is valid
fileSchema.methods.isShareValid = function () {
    if (!this.shareToken) return false;
    if (this.shareExpiry && new Date() > this.shareExpiry) return false;
    return true;
};

// Get file type category
fileSchema.methods.getFileCategory = function () {
    const mimeType = this.mimeType;
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'spreadsheet';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'presentation';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'archive';
    return 'other';
};

// Format file size
fileSchema.methods.getFormattedSize = function () {
    const bytes = this.size;
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Update timestamp on modification
fileSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// Index for faster queries
fileSchema.index({ user: 1, isDeleted: 1, createdAt: -1 });
fileSchema.index({ shareToken: 1 });
fileSchema.index({ tags: 1 });

module.exports = mongoose.model('File', fileSchema);
