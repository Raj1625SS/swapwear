const User = require('../models/User');
const Listing = require('../models/Listing');
const SwapRequest = require('../models/SwapRequest');

// GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [userCount, listingCount, swapCount, completedSwaps, bannedUsers] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments({ status: { $ne: 'removed' } }),
      SwapRequest.countDocuments(),
      SwapRequest.countDocuments({ status: 'completed' }),
      User.countDocuments({ isBanned: true }),
    ]);

    const listingsByCategory = await Listing.aggregate([
      { $match: { status: { $ne: 'removed' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const swapsByStatus = await SwapRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const signupsOverTime = await User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 60 },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        userCount,
        listingCount,
        swapCount,
        completedSwaps,
        bannedUsers,
        listingsByCategory,
        swapsByStatus,
        signupsOverTime,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const query = search
      ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
      : {};

    const pageNum = Math.max(parseInt(page, 10), 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10), 1), 100);

    const [users, total] = await Promise.all([
      User.find(query)
        .sort('-createdAt')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      User.countDocuments(query),
    ]);

    res.status(200).json({ success: true, users, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }
    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/users/:id/ban
const toggleBanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot ban an admin account' });
    }
    user.isBanned = !user.isBanned;
    await user.save();
    res.status(200).json({ success: true, isBanned: user.isBanned });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/listings/:id
const deleteListingAsAdmin = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
    listing.status = 'removed';
    await listing.save();
    res.status(200).json({ success: true, message: 'Listing removed successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/listings
const getAllListingsAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(parseInt(page, 10), 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10), 1), 100);

    const [listings, total] = await Promise.all([
      Listing.find()
        .populate('owner', 'name email')
        .sort('-createdAt')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Listing.countDocuments(),
    ]);

    res.status(200).json({ success: true, listings, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats,
  getAllUsers,
  deleteUser,
  toggleBanUser,
  deleteListingAsAdmin,
  getAllListingsAdmin,
};
