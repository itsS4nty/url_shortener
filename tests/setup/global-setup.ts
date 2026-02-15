import { execSync } from 'child_process';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.resolve(ROOT, '.env.test'), override: true });

const MAX_RETRIES = 30;
const RETRY_INTERVAL_MS = 1_000;

async function waitForMySQL(): Promise<void> {
    for (let i = 0; i < MAX_RETRIES; i++) {
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                port: Number(process.env.DB_PORT),
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME,
            });
            await connection.ping();
            await connection.end();
            return;
        } catch {
            await new Promise(r => setTimeout(r, RETRY_INTERVAL_MS));
        }
    }
    throw new Error(`MySQL test container not ready after ${MAX_RETRIES}s`);
}

async function runMigrations(): Promise<void> {
    execSync('npx db-migrate up --env test', { cwd: ROOT, stdio: 'pipe' });
}

export default async function globalSetup(): Promise<void> {
    console.log('\nStarting test database container...');
    execSync('docker-compose up -d mysql_test', { cwd: ROOT, stdio: 'pipe' });

    console.log('Waiting for MySQL to be ready...');
    await waitForMySQL();

    console.log('Running migrations...');
    await runMigrations();

    console.log('Test database ready.\n');
}
