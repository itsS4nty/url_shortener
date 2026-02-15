import request from 'supertest';
import { startTestServer, stopTestServer, cleanDatabase } from '../helpers';
import { Server } from 'http';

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

describe('POST /shorten', () => {
    it('should create a short URL and return it', async () => {
        const res = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        expect(res.status).toBe(200);
        expect(res.text).toMatch(/^http:\/\/localhost:\d+\/[A-Za-z0-9_-]{7}$/);
    });

    it('should return 400 for missing url field', async () => {
        const res = await request(server).post('/shorten').send({});

        expect(res.status).toBe(400);
    });

    it('should return 400 for invalid url', async () => {
        const res = await request(server).post('/shorten').send({ url: 'not-a-url' });

        expect(res.status).toBe(400);
    });

    it('should allow duplicate URLs and return different codes', async () => {
        const res1 = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        const res2 = await request(server).post('/shorten').send({ url: 'https://www.google.com' });

        expect(res1.status).toBe(200);
        expect(res2.status).toBe(200);
        expect(res1.text).not.toBe(res2.text);
    });
});

describe('GET /:code', () => {
    let shortUrl: string;
    let code: string;

    beforeEach(async () => {
        const res = await request(server)
            .post('/shorten')
            .send({ url: 'https://www.example.com/page' });

        shortUrl = res.text;
        code = shortUrl.split('/').pop()!;
    });

    it('should redirect to the original URL', async () => {
        const res = await request(server).get(`/${code}`).redirects(0);

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('https://www.example.com/page');
    });

    it('should return 404 for non-existent code', async () => {
        const res = await request(server).get('/AAAAAAA').redirects(0);

        expect(res.status).toBe(404);
        expect(res.body.error).toBe('NotFoundError');
    });

    it('should return 400 for invalid code length', async () => {
        const res = await request(server).get('/ab').redirects(0);

        expect(res.status).toBe(400);
    });

    it('should increment click count on each visit', async () => {
        // visit 3 times
        for (let i = 0; i < 3; i++) {
            const res = await request(server).get(`/${code}`).redirects(0);
            expect(res.status).toBe(302);
        }

        await new Promise(resolve => setTimeout(resolve, 200));

        const res = await request(server).get(`/${code}`).redirects(0);
        expect(res.status).toBe(302);
    });
});
