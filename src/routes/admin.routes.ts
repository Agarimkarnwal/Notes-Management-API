import { Router } from 'express';
import { getAllNotesAdmin } from '../controllers/admin.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { getNotesQuerySchema } from '../utils/note.validation';

const router = Router();

// Apply auth and admin middleware to all admin routes
router.use(authenticateToken, requireAdmin);

router.get('/notes', validate(getNotesQuerySchema), getAllNotesAdmin);

export default router;
