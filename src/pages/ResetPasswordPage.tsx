import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { messageFor } from '../auth/messages.ts'
import { useRequest } from '../auth/useRequest.ts'
import { Page } from '../layout/Page.tsx'
import { supabase } from '../lib/supabase.ts'

// Supabase sends these only when the email has an account, so showing them
// would reveal who has one. The next page says what to do if nothing arrives.
const revealing = ['email_address_not_authorized', 'over_email_send_rate_limit']

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { busy, error, send } = useRequest()

  async function sendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email'))

    const result = await send(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/new-password`,
      })
      return { error: revealing.includes(error?.code ?? '') ? null : error }
    })
    if (result && !result.error) {
      navigate('/check-email', { state: { email, reason: 'reset' } })
    }
  }

  return (
    <Page title="Reset password">
      <p>Enter your email and we'll send a link to choose a new password.</p>
      <form className="form" onSubmit={sendLink}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {error !== null && (
          <p role="alert" className="error">
            {messageFor(error)}
          </p>
        )}
        <button className="primary">{busy ? 'Sending…' : 'Send link'}</button>
      </form>
    </Page>
  )
}
