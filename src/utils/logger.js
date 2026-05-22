import config from '../config.js';

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

export class Logger {
  constructor(module) {
    this.module = module;
    this.level = LEVELS[config.logging.level] ?? 1;
  }

  _log(level, msg, data) {
    if (LEVELS[level] < this.level) return;
    const prefix = `[${new Date().toISOString()}] [${level.toUpperCase()}] [${this.module}]`;
    const line = data ? `${prefix} ${msg} ${JSON.stringify(data)}` : `${prefix} ${msg}`;
    if (level === 'error') console.error(line);
    else if (level === 'warn') console.warn(line);
    else console.log(line);
  }

  debug(msg, data) { this._log('debug', msg, data); }
  info(msg, data) { this._log('info', msg, data); }
  warn(msg, data) { this._log('warn', msg, data); }
  error(msg, data) { this._log('error', msg, data); }
}

export default Logger;
