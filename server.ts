import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './server/config/db';
import { createSsaApp } from './server/ssaApp';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const dbStatus = await connectDatabase();
  const { app, repo } = createSsaApp();
  await repo.initFromDatabase();

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Smart Shopping Assistant running on http://0.0.0.0:${PORT} [${dbStatus.mode}]`,
    );
  });
}

startServer().catch((error) => {
  console.error('Failed to start Smart Shopping Assistant:', error);
  process.exit(1);
});
