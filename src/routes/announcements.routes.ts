import { Router } from 'express';
import { create, getAll, getById, update, remove } from '../controllers/announcements.controller.js';
import { validateBody } from '../middleware/validate.js';
import { createAnnouncementSchema, updateAnnouncementSchema } from '../validators/announcements.validator.js';
import { authenticate } from '../middleware/authenticate.js';
import upload from '../middleware/upload.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', authenticate, upload.single('image'), validateBody(createAnnouncementSchema), create);
router.patch('/:id', authenticate, upload.single('image'), validateBody(updateAnnouncementSchema), update);
router.delete('/:id', authenticate, remove);

export default router;