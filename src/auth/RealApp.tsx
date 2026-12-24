import App from '../App.tsx'
import { supabase } from '../lib/supabase.ts'
import { useAccount } from './useAccount.ts'

// Only this device. A tablet at the counter stays logged in.
function logOut() {
  void supabase.auth.signOut({ scope: 'local' })
}

/** The site for whoever is really logged in. */
export function RealApp() {
  const { state, retry } = useAccount()

  if (state.status === 'loading') {
    return (
      <main>
        <p role="status">Loading…</p>
      </main>
    )
  }

  if (state.status === 'failed') {
    return (
      <main>
        <h1>We couldn't load your account</h1>
        <p>Check your internet and try again.</p>
        <p className="buttons">
          <button type="button" className="primary" onClick={retry}>
            Try again
          </button>
          <button type="button" onClick={logOut}>
            Log out
          </button>
        </p>
      </main>
    )
  }

  return <App account={state.account} onLogOut={logOut} />
}
