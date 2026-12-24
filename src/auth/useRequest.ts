import { useState } from 'react'

/** Sends one request at a time, and keeps the error if it fails. */
export function useRequest() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function send<T extends { error: unknown }>(request: () => Promise<T>) {
    if (busy) return null
    setBusy(true)
    setError(null)
    try {
      const result = await request()
      setError(result.error)
      return result
    } catch (thrown) {
      setError(thrown)
      return null
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, send }
}
