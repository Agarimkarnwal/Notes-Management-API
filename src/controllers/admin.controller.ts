import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllNotesAdmin = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { page = '1', limit = '10', search = '' } = req.query as any;

        const pageNumber = parseInt(page as string, 10);
        const limitNumber = parseInt(limit as string, 10);
        const skip = (pageNumber - 1) * limitNumber;

        const whereClause: any = {};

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
        console.error('Get all notes admin error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
