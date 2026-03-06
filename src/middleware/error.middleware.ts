import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
    console.error('Unhandled error (whoops):', err); // someone should probably look at this later

    // Handling standard errors generically
    const statusCode = err.status || 500;
    const message = err.message || 'Internal server error';

    res.status(statusCode).json({ message });
};
