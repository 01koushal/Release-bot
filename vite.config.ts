import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';


// Normalise whatever the user pasted into VITE_API_BASE_URL (trailing slash, full endpoint URL).
function normaliseBase(raw: string) {
  return raw.trim().replace(/\/+$/, '').replace(new RegExp(`/webhook(-test)?/releaseradar/releases$`), '');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = normaliseBase(env.VITE_API_BASE_URL ?? '');
  const proxyable = base && base !== 'same-origin';
  // In `npm run dev`, requests go through Vite so the browser never hits n8n directly (no CORS setup needed in dev).
  // The optional auth header is read from non-VITE_ variables, so it never reaches the browser bundle.
  const headers: Record<string, string> = {};
  if (env.N8N_AUTH_HEADER_NAME && env.N8N_AUTH_HEADER_VALUE) headers[env.N8N_AUTH_HEADER_NAME] = env.N8N_AUTH_HEADER_VALUE;

  return {
    plugins: [react()],
    server: {
      proxy: proxyable
        ? { '/__n8n': { target: base, changeOrigin: true, headers, rewrite: (p: string) => p.replace(/^\/__n8n/, '') } }
        : undefined,
    },
  };
});
