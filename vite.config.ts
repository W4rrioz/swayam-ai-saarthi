import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

declare const process: { cwd: () => string };

const MAX_DEV_BODY_BYTES = 3_500_000;

interface GeminiResponseLike {
  status: (code: number) => GeminiResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface GeminiHandlerModule {
  handleGeminiRequest: (
    req: {
      method?: string;
      body?: unknown;
      headers?: Record<string, string | string[] | undefined>;
      socket?: { remoteAddress?: string };
    },
    res: GeminiResponseLike,
    apiKeyOverride?: string
  ) => Promise<void>;
}

type NodeRequestLike = {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  on: (event: string, listener: (arg?: unknown) => void) => void;
  destroy?: () => void;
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
              const resLike: GeminiResponseLike = {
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
                {
                  method: req.method,
                  body: bodyText,
                  headers: req.headers,
                  socket: req.socket,
                },
                resLike,
                geminiApiKey
              );
            })
            .catch(() => {
              if (!res.headersSent) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(
                JSON.stringify({
                  error: 'Local /api/gemini middleware error.',
                  code: 'UPSTREAM',
                })
              );
            });
        };

        if (req.method === 'POST') {
          const chunks: Uint8Array[] = [];
          const decoder = new TextDecoder();
          const encoder = new TextEncoder();
          let totalBytes = 0;
          let aborted = false;

          req.on('data', (chunk) => {
            if (aborted) return;
            const bytes =
              typeof chunk === 'string'
                ? encoder.encode(chunk)
                : chunk instanceof Uint8Array
                  ? chunk
                  : null;
            if (!bytes) return;

            totalBytes += bytes.byteLength;
            if (totalBytes > MAX_DEV_BODY_BYTES) {
              aborted = true;
              if (!res.headersSent) {
                res.statusCode = 413;
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(
                JSON.stringify({
                  error: 'Request body exceeds the maximum allowed size.',
                  code: 'PAYLOAD_TOO_LARGE',
                })
              );
              return;
            }
            chunks.push(bytes);
          });
          req.on('end', () => {
            if (aborted) return;
            let bodyText = '';
            for (const part of chunks) {
              bodyText += decoder.decode(part, { stream: true });
            }
            bodyText += decoder.decode();
            dispatch(bodyText || undefined);
          });
          req.on('error', () => {
            if (aborted) return;
            if (!res.headersSent) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
            }
            res.end(
              JSON.stringify({
                error: 'Failed to read request body.',
                code: 'INVALID_INPUT',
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
