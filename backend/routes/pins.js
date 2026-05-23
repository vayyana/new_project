const express = require('express');
const router = express.Router();
const { getPins, createPin, getPinById, toggleLike, addComment, toggleSave, deletePin } = require('../controllers/pinController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
    .get(getPins)
    .post(protect, upload.single('image'), createPin);

router.route('/:id')
    .get(getPinById)
    .delete(protect, deletePin);
router.put('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);
router.put('/:id/save', protect, toggleSave);

module.exports = router;
