import mongoose from 'mongoose';

export async function connectDb() {
  if (mongoose.connection.readyState === 1) return; // demo mode connects before the server starts
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('mongo connected');
}
