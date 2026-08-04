import { uploadBufferToCloudinary } from '../utils/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// POST /api/admin/upload/single  (multipart field name: "image")
export const uploadSingle = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const result = await uploadBufferToCloudinary(req.file.buffer, req.body.folder || 'nmc', req.file.mimetype);
  res.json({ url: result.secure_url, publicId: result.public_id, mimetype: req.file.mimetype });
});

// POST /api/admin/upload/multiple  (multipart field name: "images")
export const uploadMultiple = asyncHandler(async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' });
  const results = await Promise.all(
    req.files.map((f) => uploadBufferToCloudinary(f.buffer, req.body.folder || 'nmc', f.mimetype))
  );
  res.json({ images: results.map((r) => ({ url: r.secure_url, publicId: r.public_id })) });
});
