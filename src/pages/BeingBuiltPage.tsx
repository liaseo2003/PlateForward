import { Page } from '../layout/Page.tsx'

/** Stands in for a page until its own issue builds it. */
export function BeingBuiltPage({ title }: { title: string }) {
  return (
    <Page title={title}>
      <p>This page is being built.</p>
    </Page>
  )
}
