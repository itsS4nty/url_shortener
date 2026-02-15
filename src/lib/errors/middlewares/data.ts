import { AppError } from '../error';

export interface ValidationDetail {
    field: string;
    message: string;
}

export class ValidationError extends AppError {
    public readonly details: ValidationDetail[];

    constructor(message: string = 'Invalid request data', details: ValidationDetail[] = []) {
        super(message, 400);
        this.details = details;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            ...(this.details.length > 0 && { details: this.details }),
        };
    }
}

export class NotFoundError extends AppError {
    constructor(message: string = 'Resource not found') {
        super(message, 404);
    }
}

export class InternalError extends AppError {
    constructor(message: string = 'Internal server error') {
        super(message, 500);
    }
}
