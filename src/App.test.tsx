import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from './App.tsx'
import type { Account, Role } from './layout/navigation.ts'

// These tests pass the account in, so nothing here should reach Supabase.
vi.mock('./lib/supabase.ts', () => ({ supabase: {} }))

const logOut = vi.fn()

function open(path: string, account: Account | null = null) {
  logOut.mockClear()
  render(
    <MemoryRouter initialEntries={[path]}>
      <App account={account} onLogOut={logOut} />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const donor: Account = { name: 'Corner Cafe', role: 'donor' }

function navigationLabels() {
  const navigation = screen.getByRole('navigation', { name: 'Main' })
  return within(navigation)
    .getAllByRole('link')
    .map((link) => link.textContent)
}

function accountButton() {
  return screen.getByRole('button', { name: 'Corner Cafe (donor)' })
}

test('home page says what PlateForward does', () => {
  open('/')

  expect(
    screen.getByRole('heading', { level: 1, name: /surplus food/i }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'PlateForward' })).toHaveAttribute(
    'href',
    '/',
  )
})

test('logged out, the header only offers Log in and Sign up', () => {
  open('/')

  const navigation = screen.getByRole('navigation', { name: 'Account' })
  const links = within(navigation).getAllByRole('link')
  expect(links.map((link) => link.textContent)).toEqual(['Log in', 'Sign up'])
  expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test.each(['/offers', '/post-food', '/find-trips', '/approvals', '/profile'])(
  'logged out, %s asks the person to log in',
  (path) => {
    open(path)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Log in' }),
    ).toBeInTheDocument()
  },
)

test.each<[Role, string, string]>([
  ['donor', '/offers', '/post-food'],
  ['recipient', '/find-trips', '/offers'],
  ['driver', '/post-food', '/find-trips'],
  ['donor', '/approvals', '/post-food'],
  ['admin', '/profile', '/approvals'],
])("%s can't open %s", (role, path, firstPath) => {
  open(path, { name: 'Example', role })

  expect(
    screen.getByRole('heading', { level: 1, name: "You can't open this page" }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Go to your pages' })).toHaveAttribute(
    'href',
    firstPath,
  )
})

test.each<[Role, string[]]>([
  ['donor', ['Post food', 'Donations']],
  ['recipient', ['Offers', 'Deliveries', 'Volunteers']],
  ['driver', ['Find trips', 'Current trip', 'Past trips']],
  ['admin', ['Approvals', 'Problems', 'Metrics']],
])('%s sees their own links and account', (role, labels) => {
  open('/', { name: 'Example', role })

  expect(navigationLabels()).toEqual(labels)
  expect(
    screen.getByRole('button', { name: `Example (${role})` }),
  ).toBeInTheDocument()
})

test('the account menu opens Profile, then closes', async () => {
  const user = open('/', donor)

  await user.click(accountButton())
  expect(accountButton()).toHaveAttribute('aria-expanded', 'true')

  await user.click(screen.getByRole('link', { name: 'Profile' }))
  expect(
    screen.getByRole('heading', { level: 1, name: 'Profile' }),
  ).toBeInTheDocument()
  expect(accountButton()).toHaveAttribute('aria-expanded', 'false')
})

test('the account menu can log out', async () => {
  const user = open('/', donor)

  await user.click(accountButton())
  await user.click(screen.getByRole('button', { name: 'Log out' }))

  expect(logOut).toHaveBeenCalledOnce()
})

test('the account menu closes with Escape, a click elsewhere, or tabbing away', async () => {
  const user = open('/', donor)

  accountButton().focus()
  await user.keyboard('{Enter}')
  await user.tab()
  await user.keyboard('{Escape}')
  expect(accountButton()).toHaveAttribute('aria-expanded', 'false')
  expect(accountButton()).toHaveFocus()

  await user.click(accountButton())
  await user.click(screen.getByRole('main'))
  expect(accountButton()).toHaveAttribute('aria-expanded', 'false')

  await user.click(accountButton())
  await user.tab({ shift: true })
  expect(accountButton()).toHaveAttribute('aria-expanded', 'false')
})

test('choosing a link opens that page, marks the link, and moves focus to it', async () => {
  const user = open('/', donor)

  await user.click(screen.getByRole('link', { name: 'Donations' }))

  expect(
    screen.getByRole('heading', { level: 1, name: 'Donations' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(
    'Donations',
  )
  expect(screen.getByRole('main')).toHaveFocus()
  expect(document.title).toBe('Donations | PlateForward')
})

test('an unknown address says so and links home', async () => {
  const user = open('/no-such-page')

  expect(
    screen.getByRole('heading', { level: 1, name: 'Page not found' }),
  ).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Go to the home page' }))

  expect(
    screen.getByRole('heading', { level: 1, name: /surplus food/i }),
  ).toBeInTheDocument()
})

test('Tab reaches the skip link, name, menu, page links, and account in order', async () => {
  const user = open('/', donor)
  const reached: (string | null)[] = []

  for (let i = 0; i < 8; i++) {
    await user.tab()
    reached.push(document.activeElement!.textContent)
  }

  expect(reached).toEqual([
    'Skip to content',
    'PlateForward',
    'Menu',
    'Post food',
    'Donations',
    'Corner Cafe (donor)',
    'Profile',
    'Log out',
  ])
})

test('the menu opens with Enter, and closes with Escape', async () => {
  const user = open('/', donor)
  const menu = screen.getByRole('button', { name: 'Menu' })
  menu.focus()

  await user.keyboard('{Enter}')
  expect(menu).toHaveAttribute('aria-expanded', 'true')

  await user.tab()
  await user.keyboard('{Escape}')
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  expect(menu).toHaveFocus()
})

test('the menu closes after choosing a page with the keyboard', async () => {
  const user = open('/', donor)
  const menu = screen.getByRole('button', { name: 'Menu' })
  menu.focus()

  await user.keyboard('{Enter}')
  await user.tab()
  await user.keyboard('{Enter}')

  expect(
    screen.getByRole('heading', { level: 1, name: 'Post food' }),
  ).toBeInTheDocument()
  expect(menu).toHaveAttribute('aria-expanded', 'false')
})
