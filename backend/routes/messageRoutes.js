const express = require('express');
const router = express.Router();
const { getMessages, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get('/:swapId', protect, getMessages);
router.post('/:swapId', protect, upload.single('image'), sendMessage);

module.exports = router;
