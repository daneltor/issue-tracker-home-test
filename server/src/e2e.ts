import 'dotenv/config';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

import { startServer } from './index';

async function main() {
    process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'e2e-secret';
    process.env.PORT = process.env.PORT ?? '4000';
    process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

    const mongoServer = await MongoMemoryServer.create({
        instance: {
            ip: '127.0.0.1',
        },
    });

    process.env.MONGO_URI = mongoServer.getUri();

    const server = await startServer();

    const shutdown = async () => {
        server.close();
        await mongoose.disconnect();
        await mongoServer.stop();
        process.exit(0);
    };

    process.on('SIGINT', () => {
        void shutdown();
    });
    process.on('SIGTERM', () => {
        void shutdown();
    });
}

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
