const express = require('express');
const router = express.Router();
const {
    createFolder,
    getFolders,
    getFolder,
    updateFolder,
    deleteFolder,
    moveFolder,
    getBreadcrumb
} = require('../controllers/folderController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getFolders)
    .post(createFolder);

router.route('/:id')
    .get(getFolder)
    .put(updateFolder)
    .delete(deleteFolder);

router.put('/:id/move', moveFolder);
router.get('/:id/breadcrumb', getBreadcrumb);

module.exports = router;
