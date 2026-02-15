import koa from 'koa';
import bodyparser from 'koa-bodyparser';
import loggerKoa from 'koa-logger';
import cors from 'koa2-cors';
import 'dotenv/config';
import { getUrlRoutes } from 'modules/url/url.routes';
import { rateLimiter } from 'middlewares/rate-limiter';
import { errorHandler } from 'middlewares/error-handler';

// init
const app = new koa();

// middlewares
app.use(cors());
app.use(loggerKoa());
app.use(errorHandler());
app.use(rateLimiter());
app.use(bodyparser());

// routes
getUrlRoutes(app);

// export server
export default app;
