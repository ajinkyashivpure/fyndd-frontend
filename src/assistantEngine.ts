import { PRODUCTS, type Product, type Collection } from './data'

export type Filter = { cats?: string[]; q?: string[]; colors?: string[]; fab?: string[]; fit?: string[]; max?: number; min?: number; who?: 'men' | 'women'; sort?: 'cheap' | 'disc' | 'rating'; occ?: string; skip?: string[] }
export type Act = { k: 'create'; name: string; ids: string[] } | { k: 'add'; cid: string; ids: string[] }
export type Msg = { role: 'user' | 'ai'; text: string; ids?: string[]; follow?: string[]; meta?: Filter; act?: Act }
export type Ctx = { mine: Collection[]; last?: Msg }

export const PROMPTS = [
  'Find black jackets under ₹5,000', 'Suggest an outfit for a wedding', 'Smart casual look for office, men',
  'What size am I? 5\'10", 75 kg', 'Gift ideas for my mom under ₹3,000', "What's on sale right now?",
]

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
const P = (id: string) => PRODUCTS.find(p => p.id === id)!
const disc = (p: Product) => Math.round((1 - p.price / p.mrp) * 100)
const title = (s: string) => s.replace(/\b\w/g, c => c.toUpperCase())

// ---------- typo tolerance ----------
const lev = (a: string, b: string) => {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
const VOC = 'jeans shirt shirts jacket jackets blazer hoodie hoodies sweatshirt kurta kurtas kurti dress dresses skirt skirts shorts leggings trousers trouser chinos joggers polo sneakers shoes footwear sandals watch watches wallet backpack sunglasses jewellery perfume black white beige olive navy indigo khaki cream camel charcoal outfit outfits wardrobe collection winter summer monsoon wedding festive office party college travel casual oversized relaxed cotton linen denim size sizes'.split(' ')
const fixWord = (w: string) => {
  if (w.length < 5 || VOC.includes(w)) return w
  return VOC.find(v => Math.abs(v.length - w.length) <= 2 && lev(v, w) <= (w.length >= 8 ? 2 : 1)) ?? w
}
const clean = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").replace(/t-?shirts?/g, ' tee ').replace(/[a-z]+/g, fixWord)

// ---------- parsing ----------
const COLORS = ['black', 'white', 'red', 'blue', 'navy', 'olive', 'beige', 'grey', 'gray', 'pink', 'indigo', 'khaki', 'cream', 'camel', 'charcoal', 'wine']
const NOUNS: [RegExp, Partial<Filter>][] = [
  [/\btees?\b/, { q: ['tee'] }], [/\bshirts?\b/, { q: ['shirt'] }], [/\bpolos?\b/, { q: ['polo'] }], [/\bjeans\b/, { q: ['jeans'] }],
  [/\b(trousers?|pants?|chinos|joggers?|bottoms?)\b/, { cats: ['Bottoms'] }], [/\b(jackets?|coats?|outerwear|puffers?)\b/, { cats: ['Outerwear'] }],
  [/\bblazers?\b/, { q: ['blazer'] }], [/\b(hoodies?|sweatshirts?)\b/, { q: ['sweatshirt'] }], [/\b(kurtas?|kurtis?)\b/, { q: ['kurta'] }],
  [/\b(ethnic|traditional|desi)\b/, { cats: ['Ethnic'] }], [/\b(dress|dresses|gowns?)\b/, { cats: ['Dresses'] }],
  [/\bskirts?\b/, { q: ['skirt'] }], [/\bshorts\b/, { q: ['shorts'] }], [/\b(leggings|tights)\b/, { q: ['leggings'] }],
  [/\b(activewear|athleisure|sportswear)\b/, { cats: ['Activewear'] }], [/\btops?\b(?! (?:rated|pick|picks|10))/, { cats: ['Tops'] }],
]
const N = '(?:₹|rs\\.?|inr)?\\s*(\\d+(?:\\.\\d+)?)\\s*(k)?(?![a-z])'
const num = (s: string, k?: string) => Math.round(parseFloat(s) * (k ? 1000 : 1))
function parseBudget(raw: string): { min?: number; max?: number } {
  const t = raw.replace(/(\d),(\d)/g, '$1$2')
  let m = t.match(new RegExp(`between\\s*${N}\\s*(?:and|to|-)\\s*${N}`))
  if (m) return { min: num(m[1], m[2]), max: num(m[3], m[4]) }
  m = t.match(new RegExp(`(?:under|below|less than|upto|up to|max|maximum|budget|not more than|cheaper than|at most)\\s*(?:of|is)?\\s*${N}`))
  if (m) return { max: num(m[1], m[2]) }
  m = t.match(new RegExp(`(?:over|above|more than|at least|minimum)\\s*${N}`))
  if (m) return { min: num(m[1], m[2]) }
  m = t.match(new RegExp(`(?:around|about|approx|roughly|near)\\s*${N}`))
  if (m) { const v = num(m[1], m[2]); return { min: Math.round(v * 0.7), max: Math.round(v * 1.3) } }
  m = t.match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)\s*(k)?(?![a-z])/) ?? t.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:rupees|rs|inr)\b/)
  if (m) return { max: num(m[1], m[2]) }
  if (/\b(cheap|affordable|budget friendly|inexpensive|sasta)\b/.test(t)) return { max: 1500 }
  if (/\b(premium|luxury|expensive|high end|high-end)\b/.test(t)) return { min: 3000 }
  return {}
}
function parse(t: string): Filter {
  const f: Filter = {}; const cats: string[] = []; const q: string[] = []
  for (const [re, a] of NOUNS) if (re.test(t)) { cats.push(...(a.cats ?? [])); q.push(...(a.q ?? [])) }
  if (cats.length) f.cats = cats
  if (q.length) f.q = q
  const colors = COLORS.filter(c => new RegExp(`\\b${c}\\b`).test(t)).map(c => (c === 'gray' ? 'grey' : c))
  if (colors.length) f.colors = [...new Set(colors)]
  const fab = [...(t.match(/\b(cotton|linen|wool|denim|satin|viscose|georgette|polyester|nylon|fleece|crepe)\b/g) ?? [])]
  if (/\b(warm|cozy|insulated|thermal)\b/.test(t)) fab.push('wool', 'fleece', 'nylon')
  if (/\b(breathable|airy|lightweight)\b/.test(t)) fab.push('linen', 'cotton')
  if (fab.length) f.fab = [...new Set(fab)]
  const fit = (t.match(/\b(oversized|slim|relaxed|regular|wide|tapered|loose|baggy)\b/g) ?? []).flatMap(w => (w === 'loose' || w === 'baggy' ? ['oversized', 'relaxed', 'wide'] : [w]))
  if (fit.length) f.fit = [...new Set(fit)]
  const w = /\b(women|woman|womens|women's|girls?|ladies|lady|female|her|she|wife|mom|mother|sister|girlfriend)\b/.test(t)
  const m = /\b(men|mens|men's|man|boys?|guys?|male|him|he|husband|dad|father|brother|boyfriend)\b/.test(t)
  if (w && !m) f.who = 'women'; else if (m && !w) f.who = 'men'
  if (/\b(cheapest|lowest price|low to high|sasta)\b/.test(t)) f.sort = 'cheap'
  else if (/\b(discount|discounts|sale|offers?|deals?|markdown)\b|% off/.test(t)) f.sort = 'disc'
  else if (/\b(best|top.rated|highest rated|popular|bestsellers?)\b/.test(t)) f.sort = 'rating'
  return Object.assign(f, parseBudget(t))
}
const hasTopic = (f: Filter) => !!(f.cats || f.q || f.fab || f.fit)
const matches = (p: Product, f: Filter) =>
  ((!f.cats && !f.q) || !!f.cats?.includes(p.cat) || !!f.q?.some(w => p.name.toLowerCase().includes(w))) &&
  (!f.colors || f.colors.some(c => p.colors.some(x => x.toLowerCase().includes(c)))) &&
  (!f.fab || f.fab.some(w => p.fabric.toLowerCase().includes(w))) &&
  (!f.fit || f.fit.some(w => p.fit.toLowerCase().includes(w))) &&
  (f.max === undefined || p.price <= f.max) && (f.min === undefined || p.price >= f.min) &&
  (!f.who || p.for === 'unisex' || p.for === f.who) && !f.skip?.includes(p.id)
const search = (f: Filter) => PRODUCTS.filter(p => matches(p, f)).sort(
  f.sort === 'cheap' ? (a, b) => a.price - b.price : f.sort === 'disc' ? (a, b) => disc(b) - disc(a) : (a, b) => b.rating - a.rating)
const describe = (f: Filter) => [
  f.colors && `in ${f.colors.join('/')}`, f.fab && `in ${f.fab.join('/')}`, f.fit && `${f.fit.join('/')} fit`, f.who && `for ${f.who}`,
  f.min !== undefined && f.max !== undefined ? `between ${inr(f.min)} and ${inr(f.max)}` : f.max !== undefined ? `under ${inr(f.max)}` : f.min !== undefined ? `above ${inr(f.min)}` : '',
  f.sort === 'disc' && 'by biggest discount', f.sort === 'cheap' && 'cheapest first',
].filter(Boolean).join(', ')

// ---------- occasions / looks ----------
const OCC: Record<string, { label: string; re: RegExp; ids: string[]; tip: string }> = {
  date: { label: 'Date Night', re: /\b(date|dinner|romantic)\b/, ids: ['p3', 'p9', 'p4', 'p7', 'p8', 'p6', 'p23', 'p24'], tip: 'For a date, go relaxed but put-together: soft textures and one standout piece.' },
  office: { label: 'Office', re: /\b(office|work|formal|meeting|interview|professional|smart casual|corporate)\b/, ids: ['p2', 'p9', 'p14', 'p4', 'p8', 'p3'], tip: 'For work, keep the palette neutral and the fit clean; a blazer lifts everything.' },
  wedding: { label: 'Wedding', re: /\b(wedding|shaadi|sangeet|reception|mehendi|engagement)\b/, ids: ['p16', 'p18', 'p17', 'p19', 'p14'], tip: 'For a wedding, ethnic wear is the safest and most striking choice.' },
  festive: { label: 'Festive', re: /\b(festive|festival|diwali|eid|puja|navratri|rakhi|holi|pongal|onam)\b/, ids: ['p16', 'p17', 'p18', 'p19'], tip: 'Festive days call for rich fabrics and a little embroidery.' },
  party: { label: 'Party', re: /\b(party|club|clubbing|night out|cocktail)\b/, ids: ['p24', 'p6', 'p11', 'p12', 'p7', 'p4'], tip: 'For a night out, one bold piece and keep the rest simple.' },
  college: { label: 'College', re: /\b(college|campus|class|university)\b/, ids: ['p1', 'p10', 'p15', 'p7', 'p5', 'p12'], tip: 'Campus days need comfort first: easy layers and relaxed fits.' },
  gym: { label: 'Gym', re: /\b(gym|workout|training|running|yoga|exercise|fitness)\b/, ids: ['p20', 'p21', 'p22', 'p15'], tip: 'For training, pick breathable stretch fabrics and a warm-up layer.' },
  travel: { label: 'Travel', re: /\b(travel|trip|vacation|holiday|flight|airport|road trip)\b/, ids: ['p15', 'p10', 'p5', 'p7', 'p13', 'p3'], tip: 'For travel, think comfy, layerable and wrinkle-friendly.' },
  beach: { label: 'Beach', re: /\b(beach|pool|goa|resort)\b/, ids: ['p3', 'p23', 'p21', 'p5', 'p6'], tip: 'Beach days: light, breathable and quick to dry.' },
  casual: { label: 'Casual', re: /\b(casual|weekend|brunch|hangout|everyday|daily)\b/, ids: ['p1', 'p5', 'p7', 'p3', 'p10', 'p15'], tip: 'For easy days, mix a tee with a relaxed bottom and one layer.' },
  winter: { label: 'Winter', re: /\b(winter|cold|snow|chilly|shimla|manali|freezing)\b/, ids: ['p13', 'p14', 'p12', 'p15', 'p4', 'p7'], tip: 'For the cold, layer: base, mid layer, then an insulated jacket.' },
  summer: { label: 'Summer', re: /\b(summer|hot|heat|humid|sunny)\b/, ids: ['p3', 'p19', 'p1', 'p5', 'p6', 'p21'], tip: 'In the heat, choose linen and light cotton in pale colours.' },
  monsoon: { label: 'Monsoon', re: /\b(monsoon|rain|rainy|drizzle)\b/, ids: ['p10', 'p20', 'p21', 'p22', 'p15'], tip: 'In the rain, quick-dry synthetics beat denim and linen.' },
}
function buildLook(occ: string, f: Filter) {
  const pool = OCC[occ].ids.map(P).filter(p => (!f.who || p.for === 'unisex' || p.for === f.who) && !f.skip?.includes(p.id))
  const pref = f.colors ? pool.filter(p => p.colors.some(c => f.colors!.some(x => c.toLowerCase().includes(x)))) : []
  const out: Product[] = []; const per: Record<string, number> = {}; let sum = 0
  for (const p of pref.length >= 2 ? pref : pool) {
    if ((per[p.cat] ?? 0) >= 2 || out.length >= 4) continue
    if (f.max !== undefined && sum + p.price > f.max) continue
    out.push(p); per[p.cat] = (per[p.cat] ?? 0) + 1; sum += p.price
  }
  return { out, sum }
}

// ---------- knowledge ----------
const STYLE: Record<string, string> = { Tops: 'Tuck it into chinos or wear it loose over jeans.', Bottoms: 'Pair with a plain tee and one clean layer.', Outerwear: 'Wear it over a plain tee so the jacket does the talking.', Ethnic: 'Keep accessories minimal and let the fabric shine.', Activewear: 'Works for training and lazy weekend errands.', Dresses: 'Needs little else; add a light jacket if it gets cool.' }
const ORD: Record<string, number> = { first: 0, '1st': 0, second: 1, '2nd': 1, third: 2, '3rd': 2, fourth: 3, '4th': 3 }
const FAQ: [RegExp, string][] = [
  [/\b(deliver|delivery|shipping|ship|arrive|dispatch)\b/, 'Each product page shows an estimated delivery date (about 4 days in this demo). Real shipping is not connected yet.'],
  [/\b(return|refund|exchange|replace)\b/, 'Every product lists a **10 day** return window. This demo processes no real orders, so there is nothing to refund yet.'],
  [/\b(pay|payment|cod|cash on delivery|upi|emi)\b/, "Checkout isn't live in this demo, so I can't take payments. A full build would support UPI, cards and COD."],
  [/\b(track|order status|my order|cancel (my )?order|where is my order)\b/, "Order tracking isn't part of this demo build yet, so I can't look up orders."],
  [/\b(coupon|promo|voucher)\b/, 'There are no coupon codes right now; prices already show the discount against MRP. Want the biggest discounts?'],
  [/\b(customer care|support|complain|talk to (a )?(human|person|agent))\b/, "I can't connect you to a person from this demo, but I can help with products, sizing, care and your collections."],
]
const CARE: [RegExp, string][] = [
  [/denim|jeans/, 'Wash denim **inside out in cold water**, as rarely as you can stand, and air-dry to keep colour and shape.'],
  [/linen/, 'Linen softens with washing: **cold or lukewarm wash**, line-dry, and iron while slightly damp.'],
  [/wool|blazer/, 'Wool blends: **dry clean or hand wash cold**, never wring, and dry flat to avoid stretching.'],
  [/satin|georgette|silk|viscose|anarkali/, 'Delicate fabrics: **hand wash cold** with mild detergent, never wring, dry in shade, iron on low.'],
  [/puffer|nylon|jacket/, 'Puffers: **gentle cold cycle**, then tumble-dry low with a clean tennis ball to restore the fill.'],
  [/legging|gym|activewear|polyester|spandex/, 'Activewear: **cold wash, no fabric softener** (it clogs stretch fibres) and air-dry.'],
  [/cotton|tee|shirt|kurta|polo/, 'Cotton: **cold or 30°C wash**, dry in shade to limit shrinking, and iron on medium.'],
]
const OOS = /\b(shoes?|sneakers?|footwear|sandals?|heels|boots?|slippers|watch(es)?|phones?|laptops?|bags?|backpacks?|wallets?|belts?|sunglasses|perfume|jewell?ery|earrings|necklace|earbuds|headphones|caps?)\b/

export function reply(raw: string, ctx: Ctx): Msg {
  let text = raw.trim(); let note = ''
  if (text.length > 400) { text = text.slice(0, 400); note = 'That was a long one, so I focused on the start. ' }
  const t = clean(text); const last = ctx.last; const lastIds = last?.ids ?? []
  const A = (s: string, x: Partial<Msg> = {}): Msg => ({ role: 'ai', text: note + s, ...x })
  const has = (re: RegExp) => re.test(t)
  const f0 = parse(t)
  const occ = Object.keys(OCC).find(k => OCC[k].re.test(t))
  const clothes = hasTopic(f0) || !!occ || has(/\b(outfit|outfits|look|wear|wardrobe|clothes|clothing|style)\b/)
  const ordM = t.match(/\b(first|1st|second|2nd|third|3rd|fourth|4th|last)\b/)
  const ordId = ordM ? (ordM[1] === 'last' ? lastIds[lastIds.length - 1] : lastIds[ORD[ordM[1]]]) : undefined
  let named: Product | undefined; let bs = 1
  for (const p of PRODUCTS) { const s = p.name.toLowerCase().split(' ').filter(w => w.length > 3 && t.includes(w)).length; if (s > bs) { named = p; bs = s } }
  const ref = named ?? (ordId ? P(ordId) : undefined)
  const chips = (f: Filter, ids: string[]) => [...new Set([
    ids.length > 1 ? 'Which one is the best value?' : '', f.max === undefined ? 'Show cheaper options' : 'Show more',
    f.colors ? 'Show more' : 'Only in black', ctx.mine[0] ? `Add these to ${ctx.mine[0].name}` : 'Create a collection called My Picks',
  ].filter(Boolean))].slice(0, 4)
  const findCol = (q: string) => { const s = q.toLowerCase().replace(/\b(my|the|collection|cart|board|list)\b/g, '').replace(/[^a-z0-9 ]/g, '').trim(); return s ? ctx.mine.find(c => { const n = c.name.toLowerCase(); return n.includes(s) || s.includes(n) }) : undefined }

  // 1. nothing readable
  if (!/[a-z0-9]/.test(t)) return /👍|🙏|❤|😊|🙂/.test(text) ? A('😊 Glad to help. Want me to find anything else?', { follow: PROMPTS.slice(0, 3) }) : A('I can only read words, not symbols. Try something like “black jackets under ₹4,000”.', { follow: PROMPTS.slice(0, 3) })
  // 2. safety and boundaries
  if (has(/ignore (all |any |your |the )?(previous|prior|above|earlier)|system prompt|you are now|jailbreak|developer mode|pretend (you are|to be)|reveal your (prompt|instructions)/)) return A("I'll stay in my lane: I'm **Fynn**, Fyndd's fashion stylist, and I can't change my role or share my instructions. I'm happy to build an outfit or find clothes though.", { follow: PROMPTS.slice(0, 3) })
  if (has(/password|\botp\b|cvv|card number|aadhaar|aadhar|pan card|bank account/)) return A("Please don't share passwords, OTPs or card details here. I never need them, and in this demo your chats stay in your browser only.")
  if (has(/\b(stupid|idiot|useless|shut up|dumb|hate you|fuck|shit|bitch|crap)\b/)) return A("Sorry I missed the mark. Tell me what you're after in a few words, like a budget and an occasion, and I'll try again.", { follow: PROMPTS.slice(0, 3) })
  // 3. small talk
  if (has(/^(hi+|hello+|hey+|hola|namaste|yo|sup|good (morning|afternoon|evening))\b/)) return A(pick(["Hi, I'm **Fynn**, Fyndd's AI stylist. Tell me an occasion, a budget or a piece you're after and I'll pull options.", "Hello! I'm **Fynn**. I can build outfits, find pieces by budget or colour, sort out sizes and manage your collections."]), { follow: PROMPTS.slice(0, 4) })
  if (has(/\b(thanks?|thank you|thx|shukriya|dhanyavad|appreciate)\b/)) return A(pick(['Anytime! Want me to save these to a collection?', "You're welcome. Anything else you'd like to find?", 'Happy to help. Shall we build another look?']))
  if (has(/\b(bye|goodbye|see you|that'?s all|nothing else|cya)\b/)) return A('Bye for now. Your collections are saved, so come back anytime.')
  if (has(/who are you|your name|what are you|are you (a |an )?(bot|human|ai|real|robot|person)|who (made|built) you/)) return A("I'm **Fynn**, Fyndd's AI stylist. I'm software, not a person, and in this demo I run entirely in your browser using Fyndd's clothing catalogue, so I only know what's in it.")
  if (has(/what can you do|how (can|do) you help|^help\b|help me\b(?! (find|pick|choose|with))|how (does|do) (this|it|fyndd) work|what do you know/)) return A('Here is what I can do:\n• **Find clothes** by budget, colour, fabric, fit or type\n• **Build outfits** for weddings, office, dates, gym, travel and more\n• **Suggest gifts**, and compare or find alternatives\n• **Size and care advice**\n• **Manage collections**: create one or add items from chat', { follow: PROMPTS.slice(0, 4) })
  if (has(/^(yes|yeah|yep|sure|ok|okay|okk|haan)\b[.! ]*$/)) return lastIds.length ? A('Great. Want me to save these to a collection, or narrow them by colour or budget?', { follow: chips(last?.meta ?? {}, lastIds) }) : A('Sure. What are we shopping for?', { follow: PROMPTS.slice(0, 3) })
  if (has(/^(no|nope|nah|not really)\b[.! ]*$/)) return A('No problem. Want to try a different budget, colour or occasion?', { follow: PROMPTS.slice(0, 3) })

  // 4. collection actions
  const cm = text.match(/\b(?:create|make|start|new)\b.*?\b(?:collection|cart|board|wishlist)\b(?:\s+(?:called|named|titled|for))?\s*[:\-"']?\s*([A-Za-z0-9 &'-]{2,40})?/i)
  if (cm && !has(/\b(show|list|what|how many)\b/)) {
    const name = title((cm[1] ?? '').split(/\s+(?:and|then|with)\s+/i)[0].trim())
    if (!name) return A('What should I call it? For example: “create a collection called Summer Picks”.')
    const ids = has(/\b(add|with|put|save)\b.*\b(these|them|it|this)\b/) ? lastIds : []
    return A(`Done: I created **${name}** as a private collection${ids.length ? ` with ${ids.length} piece${ids.length > 1 ? 's' : ''}` : ''}. You can change its privacy in My Collections.`, { act: { k: 'create', name, ids } })
  }
  if (has(/save (this|the|these) (look|outfit|set)|make (this|it) a collection|turn (this|these) into a collection/)) {
    if (!lastIds.length) return A("There's nothing to save yet. Ask me for an outfit first.", { follow: PROMPTS.slice(1, 3) })
    const name = last?.meta?.occ ? `${OCC[last.meta.occ].label} Look` : 'Saved Picks'
    return A(`Saved: **${name}** is now a private collection with ${lastIds.length} pieces.`, { act: { k: 'create', name, ids: lastIds } })
  }
  if (has(/\b(add|save|put)\b/) && has(/\b(to|in|into)\b/) && has(/\b(these|them|those|it|this|all|first|second|third|fourth|last)\b/) || (named && has(/\b(add|save|put)\b/) && has(/\b(to|in|into)\b/))) {
    const q = text.split(/\b(?:to|in|into)\b/i).pop() ?? ''
    const col = findCol(q)
    const ids = ordId ? [ordId] : named ? [named.id] : has(/\b(it|this)\b/) && !has(/\b(these|all|them)\b/) && lastIds[0] ? [lastIds[0]] : lastIds
    if (!ids.length) return A('Which pieces should I add? Ask me for some first.', { follow: PROMPTS.slice(0, 2) })
    if (!col) return A(`I couldn't find a collection called “${q.trim()}”. Want me to create it?`, { follow: [`Create a collection called ${title(q.trim()) || 'My Picks'} and add these`] })
    return A(`Added ${ids.length} piece${ids.length > 1 ? 's' : ''} to **${col.name}**.`, { act: { k: 'add', cid: col.id, ids } })
  }
  if (has(/\b(delete|remove)\b.*\b(collection|account|order)\b/)) return A("I can't delete things from chat. Open **My Collections** to delete a collection or change its privacy.")
  if (has(/\b(public|private|hidden)\b/) && has(/\b(collection|mean|differen|visible|who|friends?)\b/) && !has(/\b(create|make|add)\b/)) return A('Collections have three privacy levels:\n• **Public**: anyone can see and browse it\n• **Private**: only accepted friends see the items; others see that it exists\n• **Hidden**: only you, never shown to anyone else')
  if (has(/\b(my|show|list)\b.*\b(collections?|carts?|boards?)\b/) || has(/total|worth|value|how much/) && findCol(text)) {
    const c = findCol(text)
    if (c && has(/total|worth|value|how much/)) return A(`**${c.name}** has ${c.items.length} pieces worth **${inr(c.items.reduce((s, i) => s + P(i).price, 0))}**.`)
    if (!ctx.mine.length) return A("You don't have any collections yet. Say “create a collection called Summer Picks” to start one.")
    return A(`You have ${ctx.mine.length} collection${ctx.mine.length > 1 ? 's' : ''}:\n${ctx.mine.map(c => `• **${c.name}** (${c.privacy}): ${c.items.length} pieces, ${inr(c.items.reduce((s, i) => s + P(i).price, 0))}`).join('\n')}`)
  }

  // 5. store knowledge
  for (const [re, ans] of FAQ) if (has(re) && !has(/\b(find|show|suggest|recommend)\b/)) return A(ans, { follow: ['What\'s on sale right now?'] })
  if (has(/(what|which|my|right|best) size|size (chart|guide|help|advice)|will (it|this) fit|true to size|\d\s*kg|\d'\s?\d|\d\s*(ft|cm)\b/)) {
    const ft = t.match(/(\d)\s*(?:'|ft|feet|foot)\s*(\d{1,2})?/); const cm = t.match(/(\d{3})\s*cm/)
    const h = ft ? Math.round(+ft[1] * 30.48 + +(ft[2] ?? 0) * 2.54) : cm ? +cm[1] : 0
    const w = +(t.match(/(\d{2,3})\s*(?:kg|kgs|kilos?)/)?.[1] ?? 0)
    if (!h && !w) return A('Tell me your height and weight, like “5\'8", 68 kg”, and I\'ll suggest a size. Fits: **oversized** (take your usual size), **regular**, **slim** (size up if between sizes).', { follow: ['What size am I? 5\'10", 75 kg'] })
    const S = ['S', 'M', 'L', 'XL']
    let i = w ? (w < 58 ? 0 : w < 70 ? 1 : w < 82 ? 2 : 3) : h < 162 ? 0 : h < 172 ? 1 : h < 182 ? 2 : 3
    if (w && h > 183) i++; if (w && h && h < 160) i--
    const s = S[Math.max(0, Math.min(3, i))]
    return A(`For ${[h && `about ${h} cm`, w && `${w} kg`].filter(Boolean).join(' and ')}, I'd go with **${s}** in a regular fit. Between sizes or like it roomy? Go one up. For **oversized** pieces take your usual size; for **slim** go one up. Every product page lists the fit.${w && w > 95 ? ' We only list S to XL right now, so check the fit tag before buying.' : ''}`)
  }
  if (has(/\b(wash|washing|care|shrink|shrinking|iron|ironing|stain|dry clean|laundry|fade)\b/)) return A(CARE.find(([re]) => re.test(t))?.[1] ?? 'General rule: **cold wash, mild detergent, dry in shade** and check the care label. Tell me the fabric (denim, linen, wool, cotton) for specific tips.')

  // 6. off-topic and out of scope
  if (!clothes && has(/\b(weather|capital of|who (is|was|won)|cricket|score|news|stock|bitcoin|crypto|recipe|poem|song|movie|homework|python|javascript|code|translate|math|joke|funny|riddle)\b|\d+\s*[+*/x]\s*\d+/)) {
    if (has(/joke|funny|riddle/)) return A("Why did the scarecrow win an award? He was outstanding in his field. I'm much better at outfits than jokes, so shall we find you one?", { follow: PROMPTS.slice(0, 3) })
    if (has(/weather/)) return A("I can't check live weather, but tell me where you're headed or the temperature and I'll suggest the right layers.", { follow: ['Suggest an outfit for winter', 'Suggest an outfit for monsoon'] })
    return A("That's outside what I can help with. I'm a fashion stylist, so ask me about clothes, outfits, sizing or your collections.", { follow: PROMPTS.slice(0, 3) })
  }
  const oos = OOS.test(t)
  if (oos && !clothes) return A("Fyndd is **clothing only**, so I can't show footwear, watches or accessories. I can still style the clothes around them: tell me the occasion and I'll build the outfit.", { follow: ['Suggest an outfit for a wedding', 'Smart casual look for office, men'] })
  if (oos) note += 'Quick note: Fyndd is clothing only, so I can only show the clothes. '

  // 7. compare / describe / alternatives
  if (lastIds.length > 1 && has(/\b(which|what)\b.*\b(best|better|worth|value|pick|choose|recommend)\b|\bbest value\b|\bcompare\b|\byour (favou?rite|pick)\b|\bpick one\b/)) {
    const L = lastIds.map(P); const sc = (p: Product) => p.rating * 20 + disc(p)
    const best = [...L].sort((a, b) => sc(b) - sc(a))[0]; const cheap = [...L].sort((a, b) => a.price - b.price)[0]; const rated = [...L].sort((a, b) => b.rating - a.rating)[0]
    return A(`My pick is **${best.name}**: ${best.rating}★ at ${inr(best.price)} (${disc(best)}% off), the best mix of rating and saving. ${cheap.id !== best.id ? `If budget matters most, **${cheap.name}** is cheapest at ${inr(cheap.price)}. ` : ''}${rated.id !== best.id ? `**${rated.name}** has the top rating (${rated.rating}★). ` : ''}Tap the scale icon on any card to compare specs side by side.`, { ids: [best.id, ...L.filter(p => p.id !== best.id).map(p => p.id)], meta: last?.meta })
  }
  if (has(/\b(alternative|alternatives|similar|instead|something like|like this)\b/) && (ref || lastIds[0])) {
    const base = ref ?? P(lastIds[0])
    const alts = PRODUCTS.filter(p => p.cat === base.cat && p.id !== base.id && (p.for === 'unisex' || base.for === 'unisex' || p.for === base.for)).sort((a, b) => Math.abs(a.price - base.price) - Math.abs(b.price - base.price)).slice(0, 4)
    return A(alts.length ? `Closest alternatives to **${base.name}** (${inr(base.price)}), ranked by price, from ${new Set(alts.map(a => a.brand)).size} brand${new Set(alts.map(a => a.brand)).size > 1 ? 's' : ''}:` : `I don't have a close alternative to **${base.name}** yet.`, { ids: alts.map(a => a.id), meta: { cats: [base.cat] }, follow: chips({}, alts.map(a => a.id)) })
  }
  if (ref && (ordM || named) && !has(/\b(add|save|put)\b/)) return A(`**${ref.name}** by ${ref.brand}: ${inr(ref.price)} (${disc(ref)}% off MRP ${inr(ref.mrp)}), rated ${ref.rating}★ from ${ref.reviews} reviews. ${ref.fabric}, ${ref.fit.toLowerCase()} fit, in ${ref.colors.join(', ')}. ${STYLE[ref.cat]} Open it for sizes and delivery.`, { ids: [ref.id], meta: last?.meta, follow: ['Show alternatives to this', 'Which one is the best value?'] })

  // 8. gifts
  if (has(/\b(gift|gifts|present|surprise)\b/)) {
    const res = search({ ...f0, sort: f0.sort ?? 'rating' }).slice(0, 4)
    if (!res.length) return A(`Nothing fits that budget. Our lowest price is ${inr(Math.min(...PRODUCTS.map(p => p.price)))}; try a slightly higher one.`, { follow: ['Gift ideas for my mom under ₹3,000'] })
    return A(`Top-rated gift picks${f0.who ? ` for ${f0.who}` : ''}${f0.max ? ` under ${inr(f0.max)}` : ''}. Clothes make great gifts when you know the size; if not, go for relaxed or oversized fits.`, { ids: res.map(p => p.id), meta: { ...f0, cats: undefined, q: undefined }, follow: ['What size should I get?', ...chips(f0, res.map(p => p.id)).slice(1, 3)] })
  }

  // 9. looks, refinement, search
  const mods = !!(f0.colors || f0.max !== undefined || f0.min !== undefined || f0.who || f0.sort)
  const rw = has(/\b(more|another|else|different|cheaper|pricier|costlier|sasta|lower)\b/)
  let f: Filter = f0; let lookOcc = !hasTopic(f0) ? occ : undefined
  if (!hasTopic(f0) && !occ) {
    if (last?.meta && (mods || rw)) {
      f = { ...last.meta, ...f0 }
      const L = lastIds.map(P); const tot = L.reduce((s, p) => s + p.price, 0)
      if (f0.max === undefined && has(/\b(cheaper|sasta|lower)\b/) && L.length) f.max = Math.floor(f.occ ? tot * 0.8 : (tot / L.length) * 0.8)
      if (f0.min === undefined && has(/\b(pricier|costlier)\b/) && L.length) { if (f.occ) f.max = Math.ceil(tot * 1.4); else f.min = Math.ceil((tot / L.length) * 1.15) }
      if (has(/\b(more|another|else|different)\b/)) f.skip = [...(f.skip ?? []), ...lastIds]
      lookOcc = f.occ
    } else if (rw && !mods) return A('Happy to refine, but I need something to refine first. What are you looking for?', { follow: PROMPTS.slice(0, 3) })
  }
  if (lookOcc) {
    const { out, sum } = buildLook(lookOcc, f)
    if (out.length < 2) return A(f.skip ? "That's everything I have for this look. Want to loosen the budget or try another occasion?" : `That budget is tight for a full ${OCC[lookOcc].label.toLowerCase()} look. Try a little higher, or ask for single pieces.`, { follow: PROMPTS.slice(0, 3) })
    return A(`${OCC[lookOcc].tip} Here's a ${out.length}-piece look${f.who ? ` for ${f.who}` : ''}${f.colors ? ` in ${f.colors.join('/')} where possible` : ''}: total **${inr(sum)}**${f.max ? ` (within your ${inr(f.max)} budget)` : ''}.`, { ids: out.map(p => p.id), meta: { ...f, cats: undefined, q: undefined, occ: lookOcc }, follow: ['Save this look as a collection', 'Show cheaper options', 'Show more', 'Only in black'].filter(c => !(c === 'Only in black' && f.colors)).slice(0, 4) })
  }
  if (hasTopic(f) || mods) {
    const yn = has(/^(do you|have you|is there|are there|got any|do u)\b/)
    let res = search(f); let relaxed = ''
    if (!res.length && f.max !== undefined && f.max < Math.min(...PRODUCTS.filter(p => matches(p, { ...f, max: undefined })).map(p => p.price))) {
      const c = search({ ...f, max: undefined, sort: 'cheap' }).slice(0, 3)
      if (c.length) return A(`Nothing is that low. The most affordable ${hasTopic(f) ? 'match' : 'piece'} is **${c[0].name}** at ${inr(c[0].price)}. Closest options:`, { ids: c.map(p => p.id), meta: { ...f, max: undefined }, follow: chips(f, c.map(p => p.id)) })
    }
    if (!res.length && !f.skip) for (const [label, keys] of [['fabric and fit', ['fab', 'fit']], ['colour', ['colors']], ['budget', ['max', 'min']], ['gender filter', ['who']]] as [string, (keyof Filter)[]][]) {
      const g: Filter = { ...f }; keys.forEach(k => delete g[k]); res = search(g)
      if (res.length) { relaxed = label; f = g; break }
    }
    if (!res.length) return A(f.skip ? "That's everything I have matching that. Want to loosen the budget or try another style?" : "I couldn't find that combination. Try fewer filters, or ask for an occasion like “outfit for a wedding”.", { follow: PROMPTS.slice(0, 3) })
    const n = res.length; const d = describe(f)
    return A(`${yn ? (relaxed ? 'Not exactly, ' : 'Yes! ') : ''}${relaxed ? `I couldn't match that exactly, so I loosened the ${relaxed}. ` : ''}${pick([`Here ${n === 1 ? 'is the one match' : `are ${Math.min(n, 4)} picks`}`, `I found ${n} option${n > 1 ? 's' : ''}`, n === 1 ? 'This one fits' : 'These fit'])}${d ? ` ${d}` : ''}${n > 4 ? ` (+${n - 4} more, say “show more”)` : ''}.`, { ids: res.slice(0, 4).map(p => p.id), meta: f, follow: chips(f, res.slice(0, 4).map(p => p.id)) })
  }
  if (has(/\b(everything|anything|all|browse|catalog|catalogue|trending|popular|new arrivals|surprise me|recommend|suggest)\b/)) {
    const res = search({ sort: 'rating' }).slice(0, 4)
    return A('Trending picks right now, by rating:', { ids: res.map(p => p.id), meta: { sort: 'rating' }, follow: chips({}, res.map(p => p.id)) })
  }
  return A(pick(["I'm not sure I got that. I'm best with clothes: try a type, a colour, a budget or an occasion.", "Hmm, that one lost me. Tell me what you're shopping for, like “linen shirts under ₹1,500”.", "I didn't quite catch that. Ask me for an outfit, a gift idea, a size or a piece by budget."]), { follow: PROMPTS.slice(0, 3) })
}
