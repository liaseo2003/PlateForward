import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { accountLinks, type Account } from './navigation.ts'

type Props = { account: Account; onLogOut: () => void }

/**
 * The account name, which opens a menu with Profile and Log out.
 * On phones it sits inside the main menu, with its links already showing.
 */
export function AccountMenu({ account, onLogOut }: Props) {
  const location = useLocation()
  const container = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  // Remembers where the menu was opened, so it closes when the page changes.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const isOpen = openedAt === location.key
  const label = `${account.name} (${account.role})`

  useEffect(() => {
    if (!isOpen) return
    function closeIfOutside(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpenedAt(null)
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
    }
  }, [isOpen])

  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key !== 'Escape' || !isOpen) return
    setOpenedAt(null)
    button.current?.focus()
  }

  return (
    <div className="account" ref={container} onKeyDown={closeOnEscape}>
      <p className="account-name">{label}</p>
      <button
        ref={button}
        type="button"
        className="account-button"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        onClick={() => setOpenedAt(isOpen ? null : location.key)}
      >
        {label}
      </button>
      <ul
        id="account-menu"
        className={isOpen ? 'account-menu is-open' : 'account-menu'}
      >
        {accountLinks[account.role].map(({ label, path }) => (
          <li key={path}>
            <NavLink to={path}>{label}</NavLink>
          </li>
        ))}
        <li>
          <button type="button" onClick={onLogOut}>
            Log out
          </button>
        </li>
      </ul>
    </div>
  )
}
