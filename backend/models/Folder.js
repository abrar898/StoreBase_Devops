const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Folder name is required'],
        trim: true,
        maxlength: [100, 'Folder name cannot be more than 100 characters']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        default: null
    },
    path: {
        type: String,
        default: '/'
    },
    color: {
        type: String,
        default: '#6366f1' // Default indigo color
    },
    isDeleted: {
        type: Boolean,
        default: false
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

// Update path before saving
folderSchema.pre('save', async function (next) {
    if (this.isModified('parent') || this.isNew) {
        if (this.parent) {
            const parentFolder = await this.constructor.findById(this.parent);
            if (parentFolder) {
                this.path = `${parentFolder.path}${parentFolder.name}/`;
            }
        } else {
            this.path = '/';
        }
    }
    this.updatedAt = new Date();
    next();
});

// Get full path
folderSchema.methods.getFullPath = function () {
    return `${this.path}${this.name}`;
};

// Index for faster queries
folderSchema.index({ user: 1, parent: 1, isDeleted: 1 });

module.exports = mongoose.model('Folder', folderSchema);
