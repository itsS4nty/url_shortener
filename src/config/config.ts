import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
    PORT: z.coerce.number().default(3030),
    BASE_URL: z.string().default('http://localhost:3030'),
    DB_HOST: z.string(),
    DB_PORT: z.coerce.number(),
    DB_USER: z.string(),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('Invalid environment variables:', z.treeifyError(parsed.error));
    process.exit(1);
}

const env = parsed.data;

export const config = {
    server: {
        port: env.PORT,
        url: env.BASE_URL,
    },
    db: {
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        name: env.DB_NAME,
    },
    url: {
        codeLength: 7,
        maxRetries: 5,
    },
    rateLimit: {
        maxRequests: 10,
        windowMs: 60 * 1000,
    },
};
