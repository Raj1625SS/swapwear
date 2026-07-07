const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get('/:id', getUserProfile);
router.patch('/profile', protect, upload.single('avatar'), updateProfile);

module.exports = router;
