const messages: Record<string, string> = {
  invalid_credentials: "That email or password isn't right.",
  email_not_confirmed:
    'Confirm your email first. Open the link we sent you, then log in.',
  weak_password: 'Choose a stronger password, with at least 8 characters.',
  same_password: "That's already your password. Choose a new one.",
  email_address_invalid: 'Check your email address.',
  // Supabase's built-in email only reaches the project's own team. See #23.
  email_address_not_authorized: "Sign-up isn't open yet.",
  signup_disabled: "Sign-up isn't open yet.",
  over_email_send_rate_limit:
    "We've sent too many emails. Try again in an hour.",
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
}

/** Turns an error from Supabase Auth into something a person can act on. */
export function messageFor(error: unknown) {
  const { code, name } = (error ?? {}) as { code?: string; name?: string }
  if (name === 'AuthRetryableFetchError') {
    return "We can't connect. Check your internet and try again."
  }
  return (code && messages[code]) || 'Something went wrong. Try again.'
}
