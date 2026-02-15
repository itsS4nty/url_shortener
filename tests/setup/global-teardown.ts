import { execSync } from 'child_process';
import path from 'path';

const ROOT = path.resolve(__dirname, '../..');

export default async function globalTeardown(): Promise<void> {
    console.log('\nStopping test database container…');
    execSync('docker-compose stop mysql_test', { cwd: ROOT, stdio: 'pipe' });
    console.log('Test container stopped.\n');
}
