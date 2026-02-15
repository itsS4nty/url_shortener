import * as z from 'zod';
import * as urlSchemas from './schemas/url/url.schema';

const schemaCatalog = {
    ...urlSchemas.getSchemas(),
} as const;

type SchemaCatalog = typeof schemaCatalog;

export type ZodSchema = keyof SchemaCatalog;

export class SchemaValidationError extends Error {
    public readonly schema: ZodSchema;
    public readonly issues: z.core.$ZodIssue[];

    constructor(schema: ZodSchema, message: string, issues: z.core.$ZodIssue[]) {
        super(message);
        this.schema = schema;
        this.issues = issues;
    }
}

type ValidationResult<T> = { success: true; data: T } | { success: false; issues: z.core.$ZodIssue[] };

export const validateSchemaSafe = <T>(schemaId: ZodSchema, data: unknown): ValidationResult<T> => {
    try {
        return { success: true, data: validateSchema(schemaId, data) as T };
    } catch (err) {
        if (err instanceof SchemaValidationError) {
            return { success: false, issues: err.issues };
        }
    }
    return { success: false, issues: [] };
};

type SchemaOutput<T extends ZodSchema> = SchemaCatalog[T]['_output'];

const validateSchema = <T extends ZodSchema>(
    schemaId: ZodSchema,
    data: unknown,
): SchemaOutput<T> => {
    const result = schemaCatalog[schemaId].safeParse(data);

    if (!result.success)
        throw new SchemaValidationError(schemaId, result.error.message, result.error.issues);

    return result.data;
};
