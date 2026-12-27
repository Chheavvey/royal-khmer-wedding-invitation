import { app } from '../server/index.js';

/**
 * Vercel Serverless Function Entrypoint for /api/*
 */
export default async function handler(req, res) {
  // Each database operation handles initialization, including the read-only invitation lookup.
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }
  return app(req, res);
}
