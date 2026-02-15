import { randomBytes } from 'crypto';

export const generateCode = (length: number): string => {
    return randomBytes(length).toString('base64url').slice(0, length);
};
