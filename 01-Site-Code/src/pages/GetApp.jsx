import { Check, Download, MoreVertical, PlusSquare, Share } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInstallApp } from '../utils/installApp'

const eyebrow = 'text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500'
const linkButton = 'inline-flex min-h-11 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.16em] underline decoration-neutral-300 underline-offset-[6px] transition hover:decoration-neutral-950'

function Steps({ title, steps, highlight }) {
  return (
    <div className={`border p-5 sm:p-6 ${highlight ? 'border-neutral-950 bg-white' : 'border-neutral-200 bg-white'}`}>
      <h2 className="font-serif text-2xl">{title}</h2>
      <ol className="mt-4 grid gap-3">
        {steps.map(([Icon, text], index) => (
          <li key={text} className="flex items-start gap-3 text-[14px] leading-6">
            <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#F3F2EF] text-[12px] font-semibold">{index + 1}</span>
            <span className="pt-0.5">{text}{Icon && <Icon size={15} strokeWidth={1.6} className="ml-1.5 inline -translate-y-px" aria-hidden="true" />}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

// Get the FMR app: add the site to the home screen. It is the same site in its own window, not a store app.
export default function GetApp() {
  const { canPrompt, installed, platform, install } = useInstallApp()
  const [result, setResult] = useState('')
  useEffect(() => { document.title = 'Get the FMR app | Fits Me Right' }, [])

  const iphone = <Steps key="ios" highlight={platform === 'ios'} title="iPhone and iPad" steps={[[null, 'Open fitsmeright.com in Safari.'], [Share, 'Tap the Share button'], [PlusSquare, 'Choose “Add to Home Screen”'], [null, 'Tap Add. FMR appears on your home screen.']]} />
  const android = <Steps key="android" highlight={platform === 'android'} title="Android" steps={[[null, 'Open fitsmeright.com in Chrome.'], [MoreVertical, 'Tap the menu'], [Download, 'Choose “Install app” or “Add to Home screen”'], [null, 'Confirm. FMR appears with your apps.']]} />
  const computer = <Steps key="computer" highlight={platform === 'other'} title="Computer" steps={[[null, 'Open fitsmeright.com in Chrome or Edge.'], [Download, 'Click the install icon at the right of the address bar'], [null, 'Choose Install. FMR opens in its own window.']]} />
  const order = platform === 'ios' ? [iphone, android, computer] : platform === 'android' ? [android, iphone, computer] : [computer, iphone, android]

  return (
    <section className="mx-auto min-h-[70vh] max-w-5xl px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <img src="/icon-192.png" alt="" width="72" height="72" className="mx-auto h-[72px] w-[72px]" />
        <p className={`${eyebrow} mt-6`}>Get the FMR app</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Fits Me Right, one tap away.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">Add Fits Me Right to your home screen and it opens full screen in its own window, like an app: search every store, keep your wishlist, shopping bag and Look Book, and hear from your stylist. It&rsquo;s free, takes no space to speak of, and updates itself whenever we update the site.</p>

        <div className="mt-8" role="status">
          {installed ? (
            <p className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-5 py-3 text-[13px]"><Check size={16} /> You&rsquo;re using the FMR app{result === 'accepted' ? ' now. Find it on your home screen.' : '.'}</p>
          ) : canPrompt ? (
            <button type="button" onClick={async () => setResult(await install())} className="inline-flex min-h-12 items-center gap-2 bg-black px-8 text-xs font-semibold uppercase tracking-[.16em] text-white transition hover:bg-neutral-800"><Download size={16} /> Install the FMR app</button>
          ) : (
            <p className="text-[13px] leading-5 text-neutral-600">{platform === 'ios' ? 'On iPhone and iPad, add it from Safari’s Share menu (steps below).' : 'Your browser doesn’t offer a one-tap install here. The steps below work in most browsers.'}</p>
          )}
          {result === 'dismissed' && <p className="mt-2 text-[12px] text-neutral-500">No problem. You can install it any time from this page.</p>}
        </div>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">{order}</div>

      <div className="mx-auto mt-12 max-w-2xl border-t border-neutral-300 pt-8 text-[13px] leading-6 text-neutral-600">
        <h2 className="text-[11px] font-semibold uppercase tracking-[.2em] text-neutral-950">Good to know</h2>
        <ul className="mt-3 grid list-disc gap-2 pl-5">
          <li>The app is this website saved to your home screen, so there&rsquo;s nothing to download from the App Store or Google Play, and nothing extra is collected about you. Our <Link to="/privacy" className="underline underline-offset-2">Privacy notice</Link> covers both the same way.</li>
          <li>Your wishlist, shopping bag and Look Book are kept on your device. On iPhone and iPad the app keeps its own copy, separate from Safari. Sign in to your <Link to="/account" className="underline underline-offset-2">account</Link> in the app to bring your Look Book and wishlist with you.</li>
          <li>You need an internet connection to search the stores. Buying always happens on the store&rsquo;s own site.</li>
          <li>To remove it, press and hold the FMR icon and choose Remove or Uninstall.</li>
        </ul>
        <Link to="/help" className={`${linkButton} mt-4`}>Help &amp; FAQs</Link>
      </div>
    </section>
  )
}
