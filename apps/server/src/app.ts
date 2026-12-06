import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import type { ServerConfig } from './config.js';

export const SERVER_VERSION = '0.1.0';
/** Bumped whenever client and server messages change incompatibly. */
export const PROTOCOL_VERSION = 1;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
};

export interface StatusInfo {
  name: string;
  motd: string;
  version: string;
  protocol: number;
  players: number;
  rooms: number;
  defaultLanguage: string;
}

/**
 * HTTP server: `/api/status` plus the built web client (single port, like a
 * Minecraft server that also hands out its own client).
 */
export function createApp(config: ServerConfig, clientDir: string): Server {
  const root = resolve(clientDir);

  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');

    if (url.pathname === '/api/status') {
      const status: StatusInfo = {
        name: config.serverName,
        motd: config.motd,
        version: SERVER_VERSION,
        protocol: PROTOCOL_VERSION,
        players: 0,
        rooms: 0,
        defaultLanguage: config.defaultLanguage,
      };
      res.writeHead(200, { 'content-type': MIME['.json']!, 'cache-control': 'no-store' });
      res.end(JSON.stringify(status));
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end();
      return;
    }

    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    let file = normalize(join(root, pathname));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(file) || statSync(file).isDirectory()) {
      file = join(root, 'index.html'); // single-page app fallback
    }
    if (!existsSync(file)) {
      res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Web client not built yet. Run "pnpm build" first.');
      return;
    }
    const isAsset = file.includes(`${sep}assets${sep}`);
    res.writeHead(200, {
      'content-type': MIME[extname(file)] ?? 'application/octet-stream',
      'cache-control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  });
}
