import { useEffect, type ReactNode } from 'react'

/** A page's main heading and browser tab title, followed by its content. */
export function Page({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  useEffect(() => {
    document.title = `${title} | PlateForward`
  }, [title])

  return (
    <>
      <h1>{title}</h1>
      {children}
    </>
  )
}
