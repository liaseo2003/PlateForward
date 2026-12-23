import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { readSupabaseConfig } from './src/lib/supabase-config.ts'

export default defineConfig(({ command }) => {
  // Cloudflare sets WORKERS_CI. Stop there rather than publish a site that
  // can't reach Supabase or that contains a secret key.
  if (command === 'build' && process.env.WORKERS_CI) {
    readSupabaseConfig(process.env)
  }

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/test-setup.ts',
    },
  }
})
