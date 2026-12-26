import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CONTACT_EMAIL, LEGAL_UPDATED, legalPages } from '../data/legalPages'

const pageLinks = [
  ['privacy', 'Privacy', '/privacy'],
  ['terms', 'Terms of use', '/terms'],
  ['disclosures', 'How our listings work', '/disclosures'],
]

function PolicyBlock({ block }) {
  if (block.sub) return <h3 className="mt-6 font-bold">{block.sub}</h3>
  if (block.lines) return <p className="mt-3 leading-7 text-neutral-700">{block.lines.map((line) => <span key={line} className="block">{line}</span>)}</p>
  if (block.list) {
    return (
      <ul className="mt-3 grid gap-2 leading-7 text-neutral-700">
        {block.list.map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" /><span>{item}</span></li>)}
      </ul>
    )
  }
  return <p className="mt-3 leading-7 text-neutral-700">{block.text}</p>
}

export default function Legal({ page }) {
  const content = legalPages[page]

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">{content.eyebrow}</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{content.title}</h1>
      {!content.policy && <p className="mt-5 text-lg leading-8 text-neutral-600">{content.intro}</p>}
      {content.effective && <p className="mt-5 text-xs font-bold uppercase tracking-wider text-neutral-400">Effective date {content.effective}</p>}
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-neutral-400">Last updated {content.updated || LEGAL_UPDATED}</p>

      <nav aria-label="Policies" className="mt-8 flex flex-wrap gap-2">
        {pageLinks.map(([key, label, to]) => (
          <Link key={key} to={to} aria-current={key === page ? 'page' : undefined} className={`flex min-h-11 items-center rounded-full px-5 text-sm font-bold transition ${key === page ? 'bg-black text-white' : 'border border-neutral-300 bg-white hover:border-black'}`}>{label}</Link>
        ))}
      </nav>

      {content.policy && (
        <>
          <div className="mt-12 grid gap-10">
            {content.policy.map((section) => (
              <section key={section.h || 'opening'}>
                {section.h && <h2 className="text-xl font-black tracking-tight">{section.h}</h2>}
                {section.blocks.map((block, index) => <PolicyBlock key={index} block={block} />)}
              </section>
            ))}
          </div>
          <h2 className="mt-16 border-t border-neutral-200 pt-12 text-3xl font-black tracking-tight">{content.detailTitle}</h2>
          <p className="mt-5 text-lg leading-8 text-neutral-600">{content.intro}</p>
        </>
      )}

      <div className="mt-12 grid gap-10">
        {content.sections.map((section) => (
          <section key={section.h}>
            <h2 className="text-xl font-black tracking-tight">{section.h}</h2>
            {section.p?.map((text) => <p key={text} className="mt-3 leading-7 text-neutral-700">{text}</p>)}
            {section.list && (
              <ul className="mt-3 grid gap-2 leading-7 text-neutral-700">
                {section.list.map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" />{item}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-14 rounded-[2rem] bg-neutral-100 p-8">
        <h2 className="text-xl font-black">Questions about this page?</h2>
        <p className="mt-2 leading-7 text-neutral-700">Write to us and we&rsquo;ll answer as soon as we can.</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-5 inline-flex items-center gap-3 rounded-full bg-black px-6 py-3.5 text-sm font-black text-white"><Mail size={16} /> {CONTACT_EMAIL.toUpperCase()}</a>
      </div>

      <Link to="/help" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-neutral-700 hover:text-black">HELP &amp; CONTACT <ArrowRight size={15} /></Link>
    </section>
  )
}
