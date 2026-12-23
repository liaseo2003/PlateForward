import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header.tsx'
import type { Account } from './navigation.ts'

type Props = { account: Account | null; onLogOut: () => void }

/** The structure every page shares. */
export function Layout({ account, onLogOut }: Props) {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const lastPathname = useRef(pathname)

  // Moving between pages doesn't reload the site, so move keyboard and screen
  // reader users to the new page's content ourselves.
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    main.current?.focus()
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header account={account} onLogOut={onLogOut} />
      <main id="content" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}
