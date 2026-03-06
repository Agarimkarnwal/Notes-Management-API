import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { username } });
        if (existingUser) {
            res.status(409).json({ message: 'Username already exists' });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { username, password: hashedPassword },
        });

        res.status(201).json({ message: 'User registered successfully', userId: user.id });
    } catch (error) {
        console.error('something broke in register:', error); // oops
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        const user = await prisma.user.findUnique({ where: { username } });
        if (!user) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const accessToken = generateAccessToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id);

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days should be enough right?

        await prisma.refreshToken.create({
            data: { token: refreshToken, userId: user.id, expiresAt },
        });

        res.json({ accessToken, refreshToken });
    } catch (error) {
        console.error('Login error (check db conn maybe?):', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        const storedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
        if (!storedToken) {
            res.status(401).json({ message: 'Invalid refresh token' });
            return;
        }

        try {
            const decoded: any = verifyRefreshToken(refreshToken);
            const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

            if (!user) {
                res.status(401).json({ message: 'User not found' });
                return;
            }

            const accessToken = generateAccessToken(user.id, user.role);
            res.json({ accessToken });
        } catch (err) {
            await prisma.refreshToken.delete({ where: { token: refreshToken } });
            res.status(403).json({ message: 'Refresh token expired' });
        }
    } catch (error) {
        console.error('Refresh token error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        const { refreshToken } = req.body;
        await prisma.refreshToken.delete({ where: { token: refreshToken } });
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        // if token doesn't exist, we still want to indicate success conceptually - idk if this is best practice but whatever
        res.json({ message: 'Logged out successfully' });
    }
};
