import type { Config } from 'jest';

const config: Config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/tests', '<rootDir>/src'],
    globalSetup: '<rootDir>/tests/setup/global-setup.ts',
    globalTeardown: '<rootDir>/tests/setup/global-teardown.ts',
    setupFiles: ['<rootDir>/tests/setup/setup-env.ts'],
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.json' }],
    },
    moduleNameMapper: {
        '^lib/(.*)$': '<rootDir>/src/lib/$1',
        '^config/(.*)$': '<rootDir>/src/config/$1',
        '^middlewares/(.*)$': '<rootDir>/src/middlewares/$1',
        '^modules/(.*)$': '<rootDir>/src/modules/$1',
        '^models/(.*)$': '<rootDir>/src/models/$1',
        '^types/(.*)$': '<rootDir>/src/types/$1',
        '^utils/(.*)$': '<rootDir>/src/utils/$1',
    },
    testMatch: ['**/*.test.ts'],
    verbose: true,
};

export default config;
