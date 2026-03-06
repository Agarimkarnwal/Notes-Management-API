import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth.middleware';

export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { title, content } = req.body;
        const userId = req.user.userId;

        const note = await prisma.note.create({
            data: {
                title,
                content,
                userId,
            },
        });

        res.status(201).json(note);
    } catch (error) {
        console.error('Create note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getNotes = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user.userId;
        const { page = '1', limit = '10', search = '' } = req.query as any;

        const pageNumber = parseInt(page as string, 10);
        const limitNumber = parseInt(limit as string, 10);
        const skip = (pageNumber - 1) * limitNumber;

        let whereClause: any = { userId }; // using any coz ts is annoying here sometimes

        if (search) {
            whereClause.title = {
                contains: search as string,
                mode: 'insensitive',
            };
        }

        const [notes, total] = await Promise.all([
            prisma.note.findMany({
                where: whereClause,
                skip,
                take: limitNumber,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.note.count({ where: whereClause }),
        ]);

        res.json({
            data: notes,
            meta: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber),
            },
        });
    } catch (error) {
        console.error('failed to fetch notes:', error); // todo: maybe add a generic error handler later
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getNoteById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params as any;
        const userId = req.user.userId;
        const role = req.user.role;

        const note = await prisma.note.findUnique({ where: { id } });

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        // admins can see everything, regular users only their own stuff
        if (role !== 'ADMIN' && note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }

        res.json(note);
    } catch (error) {
        console.error('Get note by ID error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params as any;
        const { title, content } = req.body;
        const userId = req.user.userId;

        const note = await prisma.note.findUnique({ where: { id } });

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        if (note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }

        const updatedNote = await prisma.note.update({
            where: { id },
            data: { title, content },
        });

        res.json(updatedNote);
    } catch (error) {
        console.error('Update note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params as any;
        const userId = req.user.userId;
        const role = req.user.role;

        const note = await prisma.note.findUnique({ where: { id } });

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        if (role !== 'ADMIN' && note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }

        await prisma.note.delete({ where: { id } });

        res.status(204).send();
    } catch (error) {
        console.error('Delete note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
