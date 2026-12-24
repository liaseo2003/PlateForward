import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './layout/Layout.tsx'
import {
  allLinks,
  canOpen,
  firstPage,
  type Account,
} from './layout/navigation.ts'
import { BeingBuiltPage } from './pages/BeingBuiltPage.tsx'
import { CheckEmailPage } from './pages/CheckEmailPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LogInPage } from './pages/LogInPage.tsx'
import { NewPasswordPage } from './pages/NewPasswordPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ResetPasswordPage } from './pages/ResetPasswordPage.tsx'
import { SignUpPage } from './pages/SignUpPage.tsx'
import { WrongAccountPage } from './pages/WrongAccountPage.tsx'

/** `account` is null when nobody is logged in. */
type Props = { account: Account | null; onLogOut: () => void }

function App({ account, onLogOut }: Props) {
  // Pages for logging in. Someone already logged in goes to their first page.
  function loggedOut(page: ReactNode) {
    if (!account) return page
    return <Navigate to={firstPage(account.role)} replace />
  }

  // This only helps people get around. The database protects the information.
  function forRole(path: string, page: ReactNode) {
    if (!account) return <Navigate to="/log-in" replace />
    if (!canOpen(account.role, path)) {
      return <WrongAccountPage account={account} />
    }
    return page
  }

  return (
    <Routes>
      <Route element={<Layout account={account} onLogOut={onLogOut} />}>
        <Route index element={<HomePage />} />
        <Route path="/sign-up" element={loggedOut(<SignUpPage />)} />
        <Route path="/log-in" element={loggedOut(<LogInPage />)} />
        <Route path="/check-email" element={loggedOut(<CheckEmailPage />)} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/new-password"
          element={<NewPasswordPage account={account} />}
        />
        {allLinks.map(({ label, path }) => (
          <Route
            key={path}
            path={path}
            element={forRole(path, <BeingBuiltPage title={label} />)}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
