'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/common'

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setMessage('Kopirano')
    } catch {
      setMessage('Kopiranje nije uspelo. Označi adresu i kopiraj je ručno.')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 3200)
  }

  return <>
    <button className="round" type="button" onClick={copy} aria-label="Kopiraj imejl adresu" title="Kopiraj imejl adresu">
      {message === 'Kopirano' ? <Icon name="check"/> :
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="8" y="8" width="13" height="13" rx="2"/>
          <path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/>
        </svg>}
    </button>
    <span className="contact-feedback" role="status">{message}</span>
  </>
}
