import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App.tsx'
import type { Account, Role } from './layout/navigation.ts'

function open(path: string, account: Account | null = null) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App account={account} />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const donor: Account = { name: 'Corner Cafe', roles: ['donor'] }

function navigationLabels() {
  return screen
    .getAllByRole('listitem')
    .map((item) => item.textContent)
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

test('logged out, there are no page links, menu, or account', () => {
  open('/')

  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument()
})

test.each<[Role[], string[]]>([
  [['donor'], ['Post food', 'Donations', 'Profile']],
  [['recipient'], ['Offers', 'Deliveries', 'Volunteers', 'Profile']],
  [['driver'], ['Find trips', 'Current trip', 'Past trips', 'Profile']],
  [['admin'], ['Approvals', 'Problems', 'Metrics']],
  [
    ['recipient', 'driver'],
    [
      'Offers',
      'Deliveries',
      'Volunteers',
      'Find trips',
      'Current trip',
      'Past trips',
      'Profile',
    ],
  ],
])('%s sees their own links', (roles, labels) => {
  open('/', { name: 'Example', roles })

  expect(navigationLabels()).toEqual(labels)
  expect(screen.getByText(`Example (${roles.join(', ')})`)).toBeInTheDocument()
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

test('Tab reaches the skip link, name, menu, and page links in order', async () => {
  const user = open('/', donor)
  const reached: (string | null)[] = []

  for (let i = 0; i < 6; i++) {
    await user.tab()
    reached.push(document.activeElement!.textContent)
  }

  expect(reached).toEqual([
    'Skip to content',
    'PlateForward',
    'Menu',
    'Post food',
    'Donations',
    'Profile',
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
