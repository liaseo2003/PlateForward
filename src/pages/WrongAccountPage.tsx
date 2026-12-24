import { Link } from 'react-router'
import { firstPage, type Account } from '../layout/navigation.ts'
import { Page } from '../layout/Page.tsx'

/** Shown when someone opens a page that belongs to another role. */
export function WrongAccountPage({ account }: { account: Account }) {
  return (
    <Page title="You can't open this page">
      <p>It isn't part of a {account.role} account.</p>
      <p>
        <Link to={firstPage(account.role)}>Go to your pages</Link>
      </p>
    </Page>
  )
}
