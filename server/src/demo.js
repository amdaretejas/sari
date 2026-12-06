/**
 * Local preview. Starts a throwaway MongoDB inside this process, fills it with
 * demo sarees and runs the API. Nothing is installed and no account is needed.
 * Data is wiped every time you stop it. Never use this to serve real customers.
 */
import { createServer } from 'node:net';
import { MongoMemoryServer } from 'mongodb-memory-server';

if (process.env.NODE_ENV === 'production') {
  console.error('demo mode must never run in production');
  process.exit(1);
}

const port = Number(process.env.PORT || 4000);

// A stale server on the port gives a confusing stack trace, so check first.
await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once('error', e => {
    console.error(
      e.code === 'EADDRINUSE'
        ? `
Port ${port} is already being used by something else.
` +
          `Close the other program, or start this one on a different port:
` +
          `  Windows:  $env:PORT=4001; npm run demo
` +
          `  Mac/Linux: PORT=4001 npm run demo
` +
          `Then start the website with:  API_PORT=4001 npm run dev
`
        : e.message,
    );
    process.exit(1);
  });
  probe.once('listening', () => probe.close(resolve));
  probe.listen(port);
}).catch(reject => { throw reject; });

console.log('starting a temporary database...');
const mongod = await MongoMemoryServer.create();

process.env.MONGODB_URI = mongod.getUri() + 'kappat_demo';
process.env.JWT_SECRET ||= 'local-demo-only-not-a-real-secret';
process.env.DEV_LOGIN = 'true';
process.env.MAIL_FROM_NAME ||= 'Kappat';
process.env.UPI_ID ||= 'demo@okaxis';
process.env.UPI_PAYEE_NAME ||= 'Kappat';
process.env.CORS_ORIGINS ||= 'http://localhost:5173,http://127.0.0.1:5173';

const { seedDemoData } = await import('./seed.js');
const { connectDb } = await import('./db.js');
await connectDb();
await seedDemoData();

await import('./index.js');

console.log(`
  Demo API ready. Now open a second terminal and run:
` +
            `    cd web
    npm run dev

  Then open http://localhost:5173
`);

const stop = async () => { await mongod.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
