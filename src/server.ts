import { Server } from 'http';
import { AddressInfo } from 'net';
import app from './app';
import { checkConnection } from 'lib/database/connection';
import 'dotenv/config';

export class ApiServer {
    server!: Server;
    public constructor() {}

    listen = async () => {
        await checkConnection();

        const PORT = process.env.PORT || 3030;
        this.server = app.listen(PORT, async () => {
            console.log(`When it's ${new Date().toLocaleString()} we are getting ready`);
            console.log(`Starting in ${process.env.NODE_ENV} mode`);
            console.log(`Listening on ${PORT}`);
        });
    };

    close = () => {
        this.server.close();
    };

    address = () => {
        return this.server.address() as AddressInfo;
    };
}
