const fs = require('fs');
const Listing = require('../models/Listing');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

// GET /api/listings  — search, filter, sort, paginate
const getListings = async (req, res, next) => {
  try {
    const {
      search,
      category,
      gender,
      condition,
      brand,
      location,
      minValue,
      maxValue,
      sort = '-createdAt',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { status: 'available' };

    if (search) query.$text = { $search: search };
    if (category) query.category = category;
    if (gender) query.gender = gender;
    if (condition) query.condition = condition;
    if (brand) query.brand = new RegExp(brand, 'i');
    if (location) query.location = new RegExp(location, 'i');
    if (minValue || maxValue) {
      query.estimatedValue = {};
      if (minValue) query.estimatedValue.$gte = Number(minValue);
      if (maxValue) query.estimatedValue.$lte = Number(maxValue);
    }

    const pageNum = Math.max(parseInt(page, 10), 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10), 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Listing.find(query)
        .populate('owner', 'name avatar ratingAverage location')
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Listing.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: listings.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      listings,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/listings/:id
const getListingById = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'owner',
      'name avatar ratingAverage ratingCount completedSwaps location bio'
    );

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.views += 1;
    await listing.save();

    const relatedListings = await Listing.find({
      _id: { $ne: listing._id },
      category: listing.category,
      status: 'available',
    })
      .limit(4)
      .populate('owner', 'name avatar');

    res.status(200).json({ success: true, listing, relatedListings });
  } catch (err) {
    next(err);
  }
};

// POST /api/listings
const createListing = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one image is required' });
    }

    const images = [];
    for (const file of files) {
      const result = await uploadToCloudinary(file.path, 'swapwear/listings');
      images.push({ url: result.secure_url, publicId: result.public_id });
      fs.unlink(file.path, () => {});
    }

    const tags = req.body.tags
      ? String(req.body.tags).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : [];

    const listing = await Listing.create({
      owner: req.user._id,
      title: req.body.title,
      description: req.body.description,
      images,
      category: req.body.category,
      gender: req.body.gender,
      brand: req.body.brand || 'Unbranded',
      size: req.body.size,
      condition: req.body.condition,
      tags,
      location: req.body.location,
      estimatedValue: req.body.estimatedValue,
    });

    res.status(201).json({ success: true, listing });
  } catch (err) {
    next(err);
  }
};

// PUT /api/listings/:id
const updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    if (String(listing.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
    }

    const editable = [
      'title', 'description', 'category', 'gender', 'brand',
      'size', 'condition', 'location', 'estimatedValue', 'status',
    ];
    editable.forEach((field) => {
      if (req.body[field] !== undefined) listing[field] = req.body[field];
    });

    if (req.body.tags) {
      listing.tags = String(req.body.tags).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.path, 'swapwear/listings');
        listing.images.push({ url: result.secure_url, publicId: result.public_id });
        fs.unlink(file.path, () => {});
      }
    }

    await listing.save();
    res.status(200).json({ success: true, listing });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/listings/:id
const deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    if (String(listing.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    await Promise.all(listing.images.map((img) => deleteFromCloudinary(img.publicId).catch(() => {})));
    await listing.deleteOne();

    res.status(200).json({ success: true, message: 'Listing deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/listings/:id/like  (toggle wishlist-style like)
const toggleLike = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    const idx = listing.likes.findIndex((u) => String(u) === String(req.user._id));
    if (idx === -1) listing.likes.push(req.user._id);
    else listing.likes.splice(idx, 1);

    await listing.save();
    res.status(200).json({ success: true, liked: idx === -1, likeCount: listing.likes.length });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  toggleLike,
};
