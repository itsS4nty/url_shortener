import { Middleware } from 'koa';
import { AppError } from 'lib/errors/error';

export const errorHandler = (): Middleware => {
    return async (ctx, next) => {
        try {
            await next();
        } catch (err) {
            // TODO: replace with structured logger for prod
            if (err instanceof AppError) {
                ctx.status = err.statusCode;
                ctx.body = err.toJSON();
            } else {
                console.error('Unhandled error:', err);
                ctx.status = 500;
                ctx.body = {
                    error: 'InternalError',
                    message: 'Internal server error',
                    statusCode: 500,
                };
            }
        }
    };
};
