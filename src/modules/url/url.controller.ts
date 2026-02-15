import { GetUrlSchema, PostSchema } from 'lib/validation/schemas/url/url.schema';
import { createShortUrl, resolveAndTrackClick } from './url.service';
import { config } from 'config/config';
import { AppContext } from 'types/types';

export const createUrlController = async (
    data: PostSchema,
    context: AppContext,
): Promise<string> => {
    const code = await createShortUrl(data, context);
    return `${config.server.url}/${code}`;
};

export const redirectUrlController = async (
    data: GetUrlSchema,
    context: AppContext,
): Promise<void> => {
    const originalUrl = await resolveAndTrackClick(data.code, context);
    context.redirect(originalUrl);
};
