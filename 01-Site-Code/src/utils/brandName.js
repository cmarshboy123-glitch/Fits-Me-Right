// The brand shown for a piece and offered in the shop's "Fashion brand" filter. Stores use that field loosely: some
// put a season ("Fall 2026 Fashion"), a department ("OK Mens") or the piece itself ("Men's Kinetic Pant") there, and
// the same brand is spelled several ways ("adidas", "ADIDAS"). Anything that isn't a brand becomes the store's name.

// Stores that sell only their own label, whatever their brand field says.
const OWN_LABEL = new Set([
  'Agolde', 'Alexander Wang', 'Bode', 'Brandy Melville', 'Citizens of Humanity', 'Christy Dawn', 'Dolce Vita', 'Frame', 'Good American', 'Gorjana', 'Mack Weldon', 'Marine Layer',
  'Matisse Footwear', 'Meshki', 'Ministry of Supply', 'Outerknown', 'Public School', 'Pura Vida', 'Reigning Champ', 'Rothy’s', 'Satisfy Running', 'Staud', 'Steve Madden', 'Stüssy', 'Tommy John',
  'UNIQLO', 'Vessi', 'White Fox',
])

// How these brands write their names, for the spellings that differ from store to store.
const SPELLINGS = new Map([
  'Adidas', 'ASICS', 'Champion', 'Columbia', 'Converse', 'Crocs', 'DC Shoes', 'Essentials', 'Fear of God', 'HOKA', 'Ksubi', "Levi's", 'MadeWorn', 'New Balance', 'New Era', 'Nike', 'Off-White', 'Puma',
  'Reebok', 'Satisfy', 'Saucony', 'Timberland', 'Vans', 'American Thrift',
].map((name) => [keyOf(name), name]))
SPELLINGS.set('uggboots', 'Ugg')
SPELLINGS.set('saturdaysnyc', 'Saturday NYC')
SPELLINGS.set('pincesspolly', 'Princess Polly')

function keyOf(name) {
  return String(name).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '')
}

export function brandName(brand, vendor) {
  const name = String(brand || '').trim()
  if (!name) return vendor
  // Work made with another label ("Rowing Blazers x Babar") says something real.
  if (/\sx\s/i.test(name)) return name
  const key = keyOf(name)
  // "Vessi Footwear", "RE/DONE Vintage" and "Princess Polly Petite" are the store's own pieces.
  if (OWN_LABEL.has(vendor) || key.startsWith(keyOf(vendor))) return vendor
  return SPELLINGS.get(key) || name
}
