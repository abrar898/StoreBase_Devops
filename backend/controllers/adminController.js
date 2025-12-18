const User = require('../models/User');
const File = require('../models/File');
const Folder = require('../models/Folder');
const { formatBytes } = require('../utils/fileProcessor');

/**
 * @desc    Get all users (admin)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
exports.getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search, role, status } = req.query;

        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (role) {
            query.role = role;
        }

        if (status === 'active') {
            query.isActive = true;
        } else if (status === 'inactive') {
            query.isActive = false;
        }

        const skip = (page - 1) * limit;

        const users = await User.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .select('-password');

        const total = await User.countDocuments(query);

        // Get file count for each user
        const usersWithStats = await Promise.all(
            users.map(async (user) => {
                const fileCount = await File.countDocuments({
                    user: user._id,
                    isDeleted: false
                });

                return {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isActive: user.isActive,
                    storageUsed: user.storageUsed,
                    storageLimit: user.storageLimit,
                    formattedStorageUsed: formatBytes(user.storageUsed),
                    formattedStorageLimit: formatBytes(user.storageLimit),
                    storagePercentage: user.getStoragePercentage(),
                    fileCount,
                    lastLogin: user.lastLogin,
                    createdAt: user.createdAt
                };
            })
        );

        res.status(200).json({
            success: true,
            count: users.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            users: usersWithStats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
};

/**
 * @desc    Get single user (admin)
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const fileCount = await File.countDocuments({
            user: user._id,
            isDeleted: false
        });

        const folderCount = await Folder.countDocuments({
            user: user._id,
            isDeleted: false
        });

        // Get recent files
        const recentFiles = await File.find({
            user: user._id,
            isDeleted: false
        })
            .sort({ createdAt: -1 })
            .limit(10)
            .select('originalName mimeType size createdAt');

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                storageUsed: user.storageUsed,
                storageLimit: user.storageLimit,
                formattedStorageUsed: formatBytes(user.storageUsed),
                formattedStorageLimit: formatBytes(user.storageLimit),
                storagePercentage: user.getStoragePercentage(),
                fileCount,
                folderCount,
                lastLogin: user.lastLogin,
                createdAt: user.createdAt,
                recentFiles
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user',
            error: error.message
        });
    }
};

/**
 * @desc    Update user (admin)
 * @route   PUT /api/admin/users/:id
 * @access  Private/Admin
 */
exports.updateUser = async (req, res) => {
    try {
        const { name, email, role, isActive, storageLimit } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;
        if (typeof isActive === 'boolean') user.isActive = isActive;
        if (storageLimit) user.storageLimit = storageLimit;

        await user.save();

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                storageLimit: user.storageLimit
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
};

/**
 * @desc    Delete user (admin)
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent deleting yourself
        if (user._id.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        // Delete user's files and folders
        await File.deleteMany({ user: user._id });
        await Folder.deleteMany({ user: user._id });

        // Delete user
        await User.findByIdAndDelete(user._id);

        res.status(200).json({
            success: true,
            message: 'User and all associated data deleted'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
};

/**
 * @desc    Get dashboard stats (admin)
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
exports.getDashboardStats = async (req, res) => {
    try {
        // User stats
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ isActive: true });
        const adminCount = await User.countDocuments({ role: 'admin' });

        // File stats
        const totalFiles = await File.countDocuments({ isDeleted: false });
        const deletedFiles = await File.countDocuments({ isDeleted: true });

        // Storage stats
        const storageStats = await User.aggregate([
            {
                $group: {
                    _id: null,
                    totalStorageUsed: { $sum: '$storageUsed' },
                    totalStorageLimit: { $sum: '$storageLimit' }
                }
            }
        ]);

        const storage = storageStats[0] || { totalStorageUsed: 0, totalStorageLimit: 0 };

        // File type breakdown
        const fileTypeStats = await File.aggregate([
            { $match: { isDeleted: false } },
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

        // Recent uploads
        const recentUploads = await File.find({ isDeleted: false })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name email')
            .select('originalName mimeType size createdAt user');

        // Recent users
        const recentUsers = await User.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name email createdAt');

        // Daily uploads for last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const dailyUploads = await File.aggregate([
            {
                $match: {
                    createdAt: { $gte: sevenDaysAgo },
                    isDeleted: false
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    count: { $sum: 1 },
                    size: { $sum: '$size' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            success: true,
            stats: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    admins: adminCount
                },
                files: {
                    total: totalFiles,
                    deleted: deletedFiles
                },
                storage: {
                    used: storage.totalStorageUsed,
                    limit: storage.totalStorageLimit,
                    formattedUsed: formatBytes(storage.totalStorageUsed),
                    formattedLimit: formatBytes(storage.totalStorageLimit),
                    percentage: ((storage.totalStorageUsed / storage.totalStorageLimit) * 100).toFixed(2)
                },
                fileTypes: fileTypeStats,
                recentUploads: recentUploads.map(file => ({
                    id: file._id,
                    name: file.originalName,
                    size: formatBytes(file.size),
                    user: file.user ? file.user.name : 'Unknown',
                    date: file.createdAt
                })),
                recentUsers,
                dailyUploads
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats',
            error: error.message
        });
    }
};

/**
 * @desc    Get all files (admin)
 * @route   GET /api/admin/files
 * @access  Private/Admin
 */
exports.getAllFiles = async (req, res) => {
    try {
        const { page = 1, limit = 20, search, type, userId } = req.query;

        const query = { isDeleted: false };

        if (search) {
            query.originalName = { $regex: search, $options: 'i' };
        }

        if (type) {
            const typeFilters = {
                image: /^image\//,
                video: /^video\//,
                audio: /^audio\//,
                document: /application\/(pdf|msword|vnd\.openxmlformats)/
            };
            if (typeFilters[type]) {
                query.mimeType = { $regex: typeFilters[type] };
            }
        }

        if (userId) {
            query.user = userId;
        }

        const skip = (page - 1) * limit;

        const files = await File.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('user', 'name email');

        const total = await File.countDocuments(query);

        res.status(200).json({
            success: true,
            count: files.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            files: files.map(file => ({
                id: file._id,
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                formattedSize: formatBytes(file.size),
                user: file.user ? {
                    id: file.user._id,
                    name: file.user.name,
                    email: file.user.email
                } : null,
                downloadCount: file.downloadCount,
                isPublic: file.isPublic,
                createdAt: file.createdAt
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching files',
            error: error.message
        });
    }
};
