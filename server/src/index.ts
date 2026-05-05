import 'dotenv/config';
import express from 'express';
import { createYoga } from 'graphql-yoga';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { Server } from 'http';

import { connectDB } from './config/db';
import { typeDefs } from './schemas/typeDefs';
import { resolvers } from './resolvers/resolvers';
import { Context } from './types/context';

export const createApp = () => {
    const app = express();

    app.use(cors({
        origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
        credentials: true
    }));

    app.use(cookieParser());

    const schema = makeExecutableSchema({
        typeDefs,
        resolvers,
    });

    const yoga = createYoga<Context>({
        schema,
        context: ({ req, res }) => ({
            req,
            res
        })
    });

    app.use('/graphql', yoga.requestListener);

    return app;
};

export const startServer = async (): Promise<Server> => {
    await connectDB();

    const port = process.env.PORT ?? '4000';
    const app = createApp();

    return app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
};

if (require.main === module) {
    startServer().catch((error: unknown) => {
        console.error(error);
        process.exit(1);
    });
}
