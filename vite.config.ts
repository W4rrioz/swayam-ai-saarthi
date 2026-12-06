import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

declare const process: { cwd: () => string };

interface GeminiHandlerModule {
  handleGeminiRequest: (
    req: { method?: string; body?: unknown },
    res: {
      status: (code: number) => unknown;
      json: (data: unknown) => void;
      setHeader: (name: string, value: string) => void;
    },
    apiKeyOverride?: string
  ) => Promise<void>;
}

type NodeRequestLike = {
  method?: string;
  on: (event: string, listener: (arg?: unknown) => void) => void;
};

type NodeResponseLike = {
  statusCode: number;
  headersSent: boolean;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
};

function geminiApiPlugin(mode: string): Plugin {
  return {
    name: 'swayam-gemini-api',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      const geminiApiKey = env.GEMINI_API_KEY?.trim();

      server.middlewares.use('/api/gemini', (rawReq, rawRes) => {
        const req = rawReq as unknown as NodeRequestLike;
        const res = rawRes as unknown as NodeResponseLike;

        const dispatch = (bodyText?: string) => {
          server
            .ssrLoadModule('/api/gemini.ts')
            .then((mod) => {
              const { handleGeminiRequest } = mod as GeminiHandlerModule;
              const resLike = {
                status(code: number) {
                  res.statusCode = code;
                  return resLike;
                },
                setHeader(name: string, value: string) {
                  res.setHeader(name, value);
                },
                json(data: unknown) {
                  if (!res.headersSent) {
                    res.setHeader('Content-Type', 'application/json');
                  }
                  res.end(JSON.stringify(data));
                },
              };
              return handleGeminiRequest(
                { method: req.method, body: bodyText },
                resLike,
                geminiApiKey
              );
            })
            .catch((err: unknown) => {
              if (!res.headersSent) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(
                JSON.stringify({
                  error:
                    err instanceof Error ? err.message : 'Local /api/gemini middleware error.',
                })
              );
            });
        };

        if (req.method === 'POST') {
          const chunks: Uint8Array[] = [];
          const decoder = new TextDecoder();
          req.on('data', (chunk) => {
            if (typeof chunk === 'string') {
              chunks.push(new TextEncoder().encode(chunk));
            } else if (chunk instanceof Uint8Array) {
              chunks.push(chunk);
            }
          });
          req.on('end', () => {
            let bodyText = '';
            for (const part of chunks) {
              bodyText += decoder.decode(part, { stream: true });
            }
            bodyText += decoder.decode();
            dispatch(bodyText || undefined);
          });
          req.on('error', (err) => {
            if (!res.headersSent) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
            }
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Failed to read request body.',
              })
            );
          });
        } else {
          dispatch(undefined);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), geminiApiPlugin(mode)],
  server: {
    port: 5173,
  },
}));
