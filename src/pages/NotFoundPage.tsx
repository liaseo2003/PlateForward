import { Link } from 'react-router'
import { Page } from '../layout/Page.tsx'

export function NotFoundPage() {
  return (
    <Page title="Page not found">
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </Page>
  )
}
