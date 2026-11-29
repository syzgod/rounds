// Source of the Netlify Function `graphql`. `pnpm --filter api run bundle:netlify`
// bundles it, with the built API, into netlify/functions/graphql.mjs.
// included_files keeps the repo layout, so the fixtures sit at <root>/data/fhir.
import { resolve } from 'node:path';

process.env.FHIR_DATA_DIR ??= resolve(import.meta.dirname, '../../data/fhir');

export { handler } from '../apps/api/dist/serverless.js';
