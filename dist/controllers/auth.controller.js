"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.refresh = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../config/db");
const jwt_1 = require("../utils/jwt");
const register = async (req, res) => {
    try {
        const { username, password } = req.body;
        const existingUser = await db_1.prisma.user.findUnique({ where: { username } });
        if (existingUser) {
            res.status(409).json({ message: 'Username already exists' });
            return;
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await db_1.prisma.user.create({
            data: { username, password: hashedPassword },
        });
        res.status(201).json({ message: 'User registered successfully', userId: user.id });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await db_1.prisma.user.findUnique({ where: { username } });
        if (!user) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }
        const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.role);
        const refreshToken = (0, jwt_1.generateRefreshToken)(user.id);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
        await db_1.prisma.refreshToken.create({
            data: { token: refreshToken, userId: user.id, expiresAt },
        });
        res.json({ accessToken, refreshToken });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.login = login;
const refresh = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        const storedToken = await db_1.prisma.refreshToken.findUnique({ where: { token: refreshToken } });
        if (!storedToken) {
            res.status(401).json({ message: 'Invalid refresh token' });
            return;
        }
        try {
            const decoded = (0, jwt_1.verifyRefreshToken)(refreshToken);
            const user = await db_1.prisma.user.findUnique({ where: { id: decoded.userId } });
            if (!user) {
                res.status(401).json({ message: 'User not found' });
                return;
            }
            const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.role);
            res.json({ accessToken });
        }
        catch (err) {
            await db_1.prisma.refreshToken.delete({ where: { token: refreshToken } });
            res.status(403).json({ message: 'Refresh token expired' });
        }
    }
    catch (error) {
        console.error('Refresh token error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.refresh = refresh;
const logout = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        await db_1.prisma.refreshToken.delete({ where: { token: refreshToken } });
        res.json({ message: 'Logged out successfully' });
    }
    catch (error) {
        // If token doesn't exist, we still want to indicate success conceptually
        res.json({ message: 'Logged out successfully' });
    }
};
exports.logout = logout;
