import { GURU_OPEN } from './services'
// One map of how the site is organised, shared by the header menus, the footer and the shop's category row,
// so a link added here shows up everywhere it should. Layout follows the boutique pattern (Women, Men, Find your fit,
// each opening a menu of small-caps columns with plain links and one photo).

// Shop wording for the catalogue's categories. The data keeps its own names; only the labels change.
export const CATEGORY_LABELS = { Pants: 'Trousers', Suits: 'Tailoring', Sets: 'Sets & co-ords', Tops: 'Tops & shirts', Accessories: 'Bags & accessories', Activewear: 'Sportswear' }
export const categoryLabel = (category) => CATEGORY_LABELS[category] || category

// The order categories appear in on the shop page for each audience. Clothing first, then shoes and extras.
export const SHOP_CATEGORIES = {
  Women: ['Dresses', 'Tops', 'Knitwear', 'Pants', 'Jeans', 'Skirts', 'Shorts', 'Outerwear', 'Suits', 'Sets', 'Swimwear', 'Shoes', 'Accessories', 'Jewelry'],
  Men: ['Tops', 'Knitwear', 'Pants', 'Jeans', 'Shorts', 'Outerwear', 'Suits', 'Sets', 'Swimwear', 'Shoes', 'Accessories', 'Jewelry'],
  Children: ['Tops', 'Knitwear', 'Pants', 'Jeans', 'Dresses', 'Outerwear', 'Shoes', 'Accessories'],
  '': ['Dresses', 'Tops', 'Knitwear', 'Pants', 'Jeans', 'Skirts', 'Shorts', 'Outerwear', 'Suits', 'Sets', 'Swimwear', 'Shoes', 'Accessories', 'Jewelry'],
}

const shop = (params) => `/shop?${new URLSearchParams(params).toString()}`

export const menus = [
  {
    label: 'Women',
    to: shop({ gender: 'Women' }),
    columns: [
      ['Clothing', [
        ['View all', shop({ gender: 'Women' })],
        ...['Dresses', 'Tops', 'Knitwear', 'Pants', 'Jeans', 'Skirts', 'Outerwear', 'Suits', 'Sets', 'Swimwear'].map((category) => [categoryLabel(category), shop({ gender: 'Women', category })]),
      ]],
      ['Shoes & accessories', [
        ['Shoes', shop({ gender: 'Women', category: 'Shoes' })],
        ['Bags & accessories', shop({ gender: 'Women', category: 'Accessories' })],
        ['Jewelry', shop({ gender: 'Women', category: 'Jewelry' })],
        ['Cobbler Corner', '/cobbler-corner'],
        ['Just Jewels', '/just-jewels'],
      ]],
      ['Collections', [
        ['Sportswear', shop({ gender: 'Women', collection: 'sportswear' })],
        ['On a budget', shop({ gender: 'Women', priceTier: 'budget' })],
        ['Thrift & Vintage', '/thrifty-shopper'],
        ['Need it fast', '/fast'],
      ]],
    ],
    feature: { title: 'The Style Edit', link: 'Start yours', to: '/style/gender', image: '/assets/unique/home-everyday-ease-v1.webp', position: 'center 20%' },
  },
  {
    label: 'Men',
    to: shop({ gender: 'Men' }),
    columns: [
      ['Clothing', [
        ['View all', shop({ gender: 'Men' })],
        ...['Tops', 'Knitwear', 'Pants', 'Jeans', 'Shorts', 'Outerwear', 'Suits', 'Sets'].map((category) => [categoryLabel(category), shop({ gender: 'Men', category })]),
      ]],
      ['Shoes & accessories', [
        ['Shoes', shop({ gender: 'Men', category: 'Shoes' })],
        ['Bags & accessories', shop({ gender: 'Men', category: 'Accessories' })],
        ['Jewelry', shop({ gender: 'Men', category: 'Jewelry' })],
        ['Cobbler Corner', '/cobbler-corner'],
      ]],
      ['Collections', [
        ['Tuxedos', shop({ collection: 'tuxedos' })],
        ['Sportswear', shop({ gender: 'Men', collection: 'sportswear' })],
        ['On a budget', shop({ gender: 'Men', priceTier: 'budget' })],
        ['Thrift & Vintage', '/thrifty-shopper'],
        ['Need it fast', '/fast'],
      ]],
    ],
    feature: { title: 'Tailoring', link: 'Shop now', to: shop({ gender: 'Men', category: 'Suits' }), image: '/assets/unique/home-business-casual-men-v1.webp', position: 'center 25%' },
  },
  {
    label: 'Find your fit',
    to: '/style/gender',
    columns: [
      ['The concierge', [
        ...(GURU_OPEN ? [['Consult the Fashion Guru', '/concierge']] : []),
        ['Shop by body type', '/body-type'],
        ['Your style edit', '/style/gender'],
        ['Find my match', '/match'],
        ['Find a stylist', '/stylists'],
        ['Fit guide', '/fit-guide'],
        ['Shop every store', '/shop'],
      ]],
      ['Features', [
        ['Creative Corner', '/creative-corner'],
        ['Cobbler Corner', '/cobbler-corner'],
        ['Just Jewels', '/just-jewels'],
        ['Thrift & Vintage', '/thrifty-shopper'],
      ]],
      ['Yours', [
        ['My items', '/my-items'],
        ['Wishlist', '/wishlist'],
        ['Shopping bag', '/bag'],
        ['Look Book', '/look-book'],
        ['Your account', '/account'],
        ['Style profiles', '/profiles'],
        ['Sell your clothes', '/thrift-corner'],
        ['For stylists', '/stylist'],
        ['Get the FMR app', '/app'],
      ]],
    ],
    feature: { title: 'Creative Corner', link: 'Discover', to: '/creative-corner', image: '/assets/unique/home-creative-feature-v1.webp', position: 'center' },
  },
]
