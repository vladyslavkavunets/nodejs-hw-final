import { Router } from 'express';
import { create, getAll, getById, update, remove } from '../controllers/announcements.controller.js';
import { validateBody } from '../middleware/validate.js';
import { createAnnouncementSchema, updateAnnouncementSchema } from '../validators/announcements.validator.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', authenticate, validateBody(createAnnouncementSchema), create);
router.patch('/:id', authenticate, validateBody(updateAnnouncementSchema), update);
router.delete('/:id', authenticate, remove);

export default router;