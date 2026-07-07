const express = require('express');
const router = express.Router();
const {
  getListings, getListingById, createListing, updateListing, deleteListing, toggleLike,
} = require('../controllers/listingController');
const { protect, optionalAuth } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const { handleValidation, listingRules } = require('../utils/validators');

router.get('/', optionalAuth, getListings);
router.get('/:id', optionalAuth, getListingById);
router.post('/', protect, upload.array('images', 8), listingRules, handleValidation, createListing);
router.put('/:id', protect, upload.array('images', 8), updateListing);
router.delete('/:id', protect, deleteListing);
router.patch('/:id/like', protect, toggleLike);

module.exports = router;
