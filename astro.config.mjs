// @ts-check
import { glob, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

/** Page scripts only add movement and checks, so the text, fonts and main photo load ahead of them. */
const scriptsAfterPhotos = {
  name: 'scripts-after-photos',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': async ({ dir }) => {
      for await (const file of glob('**/*.html', { cwd: fileURLToPath(dir) })) {
        const path = new URL(file, dir);
        const page = await readFile(path, 'utf8');
        await writeFile(path, page.replaceAll('<script type="module" src=', '<script type="module" fetchpriority="low" src='));
      }
    },
  },
};

/** Runs the booking function inside `npm run dev`, so the forms really send from there too. */
const bookingInDev = {
  name: 'booking-in-dev',
  hooks: {
    /** @param {{ server: import('vite').ViteDevServer }} options */
    'astro:server:setup': ({ server }) => {
      server.middlewares.use('/api', async (req, res) => {
        const { default: worker } = await server.ssrLoadModule('/src/worker/index.ts');
        // Read each time, so new values work without a restart
        const env = parseEnv(await readFile(new URL('.env', import.meta.url), 'utf8').catch(() => ''));
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const request = new Request(new URL(req.originalUrl ?? '/', `http://${req.headers.host}`), {
          method: req.method ?? 'GET',
          headers: { 'Content-Type': req.headers['content-type'] ?? '', Origin: req.headers.origin ?? '' },
          ...(chunks.length && { body: Buffer.concat(chunks) }),
        });
        const response = await worker.fetch(request, env);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      });
    },
  },
};

export default defineConfig({
  site: 'https://www.kurjainteriors.in',
  // Same addresses as the previous site: /portfolio, /about, /contact
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  // Keep real spaces between inline elements
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap(), scriptsAfterPhotos, bookingInDev],
  vite: {
    // No inlined scripts or data URLs, so the Content-Security-Policy can stay strict
    build: { assetsInlineLimit: 0, cssTarget: ['chrome111', 'safari16.4', 'firefox114'] },
  },
});
