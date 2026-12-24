import { useEffect, useState } from 'react'
import type { Account } from '../layout/navigation.ts'
import { supabase } from '../lib/supabase.ts'

type State =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; account: Account | null }

/** Who is logged in on this device, kept up to date as they log in and out. */
export function useAccount() {
  // undefined until Supabase has checked for a saved login.
  const [userId, setUserId] = useState<string | null>()
  const [loaded, setLoaded] = useState<{
    userId: string
    account: Account | null
  } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let ignore = false
    supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (ignore) return
        const account = data && { name: data.full_name, role: data.role }
        setLoaded({ userId, account })
      })
    return () => {
      ignore = true
    }
  }, [userId, attempt])

  function retry() {
    setLoaded(null)
    setAttempt((n) => n + 1)
  }

  return { state: currentState(), retry }

  function currentState(): State {
    if (userId === undefined) return { status: 'loading' }
    if (userId === null) return { status: 'ready', account: null }
    if (loaded?.userId !== userId) return { status: 'loading' }
    if (!loaded.account) return { status: 'failed' }
    return { status: 'ready', account: loaded.account }
  }
}
