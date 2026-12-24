import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import { RealApp } from './RealApp.tsx'

// A stand-in for Supabase, so no test touches the real project.
const fake = vi.hoisted(() => ({
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    resend: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
  },
  loadProfile: vi.fn(),
  tellApp: (_userId: string | null) => {},
  savedLogin: null as string | null,
}))

vi.mock('../lib/supabase.ts', () => ({
  supabase: {
    auth: {
      ...fake.auth,
      onAuthStateChange(
        callback: (event: string, session: object | null) => void,
      ) {
        fake.tellApp = (userId) =>
          callback('EVENT', userId ? { user: { id: userId } } : null)
        fake.tellApp(fake.savedLogin)
        return { data: { subscription: { unsubscribe() {} } } }
      },
    },
    from: () => ({
      select: () => ({
        eq: (_column: string, userId: string) => ({
          maybeSingle: () => fake.loadProfile(userId),
        }),
      }),
    }),
  },
}))

const sam = { full_name: 'Sam Example', role: 'donor' }
const robin = { full_name: 'Robin Example', role: 'recipient' }

beforeEach(() => {
  vi.resetAllMocks()
  fake.savedLogin = null
  fake.loadProfile.mockResolvedValue({ data: sam, error: null })
  fake.auth.signOut.mockImplementation(async () => {
    act(() => fake.tellApp(null))
    return { error: null }
  })
})

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <RealApp />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

function heading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function failsWith(code: string) {
  return { data: { session: null }, error: { code } }
}

const noConnection = {
  data: { session: null },
  error: { name: 'AuthRetryableFetchError' },
}

async function fillLogIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), 'sam@example.com')
  await user.type(screen.getByLabelText('Password'), 'made-up-password')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

async function fillSignUp(
  user: ReturnType<typeof userEvent.setup>,
  choice = 'I have food to give',
) {
  await user.click(screen.getByRole('radio', { name: choice }))
  await user.type(screen.getByLabelText('Your name'), 'Sam Example')
  await user.type(screen.getByLabelText('Email'), 'sam@example.com')
  await user.type(screen.getByLabelText('Password'), 'made-up-password')
  await user.click(screen.getByRole('button', { name: 'Sign up' }))
}

test.each([
  ['I have food to give', 'donor'],
  ['We need food', 'recipient'],
])('signing up with "%s" asks for a %s account', async (choice, role) => {
  fake.auth.signUp.mockResolvedValue({ data: { session: null }, error: null })
  const user = open('/sign-up')

  await fillSignUp(user, choice)

  expect(await heading('Check your email')).toBeInTheDocument()
  expect(screen.getByText('sam@example.com')).toBeInTheDocument()
  expect(fake.auth.signUp).toHaveBeenCalledExactlyOnceWith({
    email: 'sam@example.com',
    password: 'made-up-password',
    options: {
      data: { full_name: 'Sam Example', role },
      emailRedirectTo: `${window.location.origin}/log-in`,
    },
  })
})

test('sign-up needs a choice of donor or recipient', async () => {
  const user = open('/sign-up')

  await user.type(screen.getByLabelText('Your name'), 'Sam Example')
  await user.type(screen.getByLabelText('Email'), 'sam@example.com')
  await user.type(screen.getByLabelText('Password'), 'made-up-password')
  await user.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(fake.auth.signUp).not.toHaveBeenCalled()
  expect(
    screen.getByRole('radio', { name: 'I have food to give' }),
  ).toBeInvalid()
})

test('sign-up refuses a blank name', async () => {
  const user = open('/sign-up')

  await user.click(screen.getByRole('radio', { name: 'We need food' }))
  await user.type(screen.getByLabelText('Your name'), '   ')
  await user.type(screen.getByLabelText('Email'), 'sam@example.com')
  await user.type(screen.getByLabelText('Password'), 'made-up-password')
  await user.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(fake.auth.signUp).not.toHaveBeenCalled()
  expect(screen.getByLabelText('Your name')).toBeInvalid()
})

test.each([
  ['weak_password', /stronger password/],
  ['email_address_not_authorized', "Sign-up isn't open yet."],
  ['over_email_send_rate_limit', /Try again in an hour/],
  ['something_new', 'Something went wrong. Try again.'],
])('sign-up explains %s and keeps what was typed', async (code, message) => {
  fake.auth.signUp.mockResolvedValue(failsWith(code))
  const user = open('/sign-up')

  await fillSignUp(user)

  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  expect(screen.getByLabelText('Email')).toHaveValue('sam@example.com')
})

test.each([
  [sam, 'Post food', 'Sam Example (donor)'],
  [robin, 'Offers', 'Robin Example (recipient)'],
])('logging in opens the right page: %o', async (profile, page, account) => {
  fake.loadProfile.mockResolvedValue({ data: profile, error: null })
  fake.auth.signInWithPassword.mockImplementation(async () => {
    act(() => fake.tellApp('user-1'))
    return { data: {}, error: null }
  })
  const user = open('/log-in')

  await fillLogIn(user)

  expect(await heading(page)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: account })).toBeInTheDocument()
  expect(fake.auth.signInWithPassword).toHaveBeenCalledExactlyOnceWith({
    email: 'sam@example.com',
    password: 'made-up-password',
  })
})

test.each([
  ['a wrong password', failsWith('invalid_credentials'), /isn't right/],
  ['too many tries', failsWith('over_request_rate_limit'), /Wait a few/],
  ['no connection', noConnection, /can't connect/],
])('logging in explains %s', async (_name, result, message) => {
  fake.auth.signInWithPassword.mockResolvedValue(result)
  const user = open('/log-in')

  await fillLogIn(user)

  expect(await screen.findByRole('alert')).toHaveTextContent(message)
})

test('an unconfirmed email can get a new link', async () => {
  fake.auth.signInWithPassword.mockResolvedValue(
    failsWith('email_not_confirmed'),
  )
  fake.auth.resend.mockResolvedValue({ data: {}, error: null })
  const user = open('/log-in')

  await fillLogIn(user)
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Confirm your email first',
  )
  await user.click(screen.getByRole('button', { name: 'Send the link again' }))

  expect(await heading('Check your email')).toBeInTheDocument()
  expect(fake.auth.resend).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'signup', email: 'sam@example.com' }),
  )
})

test('an email link that no longer works says so', async () => {
  open('/log-in#error=access_denied&error_code=otp_expired')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'That link expired or was already used.',
  )
})

test('a saved login skips the log in page, and logging out returns to it', async () => {
  fake.savedLogin = 'user-1'
  const user = open('/log-in')

  expect(await heading('Post food')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Sam Example (donor)' }))
  await user.click(screen.getByRole('button', { name: 'Log out' }))

  expect(await heading('Log in')).toBeInTheDocument()
  expect(screen.queryByText('Sam Example (donor)')).not.toBeInTheDocument()
  expect(fake.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
})

test('if the account does not load, the person can try again', async () => {
  fake.savedLogin = 'user-1'
  fake.loadProfile.mockResolvedValueOnce({ data: null, error: {} })
  const user = open('/post-food')

  expect(await heading("We couldn't load your account")).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await heading('Post food')).toBeInTheDocument()
})

test.each([
  ['an email with or without an account', null],
  ['an email that Supabase would not send to', 'email_address_not_authorized'],
  ['too many emails', 'over_email_send_rate_limit'],
])('a password reset says the same thing for %s', async (_name, code) => {
  fake.auth.resetPasswordForEmail.mockResolvedValue({
    data: {},
    error: code && { code },
  })
  const user = open('/reset-password')

  await user.type(screen.getByLabelText('Email'), 'sam@example.com')
  await user.click(screen.getByRole('button', { name: 'Send link' }))

  expect(await heading('Check your email')).toBeInTheDocument()
  expect(screen.getByRole('main')).toHaveTextContent(
    'If sam@example.com has an account',
  )
  expect(fake.auth.resetPasswordForEmail).toHaveBeenCalledWith(
    'sam@example.com',
    { redirectTo: `${window.location.origin}/new-password` },
  )
})

test('the reset link lets a person choose a new password', async () => {
  fake.savedLogin = 'user-1'
  fake.auth.updateUser
    .mockResolvedValueOnce(failsWith('same_password'))
    .mockResolvedValueOnce({ data: {}, error: null })
  const user = open('/new-password')

  await user.type(await screen.findByLabelText('New password'), 'new-password')
  await user.click(screen.getByRole('button', { name: 'Save password' }))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    "That's already your password",
  )

  await user.click(screen.getByRole('button', { name: 'Save password' }))
  expect(await screen.findByText(/Your password is changed/)).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Continue' }))
  expect(await heading('Post food')).toBeInTheDocument()
})

test('an expired reset link offers a new one', async () => {
  const user = open('/new-password#error_code=otp_expired')

  expect(await heading('Get a new link')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Send a new link' }))
  expect(await heading('Reset password')).toBeInTheDocument()
})
