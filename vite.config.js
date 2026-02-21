import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const target = env.VITE_ODDONEOUT_API_PROXY_TARGET
    || env.VITE_API_PROXY_TARGET
    || env.VITE_QUIZ_API_BASE_URL

  const defineEnv = Object.fromEntries(
    Object.entries(env).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)])
  )

  defineEnv['globalThis.__APP_VITE_ENV__'] = JSON.stringify(env)

  return {
    plugins: [react()],
    define: defineEnv,
    server: {
      proxy: target
        ? {
            '/api': {
              target,
              changeOrigin: true,
              secure: false,
            },
          }
        : undefined,
    },
  };
})
