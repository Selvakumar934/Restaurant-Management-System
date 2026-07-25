const cloudinary = require('cloudinary').v2;
const logger = require('../config/logger');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadFile = async (file, folder = 'restaurant') => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto', fetch_format: 'auto' },
        { width: 1200, height: 1200, crop: 'limit' },
      ],
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
    };
  } catch (error) {
    logger.error('Cloudinary upload failed:', error);
    throw new Error('File upload failed');
  }
};

const uploadImage = async (file, folder = 'restaurant/images') => {
  return uploadFile(file, folder);
};

const uploadDocument = async (file, folder = 'restaurant/documents') => {
  return uploadFile(file, folder);
};

const deleteFile = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    logger.error('Cloudinary delete failed:', error);
    return false;
  }
};

const getFileUrl = (publicId, options = {}) => {
  return cloudinary.url(publicId, {
    secure: true,
    quality: 'auto',
    fetch_format: 'auto',
    ...options,
  });
};

module.exports = {
  uploadFile,
  uploadImage,
  uploadDocument,
  deleteFile,
  getFileUrl,
};
