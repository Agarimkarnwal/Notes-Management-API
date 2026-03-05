"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("../controllers/admin.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const note_validation_1 = require("../utils/note.validation");
const router = (0, express_1.Router)();
// Apply auth and admin middleware to all admin routes
router.use(auth_middleware_1.authenticateToken, role_middleware_1.requireAdmin);
router.get('/notes', (0, validate_middleware_1.validate)(note_validation_1.getNotesQuerySchema), admin_controller_1.getAllNotesAdmin);
exports.default = router;
