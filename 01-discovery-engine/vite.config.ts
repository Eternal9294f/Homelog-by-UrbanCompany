import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { analyzeWithBestAvailableEngine } from './src/engine/llmClassifier';
import type { FeedbackInput } from './src/engine/types';

function localAnalyzeApiPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');
  const runtimeEnv: Record<string, string | undefined> = {
    ...process.env,
    ...env,
  };

  const attachMiddleware = (middlewares: {
    use: (
      path: string,
      handler: (
        req: { method?: string; on: (event: string, cb: (chunk: Buffer) => void) => void },
        res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (s: string) => void },
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use('/api/analyze', (req, res, next) => {
      if (req.method !== 'POST') {
        if (req.method === 'GET') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Use POST /api/analyze' }));
          return;
        }
        next();
        return;
      }

      const chunks: Buffer[] = [];
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', () => {
        void (async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            const parsed = (raw ? JSON.parse(raw) : {}) as {
              items?: FeedbackInput[];
              n8nWebhookUrl?: string;
              preferBuiltin?: boolean;
            };
            const items = Array.isArray(parsed.items) ? parsed.items : [];
            if (items.length === 0) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Provide a non-empty "items" array.' }));
              return;
            }
            const result = await analyzeWithBestAvailableEngine(items, runtimeEnv, {
              n8nWebhookUrl: parsed.n8nWebhookUrl,
              preferBuiltin: parsed.preferBuiltin,
            });
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Internal analysis error',
              })
            );
          }
        })();
      });
    });
  };

  return {
    name: 'uc-local-analyze-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localAnalyzeApiPlugin(mode)],
}));
