/**
 * Fills the database named in .env with the demo sarees, so a freshly created
 * MongoDB Atlas cluster has something to look at. Does nothing if any product
 * already exists, so it cannot wipe real stock.
 */
// Node reads .env via --env-file-if-exists in the npm script, so no dotenv package.
import mongoose from 'mongoose';
import { connectDb } from './db.js';
import { seedDemoData } from './seed.js';

await connectDb();
await seedDemoData();
await mongoose.disconnect();
console.log('done');
