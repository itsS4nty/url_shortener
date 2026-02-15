import Application from 'koa';
import Router from '@koa/router';
import { manageRequest } from 'middlewares/request-handler';
import { createUrlController, redirectUrlController } from './url.controller';

export const getUrlRoutes = (app: Application) => {
    const router = new Router();

    router.get(
        '/:code',
        manageRequest({
            handler: redirectUrlController,
            validate: {
                params: 'getUrlSchema',
            },
        }),
    );

    router.post(
        '/shorten',
        manageRequest({
            handler: createUrlController,
            validate: {
                body: 'postSchema',
            },
        }),
    );

    app.use(router.routes());
};
