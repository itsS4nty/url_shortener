export const isDuplicateKeyError = (err: unknown): boolean => {
    return (err as { code?: string }).code === 'ER_DUP_ENTRY';
};
