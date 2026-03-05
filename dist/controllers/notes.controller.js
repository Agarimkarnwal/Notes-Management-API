"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNote = exports.updateNote = exports.getNoteById = exports.getNotes = exports.createNote = void 0;
const db_1 = require("../config/db");
const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.user.userId;
        const note = await db_1.prisma.note.create({
            data: {
                title,
                content,
                userId,
            },
        });
        res.status(201).json(note);
    }
    catch (error) {
        console.error('Create note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.createNote = createNote;
const getNotes = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { page = '1', limit = '10', search = '' } = req.query;
        const pageNumber = parseInt(page, 10);
        const limitNumber = parseInt(limit, 10);
        const skip = (pageNumber - 1) * limitNumber;
        const whereClause = { userId };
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
        console.error('Get notes error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getNotes = getNotes;
const getNoteById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const role = req.user.role;
        const note = await db_1.prisma.note.findUnique({ where: { id } });
        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }
        // Admin can view any note, User only their own
        if (role !== 'ADMIN' && note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }
        res.json(note);
    }
    catch (error) {
        console.error('Get note by ID error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getNoteById = getNoteById;
const updateNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const userId = req.user.userId;
        const note = await db_1.prisma.note.findUnique({ where: { id } });
        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }
        if (note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }
        const updatedNote = await db_1.prisma.note.update({
            where: { id },
            data: { title, content },
        });
        res.json(updatedNote);
    }
    catch (error) {
        console.error('Update note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.updateNote = updateNote;
const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const role = req.user.role;
        const note = await db_1.prisma.note.findUnique({ where: { id } });
        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }
        if (role !== 'ADMIN' && note.userId !== userId) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }
        await db_1.prisma.note.delete({ where: { id } });
        res.status(204).send();
    }
    catch (error) {
        console.error('Delete note error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.deleteNote = deleteNote;
