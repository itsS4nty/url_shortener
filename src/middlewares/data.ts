import { ValidationError, ValidationDetail } from 'lib/errors/middlewares/data';
import { validateSchemaSafe, ZodSchema } from 'lib/validation';
import { AppContext } from 'types/types';
import { $ZodIssue } from 'zod/v4/core';

const mapIssuesToDetails = (issues: $ZodIssue[]): ValidationDetail[] =>
    issues.map((issue) => ({
        field: issue.path?.join('.') || 'unknown',
        message: issue.message,
    }));

export const validateData = <P, B = undefined>(
    ctx: AppContext,
    bodySchema?: ZodSchema,
    paramsSchema?: ZodSchema,
) => {
    const VALUES: {
        PARAMS: P | undefined;
        BODY: B | undefined;
    } = {
        PARAMS: undefined,
        BODY: undefined,
    };
    if (bodySchema) {
        const method = ctx.request.method;
        const result = validateSchemaSafe<B>(
            bodySchema,
            method === 'GET' ? ctx.request.query : ctx.request.body,
        );
        if (!result.success) {
            throw new ValidationError('Invalid body data', mapIssuesToDetails(result.issues));
        }

        VALUES.BODY = result.data;
    }

    if (paramsSchema) {
        const result = validateSchemaSafe<P>(paramsSchema, ctx.params);
        if (!result.success) {
            throw new ValidationError('Invalid params data', mapIssuesToDetails(result.issues));
        }

        VALUES.PARAMS = result.data;
    }

    return VALUES;
};
