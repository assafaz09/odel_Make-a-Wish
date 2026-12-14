import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { scheduleStops, type ScheduleStop } from '../content/schedule.ts'

const NOTE_LIMIT = 2000

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function ScheduleStopCard({ stop, fromEnd }: { stop: ScheduleStop; fromEnd: boolean }) {
  const itemRef = useRef<HTMLLIElement>(null)
  const [visible, setVisible] = useState(() => prefersReducedMotion())

  useEffect(() => {
    if (visible) {
      return
    }

    const item = itemRef.current
    if (!item) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.45, rootMargin: '0px 0px -32% 0px' },
    )
    observer.observe(item)
    return () => {
      observer.disconnect()
    }
  }, [visible])

  return (
    <li ref={itemRef} className={visible ? `schedule-stop is-in${fromEnd ? ' schedule-stop--end' : ''}` : `schedule-stop${fromEnd ? ' schedule-stop--end' : ''}`}>
      <div className="schedule-stop__node" aria-hidden="true">
        <span className="schedule-stop__clock">{stop.clock}</span>
      </div>
      <article className="schedule-stop__card">
        <p className="schedule-stop__range">{stop.range}</p>
        <h2>{stop.title}</h2>
        {stop.address ? (
          <p className="schedule-stop__address">
            <span>כתובת</span>
            {stop.address}
          </p>
        ) : null}
      </article>
    </li>
  )
}

function ScheduleNoteForm() {
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const note = text.trim()
    if (note.length === 0 || pending) {
      return
    }

    setPending(true)
    setError(null)
    setSent(false)

    try {
      const response = await fetch('/api/schedule/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: note }),
      })

      if (response.status === 413 || note.length > NOTE_LIMIT) {
        setError('ההודעה ארוכה מדי. אפשר עד 2000 תווים.')
        return
      }

      if (!response.ok) {
        setError('לא הצלחנו לשמור עכשיו. ההודעה נשארה כאן, אפשר לנסות שוב.')
        return
      }

      setText('')
      setSent(true)
    } catch {
      setError('לא הצלחנו לשמור עכשיו. ההודעה נשארה כאן, אפשר לנסות שוב.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="schedule-note" onSubmit={(event) => void onSubmit(event)}>
      <h2>הערות או שאלות</h2>
      <p>אם בא לך לשאול משהו, או להשאיר הערה על הלוז, אפשר לכתוב כאן.</p>
      <label className="schedule-note__label" htmlFor="schedule-note">
        ההודעה שלך
      </label>
      <textarea
        id="schedule-note"
        className="schedule-note__input"
        value={text}
        maxLength={NOTE_LIMIT}
        rows={5}
        onChange={(event) => {
          setText(event.target.value)
          setSent(false)
        }}
      />
      <button className="schedule-note__button" type="submit" disabled={pending || text.trim() === ''}>
        {pending ? 'שולחת...' : 'שליחה'}
      </button>
      {error ? <p className="schedule-note__error">{error}</p> : null}
      {sent ? <p className="schedule-note__done">קיבלנו. תודה אודל.</p> : null}
    </form>
  )
}

export function SchedulePage() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="schedule">
      <div className="schedule__wrap">
        <Link className="schedule__back" to="/">
          חזרה
        </Link>
        <p className="schedule__kicker">היום הגדול</p>
        <h1>הלוז שלך</h1>
        <ol className="schedule__track">
          {scheduleStops.map((stop, index) => (
            <ScheduleStopCard key={stop.id} stop={stop} fromEnd={index % 2 === 1} />
          ))}
        </ol>
        <ScheduleNoteForm />
      </div>
    </main>
  )
}
