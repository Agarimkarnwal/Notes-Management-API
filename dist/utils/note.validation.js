"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotesQuerySchema = exports.updateNoteSchema = exports.createNoteSchema = void 0;
const zod_1 = require("zod");
exports.createNoteSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required').max(255),
        content: zod_1.z.string().min(1, 'Content is required'),
    }),
});
exports.updateNoteSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1).max(255).optional(),
        content: zod_1.z.string().min(1).optional(),
    }),
});
exports.getNotesQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        search: zod_1.z.string().optional(),
    }),
});
