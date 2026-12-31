// The Size filter. Sizes come from the store feeds (the sizes a store listed as in stock on the feed date),
// so a piece with no size list is left out while a size is chosen. XXL and 2XL are the same size.
export const SIZE_OPTIONS = [['All sizes', ''], ...['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'].map((size) => [size, size.toLowerCase()]), ...['0', '2', '4', '6', '8', '10', '12', '14', '16'].map((size) => [`Size ${size}`, size]),
  ...['23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '36', '38', '40'].map((size) => [`Size ${size}`, size]), ['One size', 'one size']]
// A waist size on its own ("28") also fits a pair listed with its length ("28 × 32").
export const waistFits = (listed, wanted) => /^\d\d$/.test(wanted) && new RegExp(`^${wanted}\\s*[x×]`).test(listed)
export const sizeKey = (size) => String(size).trim().toLowerCase().replace(/^0+(?=\d)/, '').replace(/^xxxl$/, '3xl').replace(/^xxl$/, '2xl').replace(/^os$|^o\/s$|^one size fits all$/, 'one size')
export function sizeMatches(product, size) {
  if (!size) return true
  // Links typed or shared by hand may say size=M or size=XXL; the menu writes size=m.
  const wanted = sizeKey(size)
  return [...(product.availableShirtSizes || []), ...(product.availablePantsSizes || [])].some((listed) => sizeKey(listed) === wanted || waistFits(sizeKey(listed), wanted))
}
