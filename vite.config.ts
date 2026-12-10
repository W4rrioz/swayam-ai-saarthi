import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin, type PluginOption, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { VitePWA } from 'vite-plugin-pwa';
import { buildContentSecurityPolicy } from './shared/csp';

declare const process: { cwd: () => string; env: Record<string, string | undefined> };

const SERVER_ENV_KEYS = [
  'AI_ENABLED',
  'AI_PROVIDER',
  'AI_DAILY_REQUEST_CAP',
  'AI_DAILY_PER_IP_CAP',
  'AI_RATE_LIMIT_PER_MIN',
  'RATE_LIMIT_SALT',
  'ALLOW_IN_MEMORY_RATE_LIMIT',
  'TRUST_PROXY_XFF',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'EMAIL_PROVIDER',
  'RESEND_API_KEY',
  'EMAIL_FROM',
  'GUARDIAN_VERIFIER',
  'AI_DAILY_PER_USER_CAP',
  'ACCOUNT_RETENTION_DAYS',
  'ACCOUNT_PURGE_ENABLED',
  'CRON_SECRET',
] as const;

const MAX_DEV_BODY_BYTES = 3_500_000;
const MAX_DEV_FEEDBACK_BYTES = 2_048;

interface ApiResponseLike {
  status: (code: number) => ApiResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ApiRequestLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface GeminiHandlerModule {
  handleGeminiRequest: (
    req: ApiRequestLike,
    res: ApiResponseLike,
    apiKeyOverride?: string,
    modelOverride?: string
  ) => Promise<void>;
}

interface FeedbackHandlerModule {
  handleFeedbackRequest: (req: ApiRequestLike, res: ApiResponseLike) => Promise<void>;
}

interface GuardianRequestHandlerModule {
  handleGuardianRequest: (req: ApiRequestLike, res: ApiResponseLike) => Promise<void>;
}

interface GuardianConfirmHandlerModule {
  handleGuardianConfirm: (req: ApiRequestLike, res: ApiResponseLike) => Promise<void>;
}

interface AccountDeleteHandlerModule {
  handleAccountDelete: (req: ApiRequestLike, res: ApiResponseLike) => Promise<void>;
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

function mountJsonApiMiddleware(
  server: ViteDevServer,
  options: {
    routePath: string;
    modulePath: string;
    maxBytes: number;
    invoke: (mod: unknown, req: ApiRequestLike, res: ApiResponseLike) => Promise<void>;
  }
) {
  server.middlewares.use(options.routePath, (rawReq, rawRes) => {
    const req = rawReq as unknown as NodeRequestLike;
    const res = rawRes as unknown as NodeResponseLike;

    const dispatch = (bodyText?: string) => {
      server
        .ssrLoadModule(options.modulePath)
        .then((mod) => {
          const resLike: ApiResponseLike = {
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
          return options.invoke(
            mod,
            {
              method: req.method,
              body: bodyText,
              headers: req.headers,
              socket: req.socket,
            },
            resLike
          );
        })
        .catch(() => {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
          }
          res.end(
            JSON.stringify({
              error: `Local ${options.routePath} middleware error.`,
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
        if (totalBytes > options.maxBytes) {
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
}

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'swayam-local-api',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      for (const key of SERVER_ENV_KEYS) {
        if (process.env[key] === undefined && env[key] !== undefined) {
          process.env[key] = env[key];
        }
      }
      const geminiApiKey = (process.env.GEMINI_API_KEY ?? env.GEMINI_API_KEY)?.trim();
      const geminiModel = (process.env.GEMINI_MODEL ?? env.GEMINI_MODEL)?.trim();

      mountJsonApiMiddleware(server, {
        routePath: '/api/gemini',
        modulePath: '/api/gemini.ts',
        maxBytes: MAX_DEV_BODY_BYTES,
        invoke: (mod, req, res) =>
          (mod as GeminiHandlerModule).handleGeminiRequest(req, res, geminiApiKey, geminiModel),
      });

      mountJsonApiMiddleware(server, {
        routePath: '/api/feedback',
        modulePath: '/api/feedback.ts',
        maxBytes: MAX_DEV_FEEDBACK_BYTES,
        invoke: (mod, req, res) => (mod as FeedbackHandlerModule).handleFeedbackRequest(req, res),
      });

      mountJsonApiMiddleware(server, {
        routePath: '/api/guardian/request',
        modulePath: '/api/guardian/request.ts',
        maxBytes: MAX_DEV_FEEDBACK_BYTES,
        invoke: (mod, req, res) =>
          (mod as GuardianRequestHandlerModule).handleGuardianRequest(req, res),
      });

      mountJsonApiMiddleware(server, {
        routePath: '/api/guardian/confirm',
        modulePath: '/api/guardian/confirm.ts',
        maxBytes: MAX_DEV_FEEDBACK_BYTES,
        invoke: (mod, req, res) =>
          (mod as GuardianConfirmHandlerModule).handleGuardianConfirm(req, res),
      });

      mountJsonApiMiddleware(server, {
        routePath: '/api/account/delete',
        modulePath: '/api/account/delete.ts',
        maxBytes: MAX_DEV_FEEDBACK_BYTES,
        invoke: (mod, req, res) =>
          (mod as AccountDeleteHandlerModule).handleAccountDelete(req, res),
      });
    },
    configurePreviewServer(server) {
      const env = loadEnv('production', process.cwd(), '');
      const configuredSupabaseUrl = (
        process.env.VITE_SUPABASE_URL ?? env.VITE_SUPABASE_URL
      )?.trim();
      const configuredCaptchaKey = (
        process.env.VITE_CAPTCHA_SITE_KEY ?? env.VITE_CAPTCHA_SITE_KEY
      )?.trim();
      const configuredPlausible = (
        process.env.VITE_PLAUSIBLE_DOMAIN ?? env.VITE_PLAUSIBLE_DOMAIN
      )?.trim();

      let vercelHeaders: Array<{ key: string; value: string }> = [];
      try {
        const rawVercel = readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8');
        const parsed = JSON.parse(rawVercel) as {
          headers?: Array<{ headers?: Array<{ key: string; value: string }> }>;
        };
        vercelHeaders = (parsed.headers?.[0]?.headers ?? []).map((header) => {
          if (
            header.key.toLowerCase() === 'content-security-policy' &&
            (configuredSupabaseUrl || configuredCaptchaKey || configuredPlausible)
          ) {
            return {
              key: header.key,
              value: buildContentSecurityPolicy({
                supabaseUrl: configuredSupabaseUrl,
                captchaSiteKey: configuredCaptchaKey,
                plausibleDomain: configuredPlausible,
              }),
            };
          }
          return header;
        });
      } catch {
        vercelHeaders = [];
      }

      server.middlewares.use((_req, res, next) => {
        for (const h of vercelHeaders) {
          res.setHeader(h.key, h.value);
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const enableVisualizer = process.env?.ANALYZE === 'true';
  const plugins: PluginOption[] = [
    react(),
    tailwindcss(),
    localApiPlugin(mode),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      includeAssets: ['favicon.svg', 'offline.html', 'manifest.webmanifest', 'theme-init.js'],
      workbox: {
        // Precache app shell and self-hosted fonts; includeAssets adds favicon, offline page, and manifest.
        globPatterns: ['index.html', 'assets/index-*.{js,css}', 'assets/*.woff2'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /\/[^/?]+\.[^/]+$/],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly',
            method: 'GET',
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly',
            method: 'POST',
          },
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && (url.pathname.startsWith('/assets/') || url.pathname.endsWith('.json')),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'swayam-static-and-json',
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ];
  if (enableVisualizer) {
    plugins.push(
      visualizer({
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
        open: false,
      })
    );
  }
  return {
    plugins,
    server: {
      port: 5173,
    },
  };
});
