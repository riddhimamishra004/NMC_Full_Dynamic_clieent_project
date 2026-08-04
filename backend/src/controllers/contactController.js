import { Contact } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// POST /api/contact  (public)
export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !message) return res.status(400).json({ message: 'Name and message are required' });

  const doc = await Contact.create({ name, email, phone, subject, message });
  res.status(201).json({ message: 'Thank you — we will get back to you shortly.', id: doc._id });
});

// PATCH /api/admin/contacts/:id/read
export const markContactRead = asyncHandler(async (req, res) => {
  const doc = await Contact.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});
