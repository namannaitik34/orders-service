import { setTimeout as sleep } from 'node:timers/promises';
import { normalCall, UNUSUAL, type Call } from './requests.ts';

function positive(name: string, fallback: number): number {
  const value = Number(process.env[name] ?? fallback);
  if (Number.isFinite(value) && value > 0) return value;
  throw new Error(`${name} must be a positive number`);
}

const fast = process.argv.includes('--fast');
const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const intervalMs = fast ? 100 : positive('TRAFFIC_INTERVAL_MS', 2000);
const periodMs = fast ? 12_000 : positive('TRAFFIC_HOURS', 6) * 3_600_000;
const REPEAT_CHANCE = 0.02;
const orderIds: string[] = [];

/** Sends one request. Resolves to the status and parsed body, or null if unreachable. */
async function send({ method, path, body }: Call) {
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    const reply = (await response.json()) as { id?: string };
    return { status: response.status, body: reply };
  } catch (error) {
    console.error(`${method} ${path} failed:`, (error as Error).message);
    return null;
  }
}

async function sendNormal(): Promise<void> {
  // Now and then look up, and sometimes cancel, an order placed earlier.
  if (orderIds.length > 0 && Math.random() < 0.1) {
    const [id] = orderIds.splice(Math.floor(Math.random() * orderIds.length), 1);
    const found = await send({ method: 'GET', path: `/orders/${id}` });
    // The server keeps orders in memory, so ids from before a restart are gone.
    if (found?.status === 200 && Math.random() < 0.5) {
      await send({ method: 'POST', path: `/orders/${id}/cancel` });
    }
    return;
  }
  const reply = await send(normalCall());
  if (reply?.status === 201 && reply.body.id) orderIds.push(reply.body.id);
  if (orderIds.length > 100) orderIds.shift();
}

async function sendUnusual(index: number): Promise<boolean> {
  const call = UNUSUAL[index];
  const reply = await send(call);
  if (reply) console.log(`unusual #${index + 1}: ${call.method} ${call.path} -> ${reply.status}`);
  return reply !== null;
}

const start = Date.now();
const slot = periodMs / UNUSUAL.length;
let introduced = 0;

console.log(`sending traffic to ${baseUrl} every ${intervalMs} ms`);
for (;;) {
  const elapsed = Date.now() - start;
  if (introduced < UNUSUAL.length && elapsed >= slot * (introduced + 0.5)) {
    if (await sendUnusual(introduced)) introduced += 1;
  } else if (introduced > 0 && Math.random() < REPEAT_CHANCE) {
    await sendUnusual(Math.floor(Math.random() * introduced));
  } else {
    await sendNormal();
  }
  if (fast && (introduced === UNUSUAL.length || elapsed > 18_000)) break;
  await sleep(intervalMs);
}

if (introduced < UNUSUAL.length) {
  console.error(`only ${introduced} of ${UNUSUAL.length} unusual requests were delivered`);
  process.exitCode = 1;
}
