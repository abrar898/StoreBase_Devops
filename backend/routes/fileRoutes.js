const express = require('express');
const router = express.Router();
const {
    uploadFile,
    getFiles,
    getFile,
    downloadFile,
    deleteFile,
    permanentDelete,
    restoreFile,
    toggleFavorite,
    generateShareLink,
    revokeShareLink,
    accessSharedFile,
    downloadSharedFile,
    getTrash,
    emptyTrash,
    updateTags,
    moveFile,
    getStorageStats
} = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');

// Public routes (for shared files)
router.get('/share/:token', accessSharedFile);
router.get('/share/:token/download', downloadSharedFile);

// Protected routes
router.use(protect);

// File operations
router.get('/stats', getStorageStats);
router.get('/trash', getTrash);
router.delete('/trash/empty', emptyTrash);

router.post('/upload', upload.single('file'), handleMulterError, uploadFile);
router.get('/', getFiles);
router.get('/:id', getFile);
router.get('/:id/download', downloadFile);
router.delete('/:id', deleteFile);
router.delete('/:id/permanent', permanentDelete);
router.put('/:id/restore', restoreFile);
router.put('/:id/favorite', toggleFavorite);
router.post('/:id/share', generateShareLink);
router.delete('/:id/share', revokeShareLink);
router.put('/:id/tags', updateTags);
router.put('/:id/move', moveFile);

module.exports = router;
