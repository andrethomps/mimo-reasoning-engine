import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const ENV_FILE = resolve(process.cwd(), '.env');

function parseEnvFile(path) {
  if (!existsSync(path)) return {};
  const content = readFileSync(path, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
  }
  return env;
}

const fileEnv = parseEnvFile(ENV_FILE);

function env(key, fallback) {
  return process.env[key] || fileEnv[key] || fallback;
}

export const config = {
  api: {
    key: env('MIMO_API_KEY', ''),
    baseUrl: env('MIMO_BASE_URL', 'https://token-plan-sgp.xiaomimimo.com/v1'),
    model: env('MIMO_MODEL', 'v2.5-pro'),
    maxTokens: parseInt(env('MIMO_MAX_TOKENS', '8192'), 10),
    temperature: parseFloat(env('MIMO_TEMPERATURE', '0.3')),
    timeout: parseInt(env('MIMO_TIMEOUT', '120000'), 10),
  },
  cache: {
    enabled: env('CACHE_ENABLED', 'true') === 'true',
    ttl: parseInt(env('CACHE_TTL', '3600'), 10),
    maxSize: parseInt(env('CACHE_MAX_SIZE', '100'), 10),
  },
  output: {
    defaultStyle: env('DEFAULT_OUTPUT_STYLE', 'structured'),
    streaming: env('ENABLE_STREAMING', 'true') === 'true',
  },
  logging: {
    level: env('LOG_LEVEL', 'info'),
    file: env('LOG_FILE', './logs/engine.log'),
  },
};

export default config;
