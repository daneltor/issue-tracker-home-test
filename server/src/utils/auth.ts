import jwt from 'jsonwebtoken';

const getJwtSecret = () => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }

    return process.env.JWT_SECRET;
};

export const generateToken = (userId: string) => {
    return jwt.sign({ userId }, getJwtSecret(), {
        expiresIn: '7d'
    });
};

export const verifyToken = (token: string) => {
    try {
        return jwt.verify(token, getJwtSecret()) as { userId: string };
    } catch {
        return null;
    }
};
