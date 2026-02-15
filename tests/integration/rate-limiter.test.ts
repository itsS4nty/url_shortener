import request from 'supertest';
import { startTestServer, stopTestServer, cleanDatabase } from '../helpers';
import { Server } from 'http';
import { config } from 'config/config';

let server: Server;

beforeAll(() => {
    server = startTestServer();
});

afterAll(async () => {
    await stopTestServer();
});

beforeEach(async () => {
    await cleanDatabase();
});

describe('Rate Limiter', () => {
    it('should include rate limit headers on every response', async () => {
        const res = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        expect(res.headers['x-ratelimit-limit']).toBe(String(config.rateLimit.maxRequests));
        expect(res.headers['x-ratelimit-remaining']).toBeDefined();
    });

    it('should decrement remaining count with each request', async () => {
        const res1 = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        const res2 = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        const remaining1 = Number(res1.headers['x-ratelimit-remaining']);
        const remaining2 = Number(res2.headers['x-ratelimit-remaining']);

        expect(remaining2).toBe(remaining1 - 1);
    });

    it('should return 429 after exceeding the limit', async () => {
        for (let i = 0; i < config.rateLimit.maxRequests; i++) {
            await request(server).post('/shorten').send({ url: 'https://www.google.com' });
        }

        const res = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        expect(res.status).toBe(429);
        expect(res.body.error).toBe('Too many requests, please try again later');
        expect(res.headers['retry-after']).toBeDefined();
        expect(res.headers['x-ratelimit-remaining']).toBe('0');
    });

    it('should allow requests again after the window resets', async () => {
        for (let i = 0; i < config.rateLimit.maxRequests; i++) {
            await request(server).post('/shorten').send({ url: 'https://www.google.com' });
        }

        const blocked = await request(server)
            .post('/shorten')
            .send({ url: 'https://www.google.com' });
        expect(blocked.status).toBe(429);

        const { resetRateLimiter } = await import('middlewares/rate-limiter');
        resetRateLimiter();

        const res = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        expect(res.status).toBe(200);
    });
});
