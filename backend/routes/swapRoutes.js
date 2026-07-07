const express = require('express');
const router = express.Router();
const { createSwapRequest, getMySwaps, updateSwapStatus } = require('../controllers/swapController');
const { protect } = require('../middlewares/auth');

router.post('/', protect, createSwapRequest);
router.get('/', protect, getMySwaps);
router.patch('/:id', protect, updateSwapStatus);

module.exports = router;
