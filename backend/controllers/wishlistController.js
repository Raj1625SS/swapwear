const Wishlist = require('../models/Wishlist');

// GET /api/wishlist
const getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id }).populate({
      path: 'listing',
      populate: { path: 'owner', select: 'name avatar' },
    });
    res.status(200).json({ success: true, items: items.filter((i) => i.listing) });
  } catch (err) {
    next(err);
  }
};

// POST /api/wishlist/:listingId
const addToWishlist = async (req, res, next) => {
  try {
    const existing = await Wishlist.findOne({ user: req.user._id, listing: req.params.listingId });
    if (existing) return res.status(200).json({ success: true, message: 'Already in wishlist' });
    await Wishlist.create({ user: req.user._id, listing: req.params.listingId });
    res.status(201).json({ success: true, message: 'Added to wishlist' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/wishlist/:listingId
const removeFromWishlist = async (req, res, next) => {
  try {
    await Wishlist.findOneAndDelete({ user: req.user._id, listing: req.params.listingId });
    res.status(200).json({ success: true, message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
