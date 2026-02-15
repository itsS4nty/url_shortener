import { generateCode } from './code-generator';

describe('generateCode', () => {
    it('should generate a code of the specified length', () => {
        const code = generateCode(7);
        expect(code).toHaveLength(7);
    });

    it('should generate different codes on successive calls', () => {
        const codes = new Set(Array.from({ length: 100 }, () => generateCode(7)));
        expect(codes.size).toBe(100);
    });

    it('should only contain URL-safe characters (base64url)', () => {
        for (let i = 0; i < 100; i++) {
            const code = generateCode(7);
            expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
        }
    });

    it('should respect different lengths', () => {
        expect(generateCode(5)).toHaveLength(5);
        expect(generateCode(10)).toHaveLength(10);
        expect(generateCode(1)).toHaveLength(1);
    });
});
