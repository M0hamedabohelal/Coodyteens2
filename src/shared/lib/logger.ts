/**
 * Environment-aware logger utility.
 * In production builds, console logging is disabled to keep devtools clean and protect internal details.
 * Errors are always emitted in every environment: a production client error
 * must stay visible (next.config.ts also keeps console.error out of the
 * production removeConsole strip).
 */
const isDev =
  process.env.NODE_ENV !== 'production' ||
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV));

export const logger = {
  log: (...args: unknown[]) => {
    if (isDev) {
      console.log(...args);
    }
  },
  info: (...args: unknown[]) => {
    if (isDev) {
      console.info(...args);
    }
  },
  warn: (...args: unknown[]) => {
    if (isDev) {
      console.warn(...args);
    }
  },
  error: (...args: unknown[]) => {
    console.error(...args);
  },
};
