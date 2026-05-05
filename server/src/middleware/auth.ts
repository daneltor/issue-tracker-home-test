import { Context } from "../types/context";
import { verifyToken } from "../utils/auth";

export const requireAuth = (context: Context) => {
    const token = context.req.cookies.token;

    if (!token) {
        throw new Error('Unauthorized');
    }

    const decoded = verifyToken(token);

    if (!decoded) {
        throw new Error('Unauthorized');
    }

    return decoded.userId;
};
