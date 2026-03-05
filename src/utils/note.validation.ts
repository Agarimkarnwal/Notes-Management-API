import { z } from 'zod';

export const createNoteSchema = z.object({
    body: z.object({
        title: z.string().min(1, 'Title is required').max(255),
        content: z.string().min(1, 'Content is required'),
    }),
});

export const updateNoteSchema = z.object({
    body: z.object({
        title: z.string().min(1).max(255).optional(),
        content: z.string().min(1).optional(),
    }),
});

export const getNotesQuerySchema = z.object({
    query: z.object({
        page: z.string().optional(),
        limit: z.string().optional(),
        search: z.string().optional(),
    }),
});
