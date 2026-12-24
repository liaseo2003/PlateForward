import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { messageFor } from '../auth/messages.ts'
import { useRequest } from '../auth/useRequest.ts'
import { Page } from '../layout/Page.tsx'
import { supabase } from '../lib/supabase.ts'

export function LogInPage() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const { busy, error, send } = useRequest()
  const [email, setEmail] = useState('')

  // Supabase adds this to the address when a link from an email doesn't work.
  const linkFailed = hash.includes('error_code=')
  const needsConfirming =
    (error as { code?: string } | null)?.code === 'email_not_confirmed'

  // When this works, useAccount notices and opens the person's first page.
  function logIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password'))
    void send(() => supabase.auth.signInWithPassword({ email, password }))
  }

  async function sendLinkAgain() {
    const result = await send(() =>
      supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${window.location.origin}/log-in` },
      }),
    )
    if (result && !result.error) {
      navigate('/check-email', { state: { email, reason: 'sign-up' } })
    }
  }

  return (
    <Page title="Log in">
      <form className="form" onSubmit={logIn}>
        {linkFailed && error === null && (
          <p role="alert" className="error">
            That link expired or was already used. Try logging in.
          </p>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error !== null && (
          <p role="alert" className="error">
            {messageFor(error)}
          </p>
        )}
        <div className="buttons">
          <button className="primary">{busy ? 'Working…' : 'Log in'}</button>
          {needsConfirming && (
            <button type="button" onClick={sendLinkAgain}>
              Send the link again
            </button>
          )}
        </div>
      </form>
      <p>
        <Link to="/reset-password">Forgot password?</Link>
      </p>
      <p>
        New here? <Link to="/sign-up">Sign up</Link>
      </p>
    </Page>
  )
}
