import { Route, Routes } from 'react-router'
import { Layout } from './layout/Layout.tsx'
import { allLinks, type Account } from './layout/navigation.ts'
import { BeingBuiltPage } from './pages/BeingBuiltPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

/** `account` is null when nobody is logged in. */
type Props = { account: Account | null; onLogOut: () => void }

function App({ account, onLogOut }: Props) {
  return (
    <Routes>
      <Route element={<Layout account={account} onLogOut={onLogOut} />}>
        <Route index element={<HomePage />} />
        {allLinks.map(({ label, path }) => (
          <Route
            key={path}
            path={path}
            element={<BeingBuiltPage title={label} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
