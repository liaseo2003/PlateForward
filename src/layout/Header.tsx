import { useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { linksForRoles, type Account } from './navigation.ts'

export function Header({ account }: { account: Account | null }) {
  const location = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)
  // Remembers where the menu was opened, so it closes when the page changes.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const isOpen = openedAt === location.key

  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key !== 'Escape' || !isOpen) return
    setOpenedAt(null)
    menuButton.current?.focus()
  }

  return (
    <header className="header" onKeyDown={closeOnEscape}>
      <div className="header-inner">
        <Link className="header-name" to="/">
          PlateForward
        </Link>
        {account && (
          <>
            {/* Shown on phones only. Larger screens always show the links. */}
            <button
              ref={menuButton}
              type="button"
              className="menu-button"
              aria-expanded={isOpen}
              aria-controls="header-menu"
              onClick={() => setOpenedAt(isOpen ? null : location.key)}
            >
              Menu
            </button>
            <div
              id="header-menu"
              className={isOpen ? 'header-menu is-open' : 'header-menu'}
            >
              <nav aria-label="Main">
                <ul>
                  {linksForRoles(account.roles).map(({ label, path }) => (
                    <li key={path}>
                      <NavLink to={path}>{label}</NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="header-account">
                {account.name} ({account.roles.join(', ')})
              </p>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
