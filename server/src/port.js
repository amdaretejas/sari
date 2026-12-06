import { createServer } from 'node:net';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Shared between the API and the dev server so neither has to be told the port.
export const PORT_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.demo-port');

const isFree = port => new Promise(resolve => {
  const probe = createServer();
  probe.once('error', () => resolve(false));
  probe.once('listening', () => probe.close(() => resolve(true)));
  probe.listen(port, '0.0.0.0');
});

/**
 * A stale or half-dead server can hold a port open, so try a range rather than
 * failing on the first clash.
 */
export async function findFreePort(start = 4000, tries = 20) {
  for (let p = start; p < start + tries; p++) {
    if (await isFree(p)) return p;
  }
  throw new Error(`No free port between ${start} and ${start + tries}`);
}

export const publishPort = port => writeFileSync(PORT_FILE, String(port));

export const readPublishedPort = () =>
  (existsSync(PORT_FILE) ? Number(readFileSync(PORT_FILE, 'utf8').trim()) : 0) || 0;
