import { useState } from 'react'
import App from '../App.tsx'
import { RealApp } from '../auth/RealApp.tsx'
import type { Account } from '../layout/navigation.ts'

// Made-up accounts for looking at each role without logging in.
// main.tsx loads this file only on your own computer, never on the live site.
const previews: Record<string, Account> = {
  Donor: { name: 'Corner Cafe', role: 'donor' },
  Recipient: { name: 'Eastside Pantry', role: 'recipient' },
  Driver: { name: 'Maya', role: 'driver' },
  Admin: { name: 'Alex', role: 'admin' },
}

const realLogin = 'Real login'
const storageKey = 'preview-account'

export function PreviewApp() {
  const [choice, setChoice] = useState(() => {
    const saved = sessionStorage.getItem(storageKey)
    return saved && saved in previews ? saved : realLogin
  })

  function choose(next: string) {
    sessionStorage.setItem(storageKey, next)
    setChoice(next)
  }

  return (
    <>
      {choice === realLogin ? (
        <RealApp />
      ) : (
        <App account={previews[choice]} onLogOut={() => choose(realLogin)} />
      )}
      <label className="preview-picker">
        Preview as{' '}
        <select value={choice} onChange={(e) => choose(e.target.value)}>
          {[realLogin, ...Object.keys(previews)].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
    </>
  )
}
