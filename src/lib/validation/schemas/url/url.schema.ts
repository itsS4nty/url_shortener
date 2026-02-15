import { config } from 'config/config';
import z from 'zod';

const postSchema = z.object({
    url: z.url(),
});
export type PostSchema = z.infer<typeof postSchema>;

const getUrlSchema = z.object({
    code: z.string().length(config.url.codeLength),
});
export type GetUrlSchema = z.infer<typeof getUrlSchema>;

export const getSchemas = () => ({
    postSchema,
    getUrlSchema,
});
