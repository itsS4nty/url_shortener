import { Server } from 'http';
import app from '../src/app';
import { pool } from 'lib/database/connection';
import { resetRateLimiter } from 'middlewares/rate-limiter';

let server: Server;

export const startTestServer = (): Server => {
    server = app.listen(0);
    return server;
};

export const stopTestServer = async () => {
    if (server) server.close();
    await pool.end();
};

export const cleanDatabase = async () => {
    const connection = await pool.getConnection();
    try {
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE url_analytics');
        await connection.query('TRUNCATE TABLE urls');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    } finally {
        connection.release();
    }
    resetRateLimiter();
};
