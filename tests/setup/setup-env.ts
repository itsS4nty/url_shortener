import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env.test'), override: true });

// Silence console output during tests
const noop = () => {};
console.log = noop;
console.error = noop;
