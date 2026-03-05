"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    console.error('Unhandled error:', err);
    // Handling standard errors generically
    const statusCode = err.status || 500;
    const message = err.message || 'Internal server error';
    res.status(statusCode).json({ message });
};
exports.errorHandler = errorHandler;
