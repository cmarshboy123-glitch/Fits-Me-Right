import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { field, occasions, primaryButton, smallLabel, textButton } from '../components/lookbook/shared'
import { GURU_BUDGETS, MAX_MESSAGE, MAX_MESSAGES, STYLES } from '../data/fashionGuru'
import { GURU_OPEN } from '../data/services'
import { BODY_TYPES } from '../data/stylists'
import { api } from '../services/authService'
import { getRealProducts } from '../services/catalogService'
import { guruPicks } from '../utils/guruPicks'
import { SIZE_OPTIONS } from '../utils/sizes'

const EMPTY = { gender: 'Women', bodyType: '', styles: [], occasion: '', priceTier: '', size: '' }
const link = 'inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]'
const chip = (on) => `min-h-11 border px-4 text-[13px] transition disabled:opacity-40 ${on ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-neutral-300 bg-white hover:border-neutral-950'}`

// Kept only while the site is open in this tab, so a look at the bag doesn't lose the consult. Never saved.
let kept = null

function Choice({ text, value, onChange, options }) {
  return (
    <label><span className={smallLabel}>{text}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={field}>
        {options.map(([option, name]) => <option key={option} value={option}>{name}</option>)}
      </select>
    </label>
  )
}

function Profile({ form, profile }) {
  const rows = [['Style', profile.styles], ['Colors', profile.colors], ['Avoid', profile.avoid]].filter(([, words]) => words.length)
  const chosen = [form.gender, form.bodyType, form.occasion, GURU_BUDGETS.find(([value]) => value && value === form.priceTier)?.[1], form.size && SIZE_OPTIONS.find(([, value]) => value === form.size)?.[0]].filter(Boolean)
  return (
    <aside className="h-fit border border-neutral-300 bg-white p-5 sm:p-6" aria-label="Your fashion profile">
      <h2 className="font-serif text-2xl">Your fashion profile</h2>
      <p className="mt-2 text-[12px] leading-5 text-neutral-500">{chosen.join(' · ')}</p>
      {profile.summary && <p className="mt-4 text-sm leading-6 text-neutral-800">{profile.summary}</p>}
      {rows.length > 0 && (
        <dl className="mt-4 grid gap-3 border-t border-neutral-200 pt-4">
          {rows.map(([name, words]) => <div key={name}><dt className={smallLabel}>{name}</dt><dd className="text-sm leading-6">{words.join(', ')}</dd></div>)}
        </dl>
      )}
    </aside>
  )
}

function Consult() {
  const [form, setForm] = useState(kept?.form || EMPTY)
  const [messages, setMessages] = useState(kept?.messages || [])
  const [latest, setLatest] = useState(kept?.latest || null) // the Guru's last answer
  const [groups, setGroups] = useState(kept?.groups || null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const asked = useRef(0)
  const threadRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { getRealProducts().catch(() => {}) }, [])
  useEffect(() => () => { asked.current += 1 }, [])
  useEffect(() => { kept = messages.length && messages.length % 2 === 0 ? { form, messages, latest, groups } : kept }, [form, messages, latest, groups])
  // Keep the newest message in view inside the conversation, without moving the page.
  useEffect(() => { const thread = threadRef.current; if (thread) thread.scrollTop = thread.scrollHeight }, [messages, busy])

  const set = (changes) => setForm((current) => ({ ...current, ...changes }))
  const started = messages.length > 0
  const full = messages.length >= MAX_MESSAGES - 1

  const send = async (text) => {
    const said = text.trim()
    if (!said || busy) return
    asked.current += 1
    const turn = asked.current
    const next = [...messages, { from: 'shopper', text: said }]
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    try {
      const { gender, bodyType, styles, occasion, priceTier } = form
      const answer = await api('/api/fashion-guru', { method: 'POST', body: { profile: { gender, bodyType, styles, occasion, priceTier }, messages: next } })
      const found = answer.searches.length ? await getRealProducts().then((catalog) => guruPicks(catalog, form, answer.searches, answer.profile.avoid), () => null) : null
      if (asked.current !== turn) return
      setMessages([...next, { from: 'guru', text: answer.reply }])
      setLatest(answer)
      // An answer with nothing new to look for leaves the last pieces up.
      if (answer.searches.length) setGroups(found || [])
    } catch (failure) {
      if (asked.current !== turn) return
      // Put the message back so it can be sent again.
      setMessages(messages)
      setDraft(said)
      setError(failure.status === 0 ? 'We couldn’t reach the Fashion Guru. Check your connection and try again.' : failure.message)
    } finally {
      if (asked.current === turn) setBusy(false)
    }
  }

  const startOver = () => {
    asked.current += 1
    kept = null
    setMessages([]); setLatest(null); setGroups(null); setDraft(''); setError(''); setBusy(false)
  }

  const submit = (event) => { event.preventDefault(); send(draft) }
  const notice = <p className="text-xs leading-5 text-neutral-500">The Fashion Guru is an AI. Your answers and messages are sent to Claude, an AI service by Anthropic. Your name, email and account aren&rsquo;t sent, so please leave personal details out.</p>
  const problem = error && <p role="alert" className="border-l-2 border-red-700 pl-3 text-sm leading-6 text-red-800">{error}</p>

  if (!started) {
    return (
      <form onSubmit={submit} className="mx-auto mt-10 grid max-w-3xl gap-8 border border-neutral-300 bg-white p-5 sm:p-8">
        <div className="flex gap-8" role="group" aria-label="Clothes for">
          {Object.keys(BODY_TYPES).map((value) => (
            <button key={value} type="button" aria-pressed={form.gender === value} onClick={() => set({ gender: value, bodyType: '' })} className={`min-h-11 border-b text-[11px] font-semibold uppercase tracking-[.18em] transition ${form.gender === value ? 'border-neutral-950' : 'border-transparent text-neutral-500 hover:text-neutral-950'}`}>{value}</button>
          ))}
        </div>
        <fieldset>
          <legend className={smallLabel}>The look you want (choose any)</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {STYLES.map((style) => {
              const on = form.styles.includes(style)
              return <button key={style} type="button" aria-pressed={on} onClick={() => setForm((current) => ({ ...current, styles: current.styles.includes(style) ? current.styles.filter((item) => item !== style) : [...current.styles, style] }))} className={chip(on)}>{style}</button>
            })}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice text="Body type" value={form.bodyType} onChange={(value) => set({ bodyType: value })} options={[['', 'Rather not say'], ...BODY_TYPES[form.gender].map((value) => [value, value])]} />
          <Choice text="Dressing for" value={form.occasion} onChange={(value) => set({ occasion: value })} options={[['', 'Anything'], ...occasions.map((value) => [value, value])]} />
          <Choice text="Budget" value={form.priceTier} onChange={(value) => set({ priceTier: value })} options={GURU_BUDGETS} />
          <Choice text="Size" value={form.size} onChange={(value) => set({ size: value })} options={SIZE_OPTIONS.map(([name, value]) => [value, name])} />
        </div>
        <label><span className={smallLabel}>What would you like help with?</span>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} required maxLength={MAX_MESSAGE} rows={4} placeholder="e.g. I start a new job in spring and want to look polished without wearing a suit." className={`${field} py-3 leading-6`} />
        </label>
        {problem}
        <button type="submit" disabled={busy || !draft.trim()} className={`${primaryButton} min-h-12`}>Start my consult</button>
        {notice}
      </form>
    )
  }

  return (
    <>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex min-w-0 flex-col border border-neutral-300 bg-white">
          <div ref={threadRef} role="log" aria-label="Your consult" tabIndex={0} className="grid max-h-[28rem] min-h-64 content-start gap-5 overflow-y-auto p-5 sm:p-6">
            {messages.map((message, index) => (
              <div key={index} className={message.from === 'guru' ? 'mr-6' : 'ml-6 justify-self-end'}>
                <p className={smallLabel}>{message.from === 'guru' ? 'Fashion Guru' : 'You'}</p>
                <p className={`whitespace-pre-line break-words text-[15px] leading-7 ${message.from === 'guru' ? '' : 'bg-[#F3F2EF] px-4 py-2'}`}>{message.text}</p>
              </div>
            ))}
            {busy && <p className="text-sm text-neutral-500">The Fashion Guru is thinking…</p>}
          </div>
          <div className="grid gap-4 border-t border-neutral-300 p-5 sm:p-6">
            {problem}
            {full ? <p className="text-sm leading-6 text-neutral-700">That&rsquo;s the end of this consult. Start a new one any time.</p> : (
              <>
                {!busy && latest?.choices.length > 0 && <div className="flex flex-wrap gap-2" role="group" aria-label="Quick answers">{latest.choices.map((choice) => <button key={choice} type="button" onClick={() => { send(choice); inputRef.current?.focus({ preventScroll: true }) }} className={chip(false)}>{choice}</button>)}</div>}
                <form onSubmit={submit} className="flex gap-2">
                  <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={MAX_MESSAGE} aria-label="Your message" placeholder="Write to the Fashion Guru" className={`${field} min-w-0 text-base sm:text-sm`} />
                  <button type="submit" disabled={busy || !draft.trim()} className={primaryButton}>Send</button>
                </form>
              </>
            )}
            {notice}
            <button type="button" onClick={startOver} className={`${textButton} justify-self-start`}>Start over</button>
          </div>
        </div>
        {latest && <Profile form={form} profile={latest.profile} />}
      </div>

      <div aria-live="polite">
        {groups && (groups.length ? (
          <>
            <div className="mt-14 border-b border-neutral-300 pb-5">
              <h2 className="text-2xl">From our stores</h2>
              <p className="mt-2 max-w-2xl text-[13px] leading-5 text-neutral-600">Every piece is from a store on this site, found by searching our listings for the Guru&rsquo;s ideas. The Guru hasn&rsquo;t seen the pieces, so check the photo and the store&rsquo;s size chart.</p>
            </div>
            {groups.map((group) => (
              <section key={group.search} className="mt-10" aria-label={group.label}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-xl">{group.label}</h3>
                  <Link to={`/shop?${new URLSearchParams({ gender: form.gender, q: group.search, ...(form.priceTier ? { priceTier: form.priceTier } : {}) })}`} className={`${link} shrink-0`}>See more</Link>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">{group.products.map((product) => <div key={product.id} className="min-w-0"><ProductCard product={product} /></div>)}</div>
              </section>
            ))}
          </>
        ) : <p className="mt-14 text-center text-sm leading-6 text-neutral-600">Nothing on our site matches those ideas yet. Try another price or size, or ask the Guru for something different.</p>)}
      </div>
    </>
  )
}

export default function Concierge() {
  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[.28em] text-neutral-500">Concierge service</p>
        <h1 className="mt-3 text-3xl sm:text-4xl">Consult the Fashion Guru.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">{GURU_OPEN ? 'Tell our AI Fashion Guru the look you want. Together you’ll build your fashion profile, and we’ll find pieces for it from the stores on this site.' : 'Our concierge service isn’t open yet. Until then, these can help you find your look.'}</p>
      </div>
      {GURU_OPEN ? <Consult /> : (
        <div className="mt-8 flex flex-wrap justify-center gap-x-8">
          <Link to="/body-type" className={link}>Shop by body type</Link>
          <Link to="/style/gender" className={link}>Your style edit</Link>
          <Link to="/fit-guide" className={link}>Fit guide</Link>
        </div>
      )}
    </section>
  )
}
