import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';

const app = createApp();

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  console.log('MongoDB connected');
} catch (e) {
  console.error('MongoDB connection failed:', e.message);
  console.error('Check MONGODB_URI and that your database is reachable.');
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`SmartLeave API http://localhost:${config.port}`);
});
