import { Router } from 'express';
import { crudRouter } from '../utils/crudFactory.js';
import {
  Category, SubCategory, Banner, Team, Testimonial, Blog, Faq, Gallery, Notification, Contact,
} from '../models/index.js';
import { markContactRead } from '../controllers/contactController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.use('/categories', crudRouter(Category, {
  searchFields: ['name', 'slug'],
  allowedFilters: ['status', 'parentId'],
  defaultSort: 'sortOrder',
}));

router.use('/subcategories', crudRouter(SubCategory, {
  searchFields: ['name', 'slug'],
  allowedFilters: ['status', 'categoryId'],
  populate: ['categoryId'],
  defaultSort: 'sortOrder',
}));

router.use('/banners', crudRouter(Banner, {
  searchFields: ['title', 'subtitle'],
  allowedFilters: ['status'],
  defaultSort: 'sortOrder',
}));

router.use('/team', crudRouter(Team, {
  searchFields: ['name', 'designation'],
  allowedFilters: ['status'],
  defaultSort: 'sortOrder',
}));

router.use('/testimonials', crudRouter(Testimonial, {
  searchFields: ['customerName', 'review'],
  allowedFilters: ['status', 'rating'],
}));

router.use('/blogs', crudRouter(Blog, {
  searchFields: ['title', 'slug', 'category'],
  allowedFilters: ['status', 'category'],
}));

router.use('/faqs', crudRouter(Faq, {
  searchFields: ['question', 'answer'],
  allowedFilters: ['status'],
  defaultSort: 'sortOrder',
}));

router.use('/gallery', crudRouter(Gallery, {
  searchFields: ['title'],
  allowedFilters: ['status', 'type'],
  defaultSort: 'sortOrder',
}));

router.use('/notifications', crudRouter(Notification, {
  searchFields: ['title', 'message'],
  allowedFilters: ['status', 'type', 'audience'],
}));

// Contacts: read-only list/detail/delete + a mark-as-read action (no create from the admin side).
const contactsRouter = crudRouter(Contact, {
  searchFields: ['name', 'email', 'phone', 'subject'],
  allowedFilters: ['isRead'],
});
contactsRouter.patch('/:id/read', markContactRead);
router.use('/contacts', contactsRouter);

export default router;
