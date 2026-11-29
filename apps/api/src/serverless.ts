import serverless from 'serverless-http';

// Settings for the Netlify Function. Netlify build env vars are not visible at
// runtime, so they are set here. The app modules load after this, because some
// of them read the env at import time.
process.env.GRAPHQL_SCHEMA_IN_MEMORY = '1'; // /var/task is read-only
process.env.FHIR_TIMEOUT_MS ??= '8000'; // Netlify kills a function after 10 s
// FHIR_DATA_DIR is set by the function file (netlify/functions/graphql.mjs).

type Handler = ReturnType<typeof serverless>;
let cached: Promise<Handler> | undefined;

async function createHandler(): Promise<Handler> {
  const { createApp } = await import('./create-app.js');
  const app = await createApp();
  await app.init();
  const instance: unknown = app.getHttpAdapter().getInstance();
  return serverless(instance as Parameters<typeof serverless>[0]);
}

const FUNCTION_PATH = '/.netlify/functions/graphql';

/** Nest serves GraphQL on /graphql, whichever of the two paths Netlify sends. */
function withNestPath<T extends object>(event: T): T {
  const path: unknown = Reflect.get(event, 'path');
  if (typeof path !== 'string' || !path.startsWith(FUNCTION_PATH)) return event;
  return { ...event, path: `/graphql${path.slice(FUNCTION_PATH.length)}` };
}

/** Netlify Function handler. The Nest app is built once per warm instance. */
export const handler: Handler = async (event, context) => {
  cached ??= createHandler();
  event = withNestPath(event);
  return (await cached)(event, context);
};
