import { createLogger } from './logger.ts';
import { createRouter } from './router.ts';
import { createApp } from './server.ts';
import { createStore } from './store.ts';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const logFile = process.env.LOG_FILE ?? 'logs/service.log';

const server = createApp(createRouter(createStore()), createLogger(logFile));

server.listen(port, host, () => {
  console.log(`orders-service listening on http://${host}:${port}, logging to ${logFile}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close();
    server.closeAllConnections();
  });
}
