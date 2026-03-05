"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notes_controller_1 = require("../controllers/notes.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const note_validation_1 = require("../utils/note.validation");
const router = (0, express_1.Router)();
// Apply authentication middleware to all note routes
router.use(auth_middleware_1.authenticateToken);
router.post('/', (0, validate_middleware_1.validate)(note_validation_1.createNoteSchema), notes_controller_1.createNote);
router.get('/', (0, validate_middleware_1.validate)(note_validation_1.getNotesQuerySchema), notes_controller_1.getNotes);
router.get('/:id', notes_controller_1.getNoteById);
router.put('/:id', (0, validate_middleware_1.validate)(note_validation_1.updateNoteSchema), notes_controller_1.updateNote);
router.delete('/:id', notes_controller_1.deleteNote);
exports.default = router;
