const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads a local file buffer/path to Cloudinary and returns { url, publicId }.
 * @param {string} filePath - local path (from multer diskStorage) or base64 data URI
 * @param {string} folder - cloudinary folder, e.g. 'swapwear/listings'
 */
const uploadToCloudinary = (filePath, folder = 'swapwear/misc') => {
  return cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'image',
    transformation: [{ width: 1600, crop: 'limit', quality: 'auto:good' }],
  });
};

const deleteFromCloudinary = (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};

module.exports = { cloudinary, uploadToCloudinary, deleteFromCloudinary };
