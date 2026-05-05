import { defineConfig, devices } from '@playwright/test';
import path from 'path';

const webPort = 3000;
const serverPort = 4000;
const webUrl = `http://127.0.0.1:${webPort}`;
const graphqlUrl = `http://127.0.0.1:${serverPort}/graphql`;

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    workers: 1,
    timeout: 60_000,
    expect: {
        timeout: 10_000,
    },
    use: {
        baseURL: webUrl,
        trace: 'on-first-retry',
    },
    webServer: [
        {
            command: 'npm run dev:e2e',
            cwd: path.resolve(__dirname, '../server'),
            url: graphqlUrl,
            timeout: 120_000,
            reuseExistingServer: !process.env.CI,
            env: {
                PORT: String(serverPort),
                JWT_SECRET: 'e2e-secret',
                CORS_ORIGIN: webUrl,
            },
        },
        {
            command: `npm run dev -- --hostname 127.0.0.1 --port ${webPort}`,
            cwd: __dirname,
            url: webUrl,
            timeout: 120_000,
            reuseExistingServer: !process.env.CI,
            env: {
                NEXT_PUBLIC_GRAPHQL_URL: graphqlUrl,
            },
        },
    ],
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
