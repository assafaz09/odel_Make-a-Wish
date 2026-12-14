import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'

const WELCOME_DELAY_MS = 3000

let dismissedThisLoad = false

export function ScheduleWelcome() {
  const navigate = useNavigate()
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      sessionStorage.removeItem('odel.schedule.welcome')
    } catch {
      // Storage can be blocked. The popup still follows this page load.
    }

    if (dismissedThisLoad) {
      return
    }

    const timer = window.setTimeout(() => {
      setOpen(true)
    }, WELCOME_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!open) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    openButtonRef.current?.focus()

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        dismissedThisLoad = true
        setOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!open) {
    return null
  }

  function dismiss(): void {
    dismissedThisLoad = true
    setOpen(false)
  }

  return createPortal(
    <div className="welcome">
      <button className="welcome__backdrop" type="button" aria-label="סגירה" onClick={dismiss} />
      <section className="welcome__card" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <p className="welcome__kicker">חזרת</p>
        <h2 id="welcome-title">היי אודל שמחים שחזרת, הכנו לך את הלוז ליום הגדול מוזמנת להציץ בו בכפתור הבא</h2>
        <div className="welcome__actions">
          <button
            ref={openButtonRef}
            className="welcome__go"
            type="button"
            onClick={() => {
              dismissedThisLoad = true
              navigate('/schedule')
            }}
          >
            ללוז שלי
          </button>
          <button className="welcome__later" type="button" onClick={dismiss}>
            אחר כך
          </button>
        </div>
      </section>
    </div>,
    document.body,
  )
}
