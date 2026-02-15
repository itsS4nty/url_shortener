import { Middleware } from 'koa';
import { config } from 'config/config';

interface WindowEntry {
    count: number;
    windowStart: number;
    timer: NodeJS.Timeout;
}

/**
 * Fixed-window rate limiter.
 * Tracks request count per IP within a configurable time window.
 * Each entry self-cleans via its own timeout when the window expires.
 */
class RateLimiter {
    private windows: Map<string, WindowEntry> = new Map();

    constructor(
        private maxRequests: number,
        private windowMs: number,
    ) {}

    consume(ip: string): { allowed: boolean; remaining: number; retryAfterMs: number } {
        const now = Date.now();
        const entry = this.windows.get(ip);

        if (entry && now - entry.windowStart >= this.windowMs) {
            clearTimeout(entry.timer);
            this.windows.delete(ip);
        }

        if (!this.windows.has(ip)) {
            const timer = setTimeout(() => this.windows.delete(ip), this.windowMs);
            timer.unref();

            this.windows.set(ip, { count: 1, windowStart: now, timer });
            return { allowed: true, remaining: this.maxRequests - 1, retryAfterMs: 0 };
        }

        const current = this.windows.get(ip)!;
        current.count++;

        if (current.count > this.maxRequests) {
            const retryAfterMs = this.windowMs - (now - current.windowStart);
            return { allowed: false, remaining: 0, retryAfterMs };
        }

        return { allowed: true, remaining: this.maxRequests - current.count, retryAfterMs: 0 };
    }

    destroy() {
        for (const entry of this.windows.values()) {
            clearTimeout(entry.timer);
        }
        this.windows.clear();
    }
}

const limiter = new RateLimiter(config.rateLimit.maxRequests, config.rateLimit.windowMs);

export const resetRateLimiter = () => limiter.destroy();

export const rateLimiter = (): Middleware => {
    return async (ctx, next) => {
        const ip = ctx.ip || 'unknown';
        const { allowed, remaining, retryAfterMs } = limiter.consume(ip);

        ctx.set('X-RateLimit-Limit', String(config.rateLimit.maxRequests));
        ctx.set('X-RateLimit-Remaining', String(remaining));

        if (!allowed) {
            ctx.set('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
            ctx.status = 429;
            ctx.body = { error: 'Too many requests, please try again later' };
            return;
        }

        await next();
    };
};
