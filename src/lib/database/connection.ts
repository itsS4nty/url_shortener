import mysql from 'mysql2/promise';
import { config } from 'config/config';

export const pool = mysql.createPool({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.name,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

export async function getConnection() {
    return pool.getConnection();
}

export async function checkConnection() {
    try {
        await pool.query('SELECT 1');
        console.log('Database connection established');
    } catch (err) {
        console.error('Database connection failed:', (err as Error).message);
        process.exit(1);
    }
}
