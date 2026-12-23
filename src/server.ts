import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Logger } from './logger.ts';
import { badRequest, type Reply } from './reply.ts';
import type { Router } from './router.ts';

const MAX_BODY_BYTES = 64 * 1024;

/** Reads the request body as text, or null when it exceeds the size limit. */
async function readBody(req: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size <= MAX_BODY_BYTES) chunks.push(chunk as Buffer);
  }
  return size > MAX_BODY_BYTES ? null : Buffer.concat(chunks).toString('utf8');
}

function send(res: ServerResponse, { status, body }: Reply): void {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
  route: Router,
  logger: Logger,
): Promise<void> {
  const request = { method: req.method ?? 'GET', path: req.url ?? '/', body: null as unknown };
  const finish = (reply: Reply): void => {
    send(res, reply);
    logger.info('request completed', request, reply.status);
  };
  try {
    const text = await readBody(req);
    if (text === null) return finish({ status: 413, body: { ok: false, reason: 'too_large' } });
    if (text !== '') {
      try {
        request.body = JSON.parse(text);
      } catch {
        request.body = text;
        return finish(badRequest());
      }
    }
    if (!request.path.startsWith('/')) return finish(badRequest());
    const url = new URL(`http://localhost${request.path}`);
    finish(route({ method: request.method, url, body: request.body }));
  } catch (error) {
    // A client that disconnected mid-request is not a server fault.
    if (req.destroyed && !req.complete) return;
    logger.error('request failed', error, request);
    send(res, { status: 500, body: { ok: false, reason: 'internal_error' } });
  }
}

export function createApp(route: Router, logger: Logger): Server {
  return createServer((req, res) => void handle(req, res, route, logger));
}
