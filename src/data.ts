export type Privacy = 'public' | 'private' | 'hidden'
export type Rel = 'none' | 'sent' | 'received' | 'friends'
export type Product = { id: string; name: string; brand: string; cat: string; price: number; mrp: number; colors: string[]; fabric: string; fit: string; for: 'men' | 'women' | 'unisex'; rating: number; reviews: number }
export type User = { id: string; username: string; name: string; bio: string; email?: string; pw?: string; demo?: boolean }
export type Collection = { id: string; owner: string; name: string; privacy: Privacy; items: string[]; updated: number }

export const CATS = ['Tops', 'Bottoms', 'Outerwear', 'Ethnic', 'Activewear', 'Dresses']
type Row = [string, string, string, number, number, string, string, string, Product['for']]
// name, brand, category, price, MRP, colours, fabric, fit, for
const raw: Row[] = [
  ['Oversized Graphic Tee', 'Roadster', 'Tops', 799, 1299, 'Black|White', 'Cotton jersey', 'Oversized', 'unisex'],
  ['Classic Oxford Shirt', 'Allen Solly', 'Tops', 1499, 2299, 'White|Sky Blue', 'Cotton oxford', 'Regular', 'men'],
  ['Linen Casual Shirt', 'H&M', 'Tops', 1299, 1999, 'Beige|Olive|White', 'Linen', 'Relaxed', 'unisex'],
  ['Ribbed Knit Polo', 'Zara', 'Tops', 1990, 2490, 'Black|Cream', 'Cotton knit', 'Slim', 'unisex'],
  ['Striped Breton Tee', "Levi's", 'Tops', 1199, 1799, 'Navy|White', 'Cotton jersey', 'Regular', 'unisex'],
  ['Satin Cami Top', 'H&M', 'Tops', 699, 999, 'Black|Red|White', 'Satin', 'Slim', 'women'],
  ['511 Slim Fit Jeans', "Levi's", 'Bottoms', 2299, 3599, 'Indigo|Black', 'Stretch denim', 'Slim', 'men'],
  ['Wide Leg Trousers', 'Zara', 'Bottoms', 2290, 2990, 'Black|Beige', 'Crepe', 'Wide', 'women'],
  ['Pleated Chinos', 'Allen Solly', 'Bottoms', 1799, 2699, 'Khaki|Navy', 'Cotton twill', 'Tapered', 'men'],
  ['Cargo Joggers', 'Roadster', 'Bottoms', 1299, 1999, 'Olive|Black', 'Cotton twill', 'Relaxed', 'unisex'],
  ['A-Line Midi Skirt', 'H&M', 'Bottoms', 1199, 1799, 'Black|Red', 'Polyester crepe', 'A-line', 'women'],
  ['Washed Denim Jacket', "Levi's", 'Outerwear', 3499, 4999, 'Blue|Black', 'Denim', 'Regular', 'unisex'],
  ['Quilted Puffer Jacket', 'Zara', 'Outerwear', 3990, 5490, 'Black|Olive', 'Nylon', 'Regular', 'unisex'],
  ['Wool Blend Blazer', 'Van Heusen', 'Outerwear', 4999, 7499, 'Charcoal|Camel', 'Wool blend', 'Oversized', 'unisex'],
  ['Zip Hooded Sweatshirt', 'Puma', 'Outerwear', 2499, 3999, 'Black|Grey|Red', 'Cotton fleece', 'Regular', 'unisex'],
  ['Cotton Kurta Set', 'Fabindia', 'Ethnic', 2499, 3299, 'White|Indigo', 'Cotton', 'Straight', 'men'],
  ['Embroidered Anarkali Kurta', 'Biba', 'Ethnic', 2999, 4499, 'Red|Black', 'Georgette', 'Flared', 'women'],
  ['Nehru Jacket', 'Fabindia', 'Ethnic', 3299, 4299, 'Navy|Black', 'Cotton silk', 'Slim', 'men'],
  ['Chikankari Straight Kurta', 'W', 'Ethnic', 1999, 2999, 'White|Pink', 'Cotton', 'Straight', 'women'],
  ['Dry-Fit Training Tee', 'Nike', 'Activewear', 999, 1495, 'Black|Red', 'Polyester', 'Athletic', 'unisex'],
  ['Compression Gym Shorts', 'Puma', 'Activewear', 899, 1599, 'Black|Grey', 'Polyester-spandex', 'Compression', 'men'],
  ['High-Waist Yoga Leggings', 'Nike', 'Activewear', 1799, 2495, 'Black|Wine', 'Nylon-spandex', 'Skinny', 'women'],
  ['Floral Wrap Midi Dress', 'H&M', 'Dresses', 1999, 2999, 'Red|Black', 'Viscose', 'Wrap', 'women'],
  ['Little Black Dress', 'Zara', 'Dresses', 2990, 3990, 'Black', 'Crepe', 'Bodycon', 'women'],
]
export const PRODUCTS: Product[] = raw.map(([name, brand, cat, price, mrp, colors, fabric, fit, f], i) => ({
  id: 'p' + (i + 1), name, brand, cat, price, mrp, colors: colors.split('|'), fabric, fit, for: f,
  rating: +(3.9 + ((i * 7) % 10) / 10).toFixed(1), reviews: 120 + i * 83,
}))
export const specsOf = (p: Product): Record<string, string> => ({
  Brand: p.brand, Category: p.cat, Fabric: p.fabric, Fit: p.fit,
  'Best for': p.for === 'unisex' ? 'Everyone' : p.for === 'men' ? 'Men' : 'Women',
  Colours: p.colors.join(', '), Care: 'Machine wash cold', Returns: '10 days',
})

export const USERS: User[] = [
  { id: 'admin', username: 'admin', name: 'Admin', bio: 'Fyndd demo account', email: 'admin@fyndd.com', pw: 'fynddadmin' },
  { id: 's1', username: 'Satvik1', name: 'Satvik Joshi', bio: 'Streetwear and festive fits.', demo: true },
  { id: 't1', username: 'Tushar1', name: 'Tushar Rane', bio: 'Smart casual, gym on weekends.', demo: true },
]
const t = Date.now()
export const COLS: Collection[] = [
  { id: 'a1', owner: 'admin', name: 'Everyday Basics', privacy: 'public', items: ['p1', 'p2', 'p5', 'p7', 'p9'], updated: t - 2e6 },
  { id: 'a2', owner: 'admin', name: 'Winter Wardrobe', privacy: 'private', items: ['p12', 'p13', 'p14', 'p15'], updated: t - 4e6 },
  { id: 'a3', owner: 'admin', name: 'Date Night Looks', privacy: 'public', items: ['p3', 'p8', 'p4', 'p23'], updated: t - 6e6 },
  { id: 'a4', owner: 'admin', name: 'Secret Gifts', privacy: 'hidden', items: ['p17', 'p22', 'p19'], updated: t - 8e6 },
  { id: 's1a', owner: 's1', name: 'Streetwear Staples', privacy: 'public', items: ['p1', 'p10', 'p15', 'p12', 'p20'], updated: t - 3e6 },
  { id: 's1b', owner: 's1', name: 'Festive Ethnic Picks', privacy: 'private', items: ['p16', 'p18', 'p19', 'p17'], updated: t - 9e6 },
  { id: 's1c', owner: 's1', name: 'Birthday Wishlist', privacy: 'hidden', items: ['p13', 'p14'], updated: t - 2e7 },
  { id: 't1a', owner: 't1', name: 'Smart Casual Office', privacy: 'public', items: ['p2', 'p9', 'p3', 'p14', 'p4'], updated: t - 1e6 },
  { id: 't1b', owner: 't1', name: 'Gym Fits', privacy: 'private', items: ['p20', 'p21', 'p15'], updated: t - 5e6 },
  { id: 't1c', owner: 't1', name: 'Saved For Later', privacy: 'hidden', items: ['p13'], updated: t - 7e6 },
]
export const REL: Record<string, Rel> = { s1: 'received', t1: 'none' }
