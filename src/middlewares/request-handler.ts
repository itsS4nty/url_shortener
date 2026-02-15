import { ZodSchema } from 'lib/validation';
import { randomUUID } from 'crypto';
import { validateData } from './data';
import { getConnection } from 'lib/database/connection';
import { AppContext } from 'types/types';

type Handler<P, B> = B extends undefined
    ? (params: P, ctx: AppContext) => Promise<unknown>
    : (params: P, body: B, ctx: AppContext) => Promise<unknown>;

interface ManagedRequestParams<P, B = undefined> {
    handler: Handler<P, B>;
    validate?: {
        params?: ZodSchema;
        body?: ZodSchema;
    };
}

export function manageRequest<P>(
    params: ManagedRequestParams<P>,
): (ctx: AppContext) => Promise<unknown>;
export function manageRequest<P, B>(
    params: ManagedRequestParams<P, B>,
): (ctx: AppContext) => Promise<unknown>;
export function manageRequest<P, B = undefined>(params: ManagedRequestParams<P, B>) {
    return async (ctx: AppContext) => {
        ctx.state.correlationId = randomUUID();
        ctx.state.dbConnection = await getConnection();

        try {
            const { validate, handler } = params;
            const execute = handler as (...args: unknown[]) => Promise<unknown>;

            if (!validate) {
                ctx.body = await execute(ctx);
                ctx.status = 200;
                return;
            }

            const { BODY, PARAMS } = validateData<P, B>(ctx, validate.body, validate.params);

            let result: unknown;
            if (PARAMS && BODY) {
                result = await execute(PARAMS, BODY, ctx);
            } else if (PARAMS || BODY) {
                result = await execute(PARAMS ?? BODY, ctx);
            } else {
                result = await execute(ctx);
            }

            // only set body/status if handler returned a value (skips redirects and void handlers)
            if (result !== undefined) {
                ctx.body = result;
                ctx.status = 200;
            }
        } finally {
            ctx.state.dbConnection?.release();
        }
    };
}
