import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import { AppModule } from './app.module.js';

const DEFAULT_WEB_ORIGIN = 'http://localhost:5173';

/** Builds the Nest app with CORS. The caller listens or inits it. */
export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? DEFAULT_WEB_ORIGIN });
  return app;
}
