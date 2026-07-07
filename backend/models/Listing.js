const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    category: {
      type: String,
      required: true,
      enum: ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Footwear', 'Accessories', 'Ethnic Wear', 'Activewear'],
    },
    gender: { type: String, enum: ['Men', 'Women', 'Unisex', 'Kids'], required: true },
    brand: { type: String, trim: true, default: 'Unbranded' },
    size: { type: String, required: true },
    condition: {
      type: String,
      enum: ['New with tags', 'Like new', 'Good', 'Fair', 'Worn'],
      required: true,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    location: { type: String, required: true },
    estimatedValue: { type: Number, required: true, min: 0 },
    swapPoints: { type: Number, default: function () { return Math.round(this.estimatedValue * 0.8); } },
    status: { type: String, enum: ['available', 'pending', 'swapped', 'removed'], default: 'available' },
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text', brand: 'text', tags: 'text' });
listingSchema.index({ category: 1, gender: 1, condition: 1, brand: 1, location: 1, status: 1 });

module.exports = mongoose.model('Listing', listingSchema);
