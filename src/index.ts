import 'dotenv/config';
import { ApiServer } from './server';

if (process.env.NODE_ENV === 'dev') {
    console.clear();
}

const startServer = async () => {
    const server = new ApiServer();
    await server.listen();
};

startServer();
