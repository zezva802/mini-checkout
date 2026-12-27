import { DataSource } from 'typeorm';

// Creates the test database on the first run.
export default async function setup(): Promise<void> {
  const url = new URL(process.env.TEST_DATABASE_URL!);
  const database = url.pathname.slice(1);
  url.pathname = '/postgres';

  const admin = await new DataSource({
    type: 'postgres',
    url: url.toString(),
  }).initialize();
  try {
    const existing: unknown[] = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [database],
    );
    if (existing.length === 0) {
      await admin.query(`CREATE DATABASE "${database}"`);
    }
  } finally {
    await admin.destroy();
  }
}
