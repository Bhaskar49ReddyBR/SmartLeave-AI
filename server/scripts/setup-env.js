import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');
const examplePath = path.join(root, '.env.example');

if (!fs.existsSync(examplePath)) {
  console.error('Missing .env.example');
  process.exit(1);
}

if (fs.existsSync(envPath)) {
  console.log('server/.env already exists — leaving it unchanged.');
} else {
  fs.copyFileSync(examplePath, envPath);
  console.log('Created server/.env from .env.example');
  console.log('Edit MONGODB_URI if needed (local Mongo or Atlas).');
}
