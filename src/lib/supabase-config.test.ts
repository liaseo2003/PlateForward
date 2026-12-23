import { expect, test } from 'vitest'
import { readSupabaseConfig } from './supabase-config.ts'

const url = 'https://example.supabase.co'
const publishableKey = 'sb_publishable_example'

test('returns the settings when both are filled in', () => {
  expect(
    readSupabaseConfig({
      VITE_SUPABASE_URL: url,
      VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    }),
  ).toEqual({ url, publishableKey })
})

test('names the setting that is missing', () => {
  expect(() =>
    readSupabaseConfig({
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    }),
  ).toThrow('VITE_SUPABASE_URL is missing')

  expect(() => readSupabaseConfig({ VITE_SUPABASE_URL: url })).toThrow(
    'VITE_SUPABASE_PUBLISHABLE_KEY is missing',
  )
})

test.each(['sb_secret_example', 'old-style-service-role-key'])(
  'refuses %s without repeating it in the error',
  (key) => {
    const read = () =>
      readSupabaseConfig({
        VITE_SUPABASE_URL: url,
        VITE_SUPABASE_PUBLISHABLE_KEY: key,
      })

    expect(read).toThrow('must start with sb_publishable_')
    expect(read).not.toThrow(key)
  },
)
