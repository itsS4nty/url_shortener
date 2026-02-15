import { RowDataPacket } from 'mysql2/promise';
import { PostSchema } from 'lib/validation/schemas/url/url.schema';
import { UrlRow } from 'models/url.model';
import { AppContext } from 'types/types';

type InsertUrlData = {
    code: string;
} & PostSchema;

export const insertUrl = async (data: InsertUrlData, context: AppContext) => {
    const { dbConnection } = context.state;
    await dbConnection.query('INSERT INTO urls (code, url) VALUES (?, ?)', [data.code, data.url]);
};

export const getUrlByCode = async (code: string, context: AppContext): Promise<UrlRow | null> => {
    const { dbConnection } = context.state;
    const [rows] = await dbConnection.query<(UrlRow & RowDataPacket)[]>(
        'SELECT id, url, code, click_count, created_at FROM urls WHERE code = ?',
        [code],
    );

    return rows[0] ?? null;
};

export const incrementClickCount = async (urlId: number, context: AppContext) => {
    const { dbConnection } = context.state;
    await dbConnection.query('UPDATE urls SET click_count = click_count + 1 WHERE id = ?', [urlId]);
};

interface InsertAnalyticsData {
    urlId: number;
    ipAddress: string | null;
    userAgent: string | null;
    referer: string | null;
}

export const insertClickEvent = async (data: InsertAnalyticsData, context: AppContext) => {
    const { dbConnection } = context.state;
    await dbConnection.query(
        'INSERT INTO url_analytics (url_id, ip_address, user_agent, referer) VALUES (?, ?, ?, ?)',
        [data.urlId, data.ipAddress, data.userAgent, data.referer],
    );
};
