const Folder = require('../models/Folder');
const File = require('../models/File');

/**
 * @desc    Create folder
 * @route   POST /api/folders
 * @access  Private
 */
exports.createFolder = async (req, res) => {
    try {
        const { name, parentId, color } = req.body;

        // Check if folder already exists in the same location
        const existingFolder = await Folder.findOne({
            name,
            user: req.user.id,
            parent: parentId || null,
            isDeleted: false
        });

        if (existingFolder) {
            return res.status(400).json({
                success: false,
                message: 'Folder with this name already exists in this location'
            });
        }

        const folder = await Folder.create({
            name,
            user: req.user.id,
            parent: parentId || null,
            color: color || '#6366f1'
        });

        res.status(201).json({
            success: true,
            folder: {
                id: folder._id,
                name: folder.name,
                parent: folder.parent,
                path: folder.path,
                color: folder.color,
                createdAt: folder.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating folder',
            error: error.message
        });
    }
};

/**
 * @desc    Get all folders for user
 * @route   GET /api/folders
 * @access  Private
 */
exports.getFolders = async (req, res) => {
    try {
        const { parent } = req.query;

        const query = {
            user: req.user.id,
            isDeleted: false
        };

        // If parent is specified, filter by it; otherwise show root folders
        if (parent && parent !== 'null' && parent !== 'root' && parent !== 'undefined') {
            query.parent = parent;
        } else {
            query.parent = null; // Root folders
        }

        const folders = await Folder.find(query)
            .sort({ name: 1 })
            .populate('parent', 'name');

        // Get file count for each folder
        const foldersWithCount = await Promise.all(
            folders.map(async (folder) => {
                const fileCount = await File.countDocuments({
                    folder: folder._id,
                    isDeleted: false
                });

                const subfolderCount = await Folder.countDocuments({
                    parent: folder._id,
                    isDeleted: false
                });

                return {
                    id: folder._id,
                    name: folder.name,
                    parent: folder.parent,
                    path: folder.path,
                    color: folder.color,
                    fileCount,
                    subfolderCount,
                    createdAt: folder.createdAt
                };
            })
        );

        res.status(200).json({
            success: true,
            count: folders.length,
            folders: foldersWithCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching folders',
            error: error.message
        });
    }
};

/**
 * @desc    Get single folder with contents
 * @route   GET /api/folders/:id
 * @access  Private
 */
exports.getFolder = async (req, res) => {
    try {
        const folder = await Folder.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        }).populate('parent', 'name');

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: 'Folder not found'
            });
        }

        // Get subfolders
        const subfolders = await Folder.find({
            parent: folder._id,
            isDeleted: false
        }).sort({ name: 1 });

        // Get files in folder
        const files = await File.find({
            folder: folder._id,
            isDeleted: false
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            folder: {
                id: folder._id,
                name: folder.name,
                parent: folder.parent,
                path: folder.getFullPath(),
                color: folder.color,
                createdAt: folder.createdAt
            },
            subfolders: subfolders.map(f => ({
                id: f._id,
                name: f.name,
                color: f.color
            })),
            files: files.map(f => ({
                id: f._id,
                originalName: f.originalName,
                mimeType: f.mimeType,
                size: f.size,
                createdAt: f.createdAt
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching folder',
            error: error.message
        });
    }
};

/**
 * @desc    Update folder
 * @route   PUT /api/folders/:id
 * @access  Private
 */
exports.updateFolder = async (req, res) => {
    try {
        const folder = await Folder.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: 'Folder not found'
            });
        }

        const { name, color } = req.body;

        if (name) folder.name = name;
        if (color) folder.color = color;

        await folder.save();

        res.status(200).json({
            success: true,
            folder: {
                id: folder._id,
                name: folder.name,
                color: folder.color
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating folder',
            error: error.message
        });
    }
};

/**
 * @desc    Delete folder
 * @route   DELETE /api/folders/:id
 * @access  Private
 */
exports.deleteFolder = async (req, res) => {
    try {
        const folder = await Folder.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: 'Folder not found'
            });
        }

        // Soft delete folder
        folder.isDeleted = true;
        await folder.save();

        // Move files to root (or mark as deleted)
        await File.updateMany(
            { folder: folder._id },
            { folder: null }
        );

        // Soft delete subfolders
        await Folder.updateMany(
            { parent: folder._id },
            { isDeleted: true }
        );

        res.status(200).json({
            success: true,
            message: 'Folder deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting folder',
            error: error.message
        });
    }
};

/**
 * @desc    Move folder
 * @route   PUT /api/folders/:id/move
 * @access  Private
 */
exports.moveFolder = async (req, res) => {
    try {
        const folder = await Folder.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: 'Folder not found'
            });
        }

        const { targetFolderId } = req.body;

        // Prevent moving to itself or its children
        if (targetFolderId === folder._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot move folder into itself'
            });
        }

        folder.parent = targetFolderId || null;
        await folder.save();

        res.status(200).json({
            success: true,
            message: 'Folder moved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error moving folder',
            error: error.message
        });
    }
};

/**
 * @desc    Get folder breadcrumb path
 * @route   GET /api/folders/:id/breadcrumb
 * @access  Private
 */
exports.getBreadcrumb = async (req, res) => {
    try {
        const breadcrumb = [];
        let currentFolder = await Folder.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        while (currentFolder) {
            breadcrumb.unshift({
                id: currentFolder._id,
                name: currentFolder.name
            });

            if (currentFolder.parent) {
                currentFolder = await Folder.findById(currentFolder.parent);
            } else {
                currentFolder = null;
            }
        }

        // Add root
        breadcrumb.unshift({
            id: null,
            name: 'My Files'
        });

        res.status(200).json({
            success: true,
            breadcrumb
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching breadcrumb',
            error: error.message
        });
    }
};
