import { Link, Navigate, useLocation } from 'react-router'
import { Page } from '../layout/Page.tsx'

/** Shown after signing up or asking for a password reset. */
export function CheckEmailPage() {
  const state = useLocation().state as {
    email: string
    reason: 'sign-up' | 'reset'
  } | null
  if (!state) return <Navigate to="/log-in" replace />

  return (
    <Page title="Check your email">
      {state.reason === 'sign-up' ? (
        <>
          <p>
            Open the link we sent to <strong>{state.email}</strong> to finish
            signing up.
          </p>
          <p>
            Already have an account with this email?{' '}
            <Link to="/log-in">Log in</Link>
          </p>
        </>
      ) : (
        <p>
          If <strong>{state.email}</strong> has an account, we sent it a link to
          choose a new password.
        </p>
      )}
      <p className="hint">
        Nothing after a few minutes? Check your spam folder. We can only send a
        few emails an hour right now, so you may need to try again later.
      </p>
    </Page>
  )
}
