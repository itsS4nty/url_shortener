import { PoolConnection } from 'mysql2/promise';
import { ParameterizedContext, DefaultContext } from 'koa';

declare namespace NodeJS {
    interface ProcessEnv {
        PORT: string;
        NODE_ENV: 'dev' | 'production' | 'test';
        DATA_PATH: string;
        BASE_URL: string;
    }
}

export interface AppState {
    correlationId: string;
    socket: unknown;
    dbConnection: PoolConnection;
}

export type AppContext = ParameterizedContext<AppState, DefaultContext>;
