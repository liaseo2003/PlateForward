import { useState } from 'react'
import App from '../App.tsx'
import type { Account } from '../layout/navigation.ts'

// Made-up accounts for looking at each role before log in exists (#5).
// main.tsx loads this file only on your own computer, never on the live site.
const previews: Record<string, Account | null> = {
  'Logged out': null,
  Donor: { name: 'Corner Cafe', role: 'donor' },
  Recipient: { name: 'Eastside Pantry', role: 'recipient' },
  Driver: { name: 'Maya', role: 'driver' },
  Admin: { name: 'Alex', role: 'admin' },
}

const storageKey = 'preview-account'

export function PreviewApp() {
  const [choice, setChoice] = useState(() => {
    const saved = sessionStorage.getItem(storageKey)
    return saved && saved in previews ? saved : 'Logged out'
  })

  function choose(next: string) {
    sessionStorage.setItem(storageKey, next)
    setChoice(next)
  }

  return (
    <>
      <App account={previews[choice]} onLogOut={() => choose('Logged out')} />
      <label className="preview-picker">
        Preview as{' '}
        <select value={choice} onChange={(e) => choose(e.target.value)}>
          {Object.keys(previews).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
    </>
  )
}
