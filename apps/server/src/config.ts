import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Server settings, read from `server.properties` (Minecraft style). */
export interface ServerConfig {
  serverName: string;
  motd: string;
  port: number;
  maxRooms: number;
  defaultLanguage: 'de' | 'en';
}

export const DEFAULT_PORT = 25590;

export const DEFAULT_CONFIG: ServerConfig = {
  serverName: 'Arkanum',
  motd: 'Willkommen in der Taverne!',
  port: DEFAULT_PORT,
  maxRooms: 50,
  defaultLanguage: 'de',
};

const KEYS: Record<keyof ServerConfig, string> = {
  serverName: 'server-name',
  motd: 'motd',
  port: 'port',
  maxRooms: 'max-rooms',
  defaultLanguage: 'default-language',
};

/** Parses `key=value` lines; `#` starts a comment line. */
export function parseProperties(text: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    map.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  return map;
}

export function configFromProperties(props: Map<string, string>): ServerConfig {
  const int = (key: string, fallback: number, min: number, max: number): number => {
    const v = Number(props.get(key));
    return Number.isInteger(v) && v >= min && v <= max ? v : fallback;
  };
  const lang = props.get(KEYS.defaultLanguage);
  return {
    serverName: props.get(KEYS.serverName) || DEFAULT_CONFIG.serverName,
    motd: props.get(KEYS.motd) ?? DEFAULT_CONFIG.motd,
    port: int(KEYS.port, DEFAULT_CONFIG.port, 1, 65535),
    maxRooms: int(KEYS.maxRooms, DEFAULT_CONFIG.maxRooms, 1, 10_000),
    defaultLanguage: lang === 'en' || lang === 'de' ? lang : DEFAULT_CONFIG.defaultLanguage,
  };
}

export function toProperties(config: ServerConfig): string {
  const lines = [
    '# Arkanum server settings',
    '# Changes take effect after a restart.',
    ...(Object.keys(KEYS) as (keyof ServerConfig)[]).map((k) => `${KEYS[k]}=${config[k]}`),
  ];
  return lines.join('\n') + '\n';
}

/** Loads `<dataDir>/server.properties`, creating it with defaults on first start. */
export function loadConfig(dataDir: string): ServerConfig {
  const file = join(dataDir, 'server.properties');
  if (!existsSync(file)) {
    mkdirSync(dataDir, { recursive: true });
    writeFileSync(file, toProperties(DEFAULT_CONFIG), 'utf8');
    return { ...DEFAULT_CONFIG };
  }
  return configFromProperties(parseProperties(readFileSync(file, 'utf8')));
}
