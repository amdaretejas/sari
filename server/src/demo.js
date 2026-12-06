/**
 * Local preview. Starts a throwaway MongoDB inside this process, fills it with
 * demo sarees and runs the API. Nothing is installed and no account is needed.
 * Data is wiped every time you stop it. Never use this to serve real customers.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { findFreePort, publishPort } from './port.js';

if (process.env.NODE_ENV === 'production') {
  console.error('demo mode must never run in production');
  process.exit(1);
}

const port = process.env.PORT
  ? Number(process.env.PORT)
  : await findFreePort(4000);

publishPort(port);
process.env.PORT = String(port);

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

console.log(
  `
  ----------------------------------------------
` +
  `  Demo API ready on port ${port}.

` +
  `  Now open a SECOND terminal and run:
` +
  `      cd web
      npm run dev

` +
  `  Then open  http://localhost:5173
` +
  `  ----------------------------------------------
`,
);

const stop = async () => { await mongod.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
