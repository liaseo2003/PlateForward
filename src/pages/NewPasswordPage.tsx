import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { messageFor } from '../auth/messages.ts'
import { useRequest } from '../auth/useRequest.ts'
import { firstPage, type Account } from '../layout/navigation.ts'
import { Page } from '../layout/Page.tsx'
import { supabase } from '../lib/supabase.ts'

/** Opened from the reset email. A working link also logs the person in. */
export function NewPasswordPage({ account }: { account: Account | null }) {
  const { busy, error, send } = useRequest()
  const [changed, setChanged] = useState(false)

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password'))
    const result = await send(() => supabase.auth.updateUser({ password }))
    if (result && !result.error) setChanged(true)
  }

  if (!account) {
    return (
      <Page title="Get a new link">
        <p>That link expired or was already used.</p>
        <p>
          <Link to="/reset-password">Send a new link</Link>
        </p>
      </Page>
    )
  }

  return (
    <Page title="Choose a new password">
      <div role="status">
        {changed && (
          <p>
            Your password is changed.{' '}
            <Link to={firstPage(account.role)}>Continue</Link>
          </p>
        )}
      </div>
      {!changed && (
        <form className="form" onSubmit={changePassword}>
          <div>
            <label htmlFor="password">New password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              aria-describedby="password-hint"
              required
              minLength={8}
            />
            <p id="password-hint" className="hint">
              At least 8 characters
            </p>
          </div>
          {error !== null && (
            <p role="alert" className="error">
              {messageFor(error)}
            </p>
          )}
          <button className="primary">
            {busy ? 'Saving…' : 'Save password'}
          </button>
        </form>
      )}
    </Page>
  )
}
