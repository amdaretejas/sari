import { createServer, connect } from 'node:net';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Shared between the API and the dev server so neither has to be told the port.
export const PORT_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.demo-port');

/** Can we open a TCP connection to this port? If yes, something is already there. */
const answers = (port, host) => new Promise(resolve => {
  const socket = connect({ port, host });
  const done = result => { socket.destroy(); resolve(result); };
  socket.setTimeout(400);
  socket.once('connect', () => done(true));
  socket.once('timeout', () => done(false));
  socket.once('error', () => done(false));
});

/** Can we bind it the way express will (no host, so dual-stack "::")? */
const bindable = port => new Promise(resolve => {
  const probe = createServer();
  probe.once('error', () => resolve(false));
  probe.once('listening', () => probe.close(() => resolve(true)));
  probe.listen(port);
});

/**
 * Windows lets a second process bind a port another process is already serving,
 * and the old one keeps answering. So a port only counts as free when nothing
 * replies on it AND we can bind it.
 */
const isFree = async port =>
  !(await answers(port, '127.0.0.1')) &&
  !(await answers(port, '::1')) &&
  (await bindable(port));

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
