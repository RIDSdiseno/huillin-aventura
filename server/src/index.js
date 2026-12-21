// Punto de entrada: carga .env de la raíz y levanta el servidor.
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, '..', '..', '.env'), quiet: true });

const { createApp } = await import('./app.js');
const { app } = createApp({ dataDir: process.env.DATA_DIR || undefined });

const PORT = Number(process.env.PORT || 3001);
const HOST = (process.env.LAN === '1' || process.env.TRUST_PROXY === '1') ? '0.0.0.0' : process.env.HOST || '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`Parque Huillín Aventura → http://localhost:${PORT}`);
  if (process.env.LAN === '1') {
    for (const list of Object.values(os.networkInterfaces())) {
      for (const n of list || []) if (n.family === 'IPv4' && !n.internal) console.log(`  En tu red (celular): http://${n.address}:${PORT}`);
    }
  }
});
