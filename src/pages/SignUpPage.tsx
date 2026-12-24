import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { messageFor } from '../auth/messages.ts'
import { useRequest } from '../auth/useRequest.ts'
import { Page } from '../layout/Page.tsx'
import { supabase } from '../lib/supabase.ts'

export function SignUpPage() {
  const navigate = useNavigate()
  const { busy, error, send } = useRequest()

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email'))

    const result = await send(() =>
      supabase.auth.signUp({
        email,
        password: String(fields.get('password')),
        options: {
          // The database checks these again and refuses any other role.
          data: { full_name: fields.get('name'), role: fields.get('role') },
          emailRedirectTo: `${window.location.origin}/log-in`,
        },
      }),
    )
    if (result && !result.error && !result.data.session) {
      navigate('/check-email', { state: { email, reason: 'sign-up' } })
    }
  }

  return (
    <Page title="Sign up">
      <form className="form" onSubmit={signUp}>
        <fieldset>
          <legend>What do you want to do?</legend>
          <label className="choice">
            <input type="radio" name="role" value="donor" required />I have food
            to give
          </label>
          <label className="choice">
            <input type="radio" name="role" value="recipient" required />
            We need food
          </label>
        </fieldset>
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            pattern=".*\S.*"
            title="Enter your name"
          />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <div>
          <label htmlFor="password">Password</label>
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
        <button className="primary">{busy ? 'Signing up…' : 'Sign up'}</button>
      </form>
      <p>
        Already have an account? <Link to="/log-in">Log in</Link>
      </p>
    </Page>
  )
}
