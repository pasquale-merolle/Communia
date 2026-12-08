import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { createApp } from './app';
import { ddl } from './ddl';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL ?? '';
const bootstrapSecret = process.env.COMMUNIA_BOOTSTRAP_SECRET ?? '';
const webOrigin = process.env.COMMUNIA_WEB_ORIGIN ?? 'http://localhost:8081';
const port = Number(process.env.PORT ?? 8787);

if (!databaseUrl) {
  console.error('Manca DATABASE_URL.');
  process.exit(1);
}

const client = postgres(databaseUrl, { max: 4, prepare: false });
await client.unsafe(ddl);
const db = drizzle(client, { schema });
const app = createApp({
  db,
  bootstrapSecret,
  webOrigin,
  openRouteServiceApiKey: process.env.OPENROUTESERVICE_API_KEY ?? '',
});

export default {
  port,
  fetch: app.fetch,
};

if (process.env.NODE_ENV !== 'test') {
  const { serve } = await import('@hono/node-server');
  serve({ fetch: app.fetch, port });
  console.log(`Communia API su :${port}`);
}
