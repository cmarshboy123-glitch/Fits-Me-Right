import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import BodyShape from '../components/BodyShape'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/ProductGrid'
import { fitGuide } from '../data/fitGuide'
import { categoryLabel } from '../data/navigation'
import { AI_PICKS_OPEN } from '../data/services'
import { getRealProducts } from '../services/catalogService'
import { aiPicks, bodyCategories, everythingFor, guideFor, ideasFor, shortlistsFor, SIZED_TYPES } from '../utils/bodyTypePicks'
import { SIZE_OPTIONS } from '../utils/sizes'

const PRICES = [['', 'Any price'], ['budget', 'Under $60'], ['treat', '$60 to $179'], ['splurge', '$180 and up']]
const field = 'min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none transition focus:border-neutral-900'
const label = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500'
const link = 'inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]'

function Choice({ text, value, onChange, options }) {
  return (
    <label><span className={label}>{text}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={field}>
        {options.map(([option, name]) => <option key={option} value={option}>{name}</option>)}
      </select>
    </label>
  )
}

// The picks on show, kept while the site is open so that Back from a piece or "See more" brings them straight back.
let remembered = { key: '', result: null, shown: {} }

// Each list opens with a couple of rows; "Show more" adds to it in place.
const FIRST = 8
const MORE = 16
const plain = (products) => products.map((product) => ({ product, why: '' }))

export default function BodyTypeShop() {
  const [params, setParams] = useSearchParams()
  const gender = params.get('gender') === 'Men' ? 'Men' : 'Women'
  const guide = guideFor(gender, params.get('type'))
  const type = guide?.type || ''
  const oneOf = (key, options) => (options.includes(params.get(key)) ? params.get(key) : '')
  const category = oneOf('category', bodyCategories(gender))
  const priceTier = oneOf('priceTier', PRICES.map(([value]) => value))
  const size = oneOf('size', SIZE_OPTIONS.map(([, value]) => value))

  const choices = [gender, type, category, priceTier, size].join('|')
  const rememberKey = `${useLocation().key}|${choices}`
  const [result, setResult] = useState(() => (remembered.key === rememberKey ? remembered.result : null)) // { groups, rest, ai, note }
  const [shown, setShown] = useState(() => (remembered.key === rememberKey ? remembered.shown : {})) // how many of each list
  const [busy, setBusy] = useState(false)
  const latest = useRef(0)
  const resultsRef = useRef(null)
  const panelRef = useRef(null)

  // Any change of choice clears the old picks, so what's shown always belongs to the choices above it.
  const resultFor = useRef(choices)
  useEffect(() => {
    if (resultFor.current === choices) return
    resultFor.current = choices
    latest.current += 1
    setResult(null)
    setBusy(false)
  }, [choices])
  useEffect(() => { getRealProducts().catch(() => {}) }, [])
  useEffect(() => () => { latest.current += 1 }, [])

  const update = (changes) => setParams((current) => {
    const next = new URLSearchParams(current)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    return next
  }, { replace: true, preventScrollReset: true })

  // On a phone the choices sit below the tiles, so bring them into view after a tap.
  const tapped = useRef(false)
  const chooseType = (next) => {
    tapped.current = true
    update({ gender, type: next })
  }
  useEffect(() => {
    if (tapped.current) panelRef.current?.scrollIntoView({ block: 'nearest' })
    tapped.current = false
  }, [type])

  const choose = async () => {
    latest.current += 1
    const asked = latest.current
    const show = (next) => {
      if (latest.current !== asked) return
      if (!next.failed) remembered = { key: rememberKey, result: next, shown: {} }
      setShown({})
      setResult(next)
      setBusy(false)
    }
    setBusy(true)
    setResult(null)
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }))
    try {
      const catalog = await getRealProducts()
      if (latest.current !== asked) return
      const choice = { gender, type, category, priceTier, size }
      const { groups, rest } = everythingFor(catalog, choice)
      const ours = { groups: groups.map(({ products, ...group }) => ({ ...group, picks: plain(products) })), rest: rest.map(({ products, ...group }) => ({ ...group, picks: plain(products) })), ai: false }
      if (!groups.length || !AI_PICKS_OPEN) return show(ours)
      try {
        // The AI chooses what comes first; the rest of each list follows its picks.
        const chosen = await aiPicks(shortlistsFor(catalog, choice), { gender, type })
        const used = new Set(chosen.flatMap(({ picks }) => picks.map(({ product }) => product.id)))
        show({ ...ours, ai: true, groups: ours.groups.map((group) => ({ ...group, picks: [...(chosen.find(({ label: name }) => name === group.label)?.picks || []), ...group.picks.filter(({ product }) => !used.has(product.id))] })) })
      } catch {
        show({ ...ours, note: 'Our AI couldn’t choose just now, so these come from our own matching.' })
      }
    } catch {
      show({ groups: [], failed: true })
    }
  }

  const showMore = (id) => setShown((current) => {
    const next = { ...current, [id]: (current[id] || FIRST) + MORE }
    if (remembered.key === rememberKey) remembered.shown = next
    return next
  })
  const lists = result ? [...result.groups, ...(result.rest || [])].map((group, index) => ({ ...group, id: `pieces-${index}`, extra: index >= result.groups.length })) : []
  const total = lists.reduce((sum, { picks }) => sum + picks.length, 0)

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl sm:text-4xl">Shop by body type.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">{AI_PICKS_OPEN ? 'Choose the shape closest to yours. Our AI picks pieces from the stores on this site, following our Fit Guide.' : 'Choose the shape closest to yours. We find pieces from the stores on this site that follow our Fit Guide.'}</p>
      </div>

      <div className="mt-10 flex justify-center gap-8" role="group" aria-label="Collection">
        {Object.keys(fitGuide).map((value) => (
          <button key={value} type="button" aria-pressed={gender === value} onClick={() => update({ gender: value, type: '', category: '' })} className={`min-h-11 border-b text-[11px] font-semibold uppercase tracking-[.18em] transition ${gender === value ? 'border-neutral-950' : 'border-transparent text-neutral-500 hover:text-neutral-950'}`}>{value}</button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 border-l border-t border-neutral-300 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Body type">
        {fitGuide[gender].map((entry) => (
          <button key={entry.type} type="button" aria-pressed={type === entry.type} onClick={() => chooseType(entry.type)} className={`flex min-h-56 flex-col items-center justify-between gap-3 border-b border-r border-neutral-300 p-4 text-center transition-colors ${type === entry.type ? 'bg-neutral-950 text-white' : 'bg-white hover:bg-neutral-100'}`}>
            <BodyShape type={entry.type} gender={gender} />
            <span><span className="block text-base font-semibold">{entry.type}</span><span className={`mt-1 block text-xs leading-5 ${type === entry.type ? 'text-neutral-300' : 'text-neutral-600'}`}>{entry.also}</span></span>
          </button>
        ))}
      </div>

      {guide && (
        <div ref={panelRef} className="mt-10 grid scroll-mb-6 scroll-mt-28 gap-8 border border-neutral-300 bg-white p-5 sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl">{type}</h2>
            <p className="mt-3 text-sm leading-6 text-neutral-700">{guide.blurb}</p>
            <p className="mt-3 text-sm leading-6 text-neutral-700">Our Fit Guide suggests: {ideasFor(guide).map((idea) => idea.label.toLowerCase()).join(', ')}.{SIZED_TYPES.includes(type) && !size ? ' We look for pieces the store lists in larger sizes.' : ''}</p>
            <Link to={`/fit-guide?gender=${gender}&type=${encodeURIComponent(type)}`} className={`${link} mt-2`}>Read the Fit Guide</Link>
          </div>
          <div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Choice text="Item" value={category} onChange={(value) => update({ category: value })} options={[['', 'Fit Guide ideas'], ...bodyCategories(gender).map((value) => [value, categoryLabel(value)])]} />
              <Choice text="Price" value={priceTier} onChange={(value) => update({ priceTier: value })} options={PRICES} />
              <Choice text="Size" value={size} onChange={(value) => update({ size: value })} options={SIZE_OPTIONS.map(([name, value]) => [value, name])} />
            </div>
            <button type="button" onClick={choose} disabled={busy} className="mt-5 min-h-12 w-full bg-neutral-950 px-8 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-neutral-700 disabled:opacity-50 sm:w-auto">{busy ? 'Choosing…' : 'Choose pieces for me'}</button>
            {AI_PICKS_OPEN && <p className="mt-4 text-xs leading-5 text-neutral-500">Pressing this sends your body type and matching listings from our site to an AI service, Claude by Anthropic. Your name, email and account aren&rsquo;t sent.</p>}
          </div>
        </div>
      )}

      <div ref={resultsRef} className="scroll-mt-28" aria-live="polite">
        {busy && <div className="mt-14"><ProductGridSkeleton count={4} label="Choosing pieces…" /></div>}
        {result?.failed && <p className="mt-14 text-center text-sm leading-6 text-neutral-600">We couldn&rsquo;t load our listings. Check your connection and try again.</p>}
        {result && !result.failed && !lists.length && (
          <div className="mt-14 text-center">
            <h2 className="text-2xl">Nothing on our site fits all of that.</h2>
            <p className="mt-3 text-sm leading-6 text-neutral-600">Try another item, price or size.</p>
          </div>
        )}
        {lists.length > 0 && (
          <>
            <div className="mt-14 border-b border-neutral-300 pb-5">
              <h2 className="text-2xl">{result.ai ? `Picked by AI for ${type}` : `Pieces for ${type}`}</h2>
              <p className="mt-2 text-sm text-neutral-950" role="status">{total.toLocaleString()} {total === 1 ? 'piece' : 'pieces'} on our site {total === 1 ? 'matches' : 'match'} your choices.{result.rest.length > 0 && result.groups.length > 0 ? ' The Fit Guide’s ideas come first, then everything else.' : ''}</p>
              <p className="mt-2 max-w-2xl text-[13px] leading-5 text-neutral-600">{result.note ? `${result.note} ` : ''}Every piece is from a store on this site. We match the listing&rsquo;s words, not how it fits, so check the store&rsquo;s size chart.</p>
              {lists.length > 1 && (
                <nav aria-label="Jump to" className="mt-4 flex flex-wrap gap-2">
                  {lists.map(({ id, label: name, picks }) => (
                    <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })} className="min-h-11 border border-neutral-300 bg-white px-3 text-xs transition hover:border-neutral-950">{name} <span className="text-neutral-500">{picks.length.toLocaleString()}</span></button>
                  ))}
                </nav>
              )}
            </div>
            {lists.map(({ id, label: name, search, category: key, picks, extra }, index) => {
              const count = Math.min(shown[id] || FIRST, picks.length)
              const inCategory = key || category
              return (
                <div key={id}>
                  {extra && !lists[index - 1]?.extra && result.groups.length > 0 && <h2 className="mt-16 border-t border-neutral-300 pt-8 text-2xl">Everything else for {type}</h2>}
                  <section id={id} className="mt-10 scroll-mt-28" aria-label={name}>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-xl">{name}</h3>
                      <Link to={`/shop?${new URLSearchParams({ gender, bodyType: type, ...(search ? { q: search } : { category: inCategory }), ...(priceTier ? { priceTier } : {}), ...(size ? { size } : {}) })}`} className={`${link} shrink-0`}>Open in shop</Link>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">
                      {picks.slice(0, count).map(({ product, why }) => (
                        <div key={product.id} className="min-w-0">
                          <ProductCard product={product} />
                          {why && <p className="mt-1 border-t border-neutral-200 pt-2 text-xs leading-5 text-neutral-600"><span className="font-semibold text-neutral-950">Fit Guide tip:</span> {why}</p>}
                        </div>
                      ))}
                    </div>
                    {count < picks.length && (
                      <div className="mt-8 flex flex-col items-center gap-3">
                        <p className="text-xs text-neutral-500">Showing {count.toLocaleString()} of {picks.length.toLocaleString()}</p>
                        <button type="button" onClick={() => showMore(id)} aria-label={`Show more: ${name}`} className="min-h-12 border border-neutral-900 px-10 text-[11px] uppercase tracking-[.16em] transition hover:bg-neutral-950 hover:text-white">Show more</button>
                      </div>
                    )}
                  </section>
                </div>
              )
            })}
          </>
        )}
      </div>
    </section>
  )
}
