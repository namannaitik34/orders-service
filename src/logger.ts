import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export interface LoggedRequest {
  method: string;
  path: string;
  body: unknown;
}

export interface Logger {
  info(msg: string, request: LoggedRequest, status: number): void;
  error(msg: string, error: unknown, request: LoggedRequest): void;
}

export function describeError(error: unknown): { type: string; message: string; stack: string } {
  if (!(error instanceof Error)) {
    return { type: typeof error, message: String(error), stack: '' };
  }
  return { type: error.name, message: error.message, stack: error.stack ?? '' };
}

/** Appends one JSON object per line to `file`. A failed write is reported on stderr. */
export function createLogger(file: string): Logger {
  const write = (entry: Record<string, unknown>): void => {
    try {
      mkdirSync(dirname(file), { recursive: true });
      appendFileSync(file, `${JSON.stringify(entry)}\n`);
    } catch (error) {
      console.error('could not write log entry:', error);
    }
  };
  const base = (level: 'info' | 'error', msg: string) => ({
    time: new Date().toISOString(),
    level,
    msg,
  });
  return {
    info: (msg, request, status) => write({ ...base('info', msg), request, status }),
    error: (msg, error, request) =>
      write({ ...base('error', msg), error: describeError(error), request }),
  };
}
