## Setup

Requires Node >= 18 and Docker.

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run start:dev
```

Server runs on http://localhost:3030

## API

**POST /shorten**: accepts `{ "url": "https://example.com/whatever" }`, returns the shortened URL.

**GET /:code**: 302 redirect to the original URL. Each visit records analytics (IP, user-agent, referer, timestamp) and increments the click counter. Returns 404 if the code doesn't exist.

## Rate Limiting

In-memory fixed-window rate limiter: 10 requests per 60s window, scoped per IP.

Response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `Retry-After` on 429.

## Database

Two tables: `urls` stores the shortened URL mappings and click counts, `url_analytics` logs each individual redirect event. Full schema is in `migrations/sqls/`.

## Tests

Integration tests use a dedicated MySQL container on port 3307, managed automatically by Jest's global setup/teardown: dev database is never touched.

```bash
npm test                    # all tests
npm run test:unit           # unit tests (in src/)
npm run test:integration    # integration tests (in tests/)
```

## Scripts

- `npm run build`: compile TypeScript
- `npm run db:up` / `npm run db:down`: Docker container lifecycle
- `npm run db:migrate` / `npm run db:migrate:down`: run or rollback migrations
- `npm run lint` / `npm run prettier`: linting and formatting
