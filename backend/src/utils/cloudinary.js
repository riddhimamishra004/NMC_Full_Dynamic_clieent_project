import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

dotenv.config();

const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
} else {
  console.warn(
    '⚠️  Cloudinary is not configured (still using placeholder values in .env). ' +
    'Falling back to local disk storage for uploads — fine for development, ' +
    'but set real CLOUDINARY_* values before deploying to production.'
  );
}

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function extensionForMimetype(mimetype = '') {
  if (mimetype.startsWith('video/')) return mimetype.split('/')[1] || 'mp4';
  if (mimetype === 'image/png') return 'png';
  if (mimetype === 'image/webp') return 'webp';
  if (mimetype === 'image/gif') return 'gif';
  return 'jpg';
}

function uploadToLocalDisk(buffer, folder = 'nmc', mimetype = 'image/jpeg') {
  const ext = extensionForMimetype(mimetype);
  const filename = `${folder}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
  const baseUrl = process.env.PUBLIC_BACKEND_URL || `http://localhost:${process.env.PORT || 4000}`;
  return Promise.resolve({ secure_url: `${baseUrl}/uploads/${filename}`, public_id: filename });
}

/**
 * Uploads a Buffer (e.g. from multer memoryStorage) and resolves with the
 * secure URL. Uses Cloudinary when configured, otherwise saves to local disk
 * so the admin panel is usable immediately in development.
 */
export function uploadBufferToCloudinary(buffer, folder = 'nmc', mimetype = 'image/jpeg') {
  if (!isCloudinaryConfigured) {
    return uploadToLocalDisk(buffer, folder, mimetype);
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

export function deleteFromCloudinary(publicId) {
  if (!isCloudinaryConfigured) {
    try { fs.unlinkSync(path.join(UPLOAD_DIR, publicId)); } catch { /* already gone */ }
    return Promise.resolve();
  }
  return cloudinary.uploader.destroy(publicId);
}

export default cloudinary;
