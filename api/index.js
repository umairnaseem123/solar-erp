import mongoose from 'mongoose';
import app from '../server/index.js';

export default async function handler(req, res) {
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise().catch(() => {});
  }
  return app(req, res);
}