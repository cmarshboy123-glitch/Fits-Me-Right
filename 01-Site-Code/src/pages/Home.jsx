import { Link } from 'react-router-dom'
import InteractiveWardrobe from '../components/InteractiveWardrobe'
import ProductCard from '../components/ProductCard'
import curatedProducts from '../data/curatedProducts'
import { retailerNames } from '../utils/retailers'

// The home page follows the boutique pattern: one full-width picture, three category tiles, a short row of
// pieces, one editorial feature, then three smaller features. Everything else lives in the menus.

// [title, link text, where it goes, photo, photo focus]. The Tuxedos photo is a men's tuxedo from the Ralph Lauren
// listing in the catalog, loaded from the store's own site; if it ever fails, the tile shows plain black instead.
const departments = [
  ['Women', 'Shop now', '/shop?gender=Women', '/assets/unique/home-everyday-ease-v1.webp', 'center 18%'],
  ['Men', 'Shop now', '/shop?gender=Men', '/assets/unique/home-business-casual-men-v1.webp', 'center 22%'],
  ['Tuxedos', 'Shop now', '/shop?collection=tuxedos', 'https://dtcralphlauren.scene7.com/is/image/PoloGSI/s7-1339421_alternate10?wid=700&fmt=jpeg', 'center 20%'],
  ['Shoes', 'Shop all', '/shop?category=Shoes', '/assets/unique/home-shoes-occasion-v1.webp', 'center'],
]

// Hand-checked listings priced in dollars, each read from the brand's own page (see curatedProducts.js), picked
// across price levels (about $140 to $750) and for both women and men.
const PICK_IDS = [200309, 200018, 200306, 200015]
const picks = PICK_IDS.map((id) => curatedProducts.find((product) => product.id === id)).filter(Boolean)

const features = [
  ['Cobbler Corner', 'Shoes across the market', '/cobbler-corner', '/assets/unique/home-cobbler-feature-v1.webp'],
  ['Just Jewels', 'Fine and everyday jewelry', '/just-jewels', '/assets/unique/just-jewels-hero-v1.webp'],
  ['Creative Corner', 'Independent by design', '/creative-corner', '/assets/unique/home-creative-feature-v1.webp'],
]

export default function Home() {
  return (
    <>
      <InteractiveWardrobe />

      {/* What the site does, in one line, right under the closet. */}
      <section className="border-b border-neutral-200 bg-white px-4 py-10 text-center" aria-label="What Fits Me Right does">
        <p className="mx-auto max-w-2xl font-serif text-2xl italic leading-snug sm:text-3xl">Every store, one search, sorted by your size, shape and budget.</p>
        <p className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1">
          <Link to="/style/gender" className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[.18em] underline underline-offset-[6px]">Start your style edit</Link>
          <Link to="/match" className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[.18em] underline underline-offset-[6px]">Describe a piece</Link>
        </p>
      </section>

      {/* Four tall tiles, picture edge to edge with a serif title and a small text link. */}
      <section className="grid grid-cols-2 gap-1 bg-white pt-1 lg:grid-cols-4" aria-label="Shop by department">
        {departments.map(([title, linkText, to, image, position]) => (
          <Link key={title} to={to} className="group relative block aspect-[3/4] overflow-hidden bg-neutral-900">
            <img src={image} alt="" style={{ objectPosition: position }} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" loading="lazy" referrerPolicy={image.startsWith('http') ? 'no-referrer' : undefined} onError={(event) => { event.currentTarget.style.visibility = 'hidden' }} />
            <span className="absolute inset-0 bg-black/15 transition group-hover:bg-black/25" />
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-white">
              <span className="block font-serif text-2xl sm:text-4xl">{title}</span>
              <span className="mt-2 inline-block text-[11px] uppercase tracking-[.18em] underline underline-offset-4">{linkText}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-6 pt-16 lg:px-8" aria-labelledby="picks-title">
        <h2 id="picks-title" className="text-center font-serif text-3xl italic">Hand-checked pieces</h2>
        <p className="mx-auto mt-3 max-w-md text-center text-[13px] leading-6 text-neutral-600">From everyday to occasion wear, each read from the brand&rsquo;s own page, with the price as of that day. The store confirms live price, size and stock.</p>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {picks.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <p className="mt-10 text-center"><Link to="/shop" className="text-[11px] uppercase tracking-[.18em] underline underline-offset-[6px]">Shop every store</Link></p>
      </section>

      {/* One editorial feature: picture and words side by side. */}
      <section className="mt-16 grid bg-white md:grid-cols-2" aria-labelledby="edit-title">
        <div className="aspect-[4/3] md:aspect-auto md:min-h-[560px]"><img src="/assets/unique/home-self-acceptance-v1.webp" alt="Three friends with different body types trying on clothes together" className="h-full w-full object-cover" loading="lazy" /></div>
        <div className="flex flex-col items-center justify-center px-8 py-16 text-center md:px-16">
          <p className="text-[11px] uppercase tracking-[.18em] text-neutral-500">Your concierge</p>
          <h2 id="edit-title" className="mt-4 font-serif text-4xl italic">The Style Edit</h2>
          <p className="mt-5 max-w-md text-[14px] leading-7 text-neutral-600">Tell us who you&rsquo;re shopping for, your shape and your budget. We search every store in the marketplace and bring back what fits the brief.</p>
          <Link to="/style/gender" className="mt-8 text-[11px] uppercase tracking-[.18em] underline underline-offset-[6px]">Start your edit</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-x-4 gap-y-10 px-4 pt-20 sm:grid-cols-3 lg:px-8" aria-label="Features">
        {features.map(([title, line, to, image]) => (
          <Link key={title} to={to} className="group block text-center">
            <div className="aspect-[4/5] overflow-hidden bg-neutral-100"><img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" loading="lazy" /></div>
            <p className="mt-5 font-serif text-2xl">{title}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[.16em] text-neutral-500">{line}</p>
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pt-20 text-center lg:px-8">
        <p className="font-serif text-2xl italic">{retailerNames.length} stores. One search.</p>
        <p className="mx-auto mt-3 max-w-lg text-[13px] leading-6 text-neutral-600">Fits Me Right is an independent discovery site. Store names show where each piece is sold, and every link opens that store&rsquo;s own page.</p>
        <p className="mt-6"><Link to="/shop" className="text-[11px] uppercase tracking-[.18em] underline underline-offset-[6px]">Shop every store</Link></p>
      </section>
    </>
  )
}
