import { execSync } from 'node:child_process';

export default function setup() {
  const testUrl = 'file:./test.db?connection_limit=1&socket_timeout=10';
  process.env.DATABASE_URL = testUrl;
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: testUrl },
  });
}
