import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleHomelogAgentRequest } from './api/_agentHandler.js';

function homelogAgentPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/homelog-agent', async (req, res, next) => {
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
      }
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST /api/homelog-agent.' }));
        return;
      }

      try {
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        const body = raw ? JSON.parse(raw) : {};
        const result = await handleHomelogAgentRequest(body, process.env);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: 'Invalid request payload for HomeLog Upkeep Agent.',
            detail: err?.message || 'Unknown error',
          })
        );
      }
    });
  };

  return {
    name: 'homelog-agent-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), homelogAgentPlugin()],
});
