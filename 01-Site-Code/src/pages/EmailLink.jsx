import { useEffect, useState } from 'react'
import { api } from '../services/authService'
import { AuthPage, FormMessage, submitClass } from '../components/AuthForm'

const WORDS = {
  confirm: { page: 'Confirm your email', title: 'One last step.', intro: 'Press the button and we’ll send you style ideas and offers from Fits Me Right now and then.', button: 'Confirm', done: 'You’re on the list. Every email has a link to unsubscribe.' },
  unsubscribe: { page: 'Unsubscribe', title: 'Unsubscribe?', intro: 'Press the button and we’ll stop sending you promotional emails. We’ll still email you about an order or your account.', button: 'Unsubscribe', done: 'Done. You won’t get any more promotional emails from us.' },
}

// Opened from an email: the code sits after the #, which browsers don't send to a server. A button does the work,
// because mail programs often open links by themselves to check them.
export default function EmailLink({ mode }) {
  const words = WORDS[mode]
  const [token] = useState(() => window.location.hash.slice(1))
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { document.title = `${words.page} | Fits Me Right` }, [words])
  const go = async () => {
    setBusy(true)
    setState(null)
    try {
      await api(`/api/mailing/${mode}`, { method: 'POST', body: { token } })
      setState({ done: true })
    } catch (failure) {
      setState({ error: failure.message })
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthPage eyebrow="Our emails" title={state?.done ? 'Thank you.' : words.title} intro={state?.done ? null : words.intro}>
      <FormMessage tone={state?.done ? 'ok' : 'error'}>{state?.done ? words.done : state?.error}</FormMessage>
      {!state?.done && <button type="button" onClick={go} disabled={busy} className={`${submitClass} mt-4`}>{busy ? 'One moment…' : words.button}</button>}
    </AuthPage>
  )
}
