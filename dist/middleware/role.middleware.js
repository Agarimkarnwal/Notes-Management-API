"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = void 0;
const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'ADMIN') {
        res.status(403).json({ message: 'Access denied. Admin role required.' });
        return;
    }
    next();
};
exports.requireAdmin = requireAdmin;
