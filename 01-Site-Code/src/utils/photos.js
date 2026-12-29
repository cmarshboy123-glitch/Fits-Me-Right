// Product photos come from the stores' own image servers, which can send any size. The catalogue's addresses ask for
// small ones (Depop's "P10" is only 40 pixels wide), so the size is chosen here, where the photo is shown.
const DEPOP = /^(https:\/\/media-photos\.depop\.com\/.+\/)P\d+(\.jpg)$/i
const SIZED = [
  [/^https:\/\/cdn\.shopify\.com\//, 'width'],
  [/^https:\/\/www\.toddsnyder\.com\/cdn\/shop\//, 'width'],
  [/^https:\/\/media\.meandem\.com\//, 'imwidth'],
  [/^https:\/\/cdn\.media\.amplience\.net\//, 'w'],
  [/^https:\/\/images\.ctfassets\.net\//, 'w'],
]

// The same photo at about `width` pixels wide. An address we don't know how to size is left as it is.
export function photoAt(url, width) {
  if (!url) return url
  // Depop has fixed sizes: P1 is 640 pixels, P0 is 1280.
  if (DEPOP.test(url)) return url.replace(DEPOP, `$1${width <= 640 ? 'P1' : 'P0'}$2`)
  const param = SIZED.find(([pattern]) => pattern.test(url))?.[1]
  if (!param) return url
  const [address, query = ''] = url.split('?')
  const parts = query.split('&').filter((part) => part && !part.startsWith(`${param}=`))
  return `${address}?${[`${param}=${width}`, ...parts].join('&')}`
}

const WIDTHS = [320, 640, 960, 1280]

// Props for an <img>: the browser picks the size that is sharp on this screen. `sizes` is how wide the photo is shown.
export function photoProps(url, sizes) {
  if (!url || photoAt(url, 640) === photoAt(url, 1280)) return { src: url }
  const seen = new Set()
  const set = WIDTHS.map((width) => [photoAt(url, width), DEPOP.test(url) ? Math.max(640, width > 640 ? 1280 : 640) : width]).filter(([address]) => !seen.has(address) && seen.add(address))
  return { sizes, srcSet: set.map(([address, width]) => `${address} ${width}w`).join(', '), src: photoAt(url, 640) }
}
