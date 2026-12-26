import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { hc } from 'hono/client';
import { Miniflare } from 'miniflare';
import config from '../../cloudflare.config.ts';
import { createApp, type AppType } from '../app.ts';
import type { IdentityResolver } from '../auth/identity.ts';
import type { Coach } from '../coach.ts';
import { database } from '../db/index.ts';
import type { Structure } from '../structure.ts';
import { findOrCreateUser } from '../users.ts';

const root = path.resolve(import.meta.dirname, '..', '..');

export type Platform = { env: Env; dispose: () => Promise<void> };

// The bindings of cloudflare.config.ts with a local D1 and the committed migrations applied,
// thrown away with the platform. The secrets have no value here; a test that needs one sets it.
export async function platform(): Promise<Platform> {
  const { name, compatibilityDate, env: bindings } = config.worker;
  // Miniflare wants a Worker to run, though the tests only read its bindings.
  const manifest = {
    mainModule: 'index.js',
    modules: { 'index.js': { type: 'esm' as const, contents: 'export default {};' } },
  };
  const miniflare = new Miniflare({
    workers: [{ config: { name, compatibilityDate, env: bindings, manifest } }],
  });
  const env = await miniflare.getBindings<Env>();
  await applyMigrations(env.DB);
  return { env, dispose: () => miniflare.dispose() };
}

// drizzle-kit writes one file per migration with this marker between statements.
async function applyMigrations(db: D1Database) {
  const dir = path.join(root, 'migrations');
  const files = (await readdir(dir)).filter((file) => file.endsWith('.sql')).toSorted();
  const sources = await Promise.all(files.map((file) => readFile(path.join(dir, file), 'utf8')));
  const statements = sources
    .flatMap((sql) => sql.split('--> statement-breakpoint'))
    .map((statement) => statement.trim())
    .filter((statement) => statement !== '');
  await db.batch(statements.map((statement) => db.prepare(statement)));
}

const identityOf =
  (email: string | undefined): IdentityResolver =>
  () =>
    Promise.resolve(email === undefined ? undefined : { email });

// No test reaches Claude; a route that needs the structurer or the coach gets one from
// its test.
const noStructure: Structure = () => Promise.reject(new Error('no structurer in this test'));
const noCoach: Coach = () => Promise.reject(new Error('no coach in this test'));

export type Fakes = { structure?: Structure | undefined; coach?: Coach | undefined };

// The id of the user a test speaks as, created on first use.
export const userIdOf = async (env: Env, email: string) =>
  (await findOrCreateUser(database(env.DB), email)).id;

// The app with Access replaced by a fixed identity (or none).
export const appAs = (
  email: string | undefined,
  { structure = noStructure, coach = noCoach }: Fakes = {},
) => createApp({ identity: identityOf(email), structure, coach });

// The same typed client the page uses, pointed at the app instead of the network.
export function clientAs(env: Env, email: string | undefined, fakes?: Fakes) {
  const app = appAs(email, fakes);
  return hc<AppType>('https://trainote.test', {
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      Promise.resolve(app.request(input, init, env)),
  });
}
