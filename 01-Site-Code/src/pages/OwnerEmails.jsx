import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import OwnerPage from '../components/OwnerPage'
import { FormMessage } from '../components/AuthForm'
import { dayOf } from '../components/orders/parts'
import { field, primaryButton, smallLabel, textButton } from '../components/lookbook/shared'

const people = (count) => `${count} ${count === 1 ? 'person' : 'people'}`
const WORDS = { draft: 'Draft', preparing: 'Getting ready', sending: 'Sending', sent: 'Sent', stopped: 'Stopped' }
const empty = { id: null, subject: '', body: '' }

// Write and send promotional emails to people who asked for them.
export default function OwnerEmails() {
  const { user, authApi } = useAuth()
  const [data, setData] = useState(null)
  const [draft, setDraft] = useState(empty)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const owner = Boolean(user?.owner)
  const load = useCallback(() => authApi('/api/owner/emails').then(setData).catch((failure) => setMessage({ text: failure.message })), [authApi])
  useEffect(() => { if (owner) load() }, [owner, load])
  const sending = data?.campaigns.some((campaign) => campaign.status === 'sending')
  useEffect(() => {
    if (!sending) return undefined
    const timer = window.setInterval(load, 10000)
    return () => window.clearInterval(timer)
  }, [sending, load])

  const run = async (work, done) => {
    setBusy(true)
    setMessage(null)
    try {
      await work()
      if (done) setMessage({ tone: 'ok', text: done })
    } catch (failure) {
      setMessage({ text: failure.message })
    } finally {
      await load()
      setBusy(false)
    }
  }
  const save = async () => {
    const body = { subject: draft.subject, body: draft.body }
    const { campaign } = await authApi(draft.id ? `/api/owner/emails/${draft.id}` : '/api/owner/emails', { method: draft.id ? 'PUT' : 'POST', body })
    setDraft({ id: campaign.id, subject: campaign.subject, body: campaign.body })
    return campaign.id
  }
  const filled = draft.subject.trim() && draft.body.trim()
  const test = () => run(async () => { await authApi(`/api/owner/emails/${await save()}/test`, { method: 'POST' }) }, 'Test sent to your own email. Read it before sending to everyone.')
  const send = () => {
    if (!window.confirm(`Send “${draft.subject}” to ${people(data.active)}? You can’t take back an email once it’s sent.`)) return
    run(async () => { await authApi(`/api/owner/emails/${await save()}/send`, { method: 'POST', body: { expected: data.active } }); setDraft(empty) }, 'Sending has started. You can close this page.')
  }

  return (
    <OwnerPage title="Emails" intro="Only people who signed up and confirmed get these. An unsubscribe link and your postal address are added to the bottom of every one.">
      <div className="mt-6 grid gap-3">
        <FormMessage tone={message?.tone}>{message?.text}</FormMessage>
        {data && !data.ready && <FormMessage>Before anything can be sent, the business’s postal address has to be set on the server (MAIL_POSTAL_ADDRESS). US law requires it in every promotional email. A PO box is fine.</FormMessage>}
        {data?.ready && !data.open && <FormMessage tone="ok">Promotional emails are switched off.</FormMessage>}
      </div>
      {data && (
        <>
          <p className="mt-6 text-center text-[15px]">{people(data.active)} on the list</p>
          <form onSubmit={(event) => { event.preventDefault(); run(save, 'Draft saved.') }} className="mt-6 grid gap-4 border border-neutral-300 bg-white p-5 sm:p-6">
            <label><span className={smallLabel}>Subject (say honestly what’s inside)</span><input required maxLength={120} value={draft.subject} onChange={(event) => setDraft((current) => ({ ...current, subject: event.target.value }))} className={field} /></label>
            <label><span className={smallLabel}>Email</span><textarea required rows={12} maxLength={10000} value={draft.body} onChange={(event) => setDraft((current) => ({ ...current, body: event.target.value }))} className={`${field} py-2.5`} /></label>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <button type="button" onClick={send} disabled={busy || !filled || !data.open || !data.active} className={primaryButton}>Send to {people(data.active)}</button>
              <button type="button" onClick={test} disabled={busy || !filled || !data.ready} className={textButton}>Send me a test</button>
              <button type="submit" disabled={busy || !filled} className={textButton}>Save draft</button>
              {draft.id && <button type="button" onClick={() => setDraft(empty)} className={textButton}>New email</button>}
            </div>
          </form>
          <ul className="mt-8 border-t border-neutral-300">
            {data.campaigns.map((campaign) => (
              <li key={campaign.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-neutral-200 py-3 text-[13px]">
                <span className="min-w-0"><span className="block font-medium">{campaign.subject}</span><span className="text-neutral-500">{WORDS[campaign.status]} · {dayOf(campaign.sentAt || campaign.createdAt)}{campaign.status !== 'draft' ? ` · ${campaign.sent} sent${campaign.waiting ? `, ${campaign.waiting} waiting` : ''}${campaign.failed ? `, ${campaign.failed} failed` : ''}` : ''}</span></span>
                <span className="flex gap-x-5">
                  {campaign.status === 'draft' && <><button type="button" className={textButton} onClick={() => setDraft({ id: campaign.id, subject: campaign.subject, body: campaign.body })}>Edit</button><button type="button" className={textButton} disabled={busy} onClick={() => { if (window.confirm('Delete this draft?')) run(async () => { await authApi(`/api/owner/emails/${campaign.id}`, { method: 'DELETE' }); if (draft.id === campaign.id) setDraft(empty) }) }}>Delete</button></>}
                  {['preparing', 'sending'].includes(campaign.status) && <button type="button" className={textButton} disabled={busy} onClick={() => run(() => authApi(`/api/owner/emails/${campaign.id}/stop`, { method: 'POST' }), 'Stopped. Nobody else will get it.')}>Stop</button>}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] leading-5 text-neutral-500">Up to {data.dailyLimit} promotional emails go out in 24 hours; the rest wait and carry on by themselves.</p>
        </>
      )}
    </OwnerPage>
  )
}
