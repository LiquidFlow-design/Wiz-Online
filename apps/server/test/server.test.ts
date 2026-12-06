import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp, PROTOCOL_VERSION } from '../src/app.js';
import {
  configFromProperties,
  DEFAULT_CONFIG,
  loadConfig,
  parseProperties,
} from '../src/config.js';

describe('server.properties', () => {
  it('creates defaults on first start and reads them back', () => {
    const dir = mkdtempSync(join(tmpdir(), 'arkanum-'));
    expect(loadConfig(dir)).toEqual(DEFAULT_CONFIG);
    const text = readFileSync(join(dir, 'server.properties'), 'utf8');
    expect(text).toContain('port=25590');
    writeFileSync(join(dir, 'server.properties'), text.replace('port=25590', 'port=30000'));
    expect(loadConfig(dir).port).toBe(30000);
  });

  it('ignores comments and falls back on invalid values', () => {
    const props = parseProperties(
      '# comment\nport=abc\nserver-name=Zur Gans\nnonsense\nmax-rooms=5\ndefault-language=fr',
    );
    expect(configFromProperties(props)).toMatchObject({
      port: 25590,
      serverName: 'Zur Gans',
      maxRooms: 5,
      defaultLanguage: 'de',
    });
  });
});

describe('http app', () => {
  const clientDir = mkdtempSync(join(tmpdir(), 'arkanum-client-'));
  writeFileSync(join(clientDir, 'index.html'), '<!doctype html><title>Arkanum</title>');
  const server = createApp(DEFAULT_CONFIG, clientDir);
  let base = '';

  beforeAll(async () => {
    await new Promise<void>((r) => server.listen(0, r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => server.close());

  it('reports status', async () => {
    const res = await fetch(`${base}/api/status`);
    const body = await res.json();
    expect(body).toMatchObject({ name: 'Arkanum', protocol: PROTOCOL_VERSION, players: 0 });
  });

  it('serves the client with SPA fallback', async () => {
    expect(await (await fetch(`${base}/`)).text()).toContain('Arkanum');
    expect(await (await fetch(`${base}/room/ABC123`)).text()).toContain('Arkanum');
  });

  it('blocks path traversal', async () => {
    const res = await fetch(`${base}/..%2f..%2fetc%2fpasswd`);
    expect(res.status).toBe(403);
    expect((await fetch(`${base}/%E0%A4%A`)).status).toBe(400);
  });
});
