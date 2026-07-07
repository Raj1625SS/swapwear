const fs = require('fs');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

// GET /api/users/:id
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [listings, reviews] = await Promise.all([
      Listing.find({ owner: user._id, status: 'available' }).sort('-createdAt'),
      Review.find({ reviewee: user._id }).populate('reviewer', 'name avatar').sort('-createdAt').limit(10),
    ]);

    res.status(200).json({ success: true, user: user.toSafeObject(), listings, reviews });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const user = req.user;
    const { name, bio, location } = req.body;

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;

    if (req.file) {
      if (user.avatar?.publicId) {
        await deleteFromCloudinary(user.avatar.publicId).catch(() => {});
      }
      const result = await uploadToCloudinary(req.file.path, 'swapwear/avatars');
      user.avatar = { url: result.secure_url, publicId: result.public_id };
      fs.unlink(req.file.path, () => {});
    }

    await user.save();
    res.status(200).json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUserProfile, updateProfile };
