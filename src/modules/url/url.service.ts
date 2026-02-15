import { PostSchema } from 'lib/validation/schemas/url/url.schema';
import { config } from 'config/config';
import { generateCode } from 'utils/code-generator';
import { isDuplicateKeyError } from 'lib/database/errors';
import { NotFoundError, InternalError } from 'lib/errors/middlewares/data';
import { insertUrl, getUrlByCode, incrementClickCount, insertClickEvent } from './url.repository';
import { AppContext } from 'types/types';
import { getConnection } from 'lib/database/connection';

export const createShortUrl = async (data: PostSchema, context: AppContext): Promise<string> => {
    for (let attempt = 0; attempt < config.url.maxRetries; attempt++) {
        const code = generateCode(config.url.codeLength);
        try {
            await insertUrl({ ...data, code }, context);
            return code;
        } catch (err) {
            if (!isDuplicateKeyError(err)) throw err;
        }
    }

    throw new InternalError('Failed to generate unique URL code');
};

export const resolveAndTrackClick = async (code: string, context: AppContext): Promise<string> => {
    const urlInfo = await getUrlByCode(code, context);

    if (!urlInfo) {
        throw new NotFoundError('Short URL not found');
    }

    (async () => {
        const conn = await getConnection();
        const analyticsCtx: AppContext = {
            ...context,
            state: { ...context.state, dbConnection: conn },
        };
        try {
            await conn.beginTransaction();
            await incrementClickCount(urlInfo.id, analyticsCtx);
            await insertClickEvent(
                {
                    urlId: urlInfo.id,
                    ipAddress: context.ip || null,
                    userAgent: context.get('User-Agent') || null,
                    referer: context.get('Referer') || null,
                },
                analyticsCtx,
            );
            await conn.commit();
        } catch (err) {
            try {
                await conn.rollback();
            } catch {
                /* connection may already be closed */
            }
            console.error('Failed to track click analytics:', err);
        } finally {
            conn.release();
        }
    })();

    return urlInfo.url;
};
