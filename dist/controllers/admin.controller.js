"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllNotesAdmin = void 0;
const db_1 = require("../config/db");
const getAllNotesAdmin = async (req, res) => {
    try {
        const { page = '1', limit = '10', search = '' } = req.query;
        const pageNumber = parseInt(page, 10);
        const limitNumber = parseInt(limit, 10);
        const skip = (pageNumber - 1) * limitNumber;
        const whereClause = {};
        if (search) {
            whereClause.title = {
                contains: search,
                mode: 'insensitive',
            };
        }
        const [notes, total] = await Promise.all([
            db_1.prisma.note.findMany({
                where: whereClause,
                skip,
                take: limitNumber,
                orderBy: { createdAt: 'desc' },
            }),
            db_1.prisma.note.count({ where: whereClause }),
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
    }
    catch (error) {
        console.error('Get all notes admin error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getAllNotesAdmin = getAllNotesAdmin;
