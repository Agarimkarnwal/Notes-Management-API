import { Router } from 'express';
import { createNote, getNotes, getNoteById, updateNote, deleteNote } from '../controllers/notes.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createNoteSchema, updateNoteSchema, getNotesQuerySchema } from '../utils/note.validation';

const router = Router();

// Apply authentication middleware to all note routes
router.use(authenticateToken);

router.post('/', validate(createNoteSchema), createNote);
router.get('/', validate(getNotesQuerySchema), getNotes);
router.get('/:id', getNoteById);
router.put('/:id', validate(updateNoteSchema), updateNote);
router.delete('/:id', deleteNote);

export default router;
