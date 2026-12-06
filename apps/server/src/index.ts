import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApp, SERVER_VERSION } from './app.js';
import { loadConfig } from './config.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const dataDir = resolve(process.env.ARKANUM_DATA_DIR ?? 'data');
const clientDir = resolve(process.env.ARKANUM_CLIENT_DIR ?? resolve(here, '../../client/dist'));

const config = loadConfig(dataDir);
const port = Number(process.env.PORT) || config.port;

const server = createApp(config, clientDir);
server.listen(port, () => {
  console.log(`[Arkanum] Server "${config.serverName}" v${SERVER_VERSION}`);
  console.log(`[Arkanum] Listening on http://localhost:${port}`);
  console.log(`[Arkanum] Data directory: ${dataDir}`);
});

const shutdown = (): void => {
  console.log('[Arkanum] Shutting down…');
  server.close(() => process.exit(0));
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
