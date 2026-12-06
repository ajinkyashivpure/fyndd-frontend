import { useState } from 'react'
import { ArrowLeft, Heart, Scale, Share2, ShoppingBag, Truck } from 'lucide-react'
import { useS } from './store'
import { PRODUCTS, specsOf } from './data'
import { PM, inr, btn, red, Img, Stars, Mini } from './ui'
import { IMAGES } from './images'

const REVIEWS = [['Aarav K.', 5, 'Exactly as pictured, great build for the price.'], ['Sneha R.', 4, 'Comfortable and well finished. Delivery was quick.'], ['Imran S.', 4, 'Good value. Would buy again.']] as const

export default function Detail({ pid }: { pid: string }) {
  const { openProd, pick, wish, wishToggle, compare, toggleCompare, say } = useS()
  const p = PM[pid]; const [img, setImg] = useState(0); const [color, setColor] = useState(p.colors[0]); const [size, setSize] = useState('')
  const sizes = ['S', 'M', 'L', 'XL']
  const eta = new Date(Date.now() + 4 * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const same = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id)
  const alt = PRODUCTS.filter(x => x.brand !== p.brand && x.id !== p.id && Math.abs(x.price - p.price) < p.price * 0.5 && x.cat === p.cat)
  const more = PRODUCTS.filter(x => x.cat !== p.cat).sort((a, b) => b.rating - a.rating).slice(0, 6)
  const row = (title: string, list: typeof PRODUCTS) => list.length > 0 && <section><h3 className="font-semibold mb-2">{title}</h3><div className="flex gap-3 overflow-x-auto">{list.map(x => <Mini key={x.id} p={x} />)}</div></section>
  return (
    <div className="space-y-8">
      <button className="text-sm flex items-center gap-1" onClick={() => openProd(null)}><ArrowLeft size={14} />Back</button>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <Img p={p} n={img} className="w-full aspect-[4/5]" />
          <div className="flex gap-2 mt-2">{[0, 1, 2, 3].slice(0, Math.max(1, (IMAGES[p.id] ?? []).filter(Boolean).length)).map(n => <button key={n} onClick={() => setImg(n)} className={`w-16 border-2 ${img === n ? 'border-red-600' : 'border-transparent'}`}><Img p={p} n={n} className="w-full aspect-square" /></button>)}</div>
        </div>
        <div className="space-y-4">
          <div><div className="text-sm text-neutral-500">{p.brand} · {p.cat}</div><h2 className="text-2xl font-bold">{p.name}</h2>
            <div className="mt-1"><Stars r={p.rating} /> <span className="text-sm text-neutral-500">({p.reviews} reviews)</span></div></div>
          <div className="text-2xl font-bold">{inr(p.price)} <s className="text-base font-normal text-neutral-400">{inr(p.mrp)}</s> <span className="text-base text-red-600">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></div>
          <p className="text-sm text-neutral-700">{p.name} by {p.brand}. Made in {p.fabric.toLowerCase()} with a {p.fit.toLowerCase()} fit, designed for {p.for === 'unisex' ? 'everyone' : p.for}.</p>
          <div className="flex gap-2 items-center text-sm">Colour:{p.colors.map(c => <button key={c} onClick={() => setColor(c)} className={`px-3 py-1 border ${color === c ? 'bg-black text-white border-black' : 'border-neutral-300'}`}>{c}</button>)}</div>
          {sizes.length > 0 && <div className="flex gap-2 items-center text-sm flex-wrap">Size:{sizes.map(s => <button key={s} onClick={() => setSize(s)} className={`w-10 py-1 border ${size === s ? 'bg-red-600 text-white border-red-600' : 'border-neutral-300'}`}>{s}</button>)}</div>}
          <div className="text-sm flex items-center gap-2"><Truck size={16} className="text-red-600" />Delivery by {eta}</div>
          <div className="flex flex-wrap gap-2">
            <button className={red} onClick={() => pick(p.id)}>Add to collection</button>
            <button className={btn} onClick={() => say('Merchant link unavailable for this demo product')}><ShoppingBag size={14} className="inline mr-1" />Buy now</button>
            <button className={btn} onClick={() => wishToggle(p.id)}><Heart size={14} className={`inline mr-1 ${wish.includes(p.id) ? 'fill-red-600 text-red-600' : ''}`} />Wishlist</button>
            <button className={btn} onClick={() => toggleCompare(p.id)}><Scale size={14} className="inline mr-1" />{compare.includes(p.id) ? 'In compare' : 'Compare'}</button>
            <button className={btn} onClick={() => { navigator.clipboard?.writeText(location.href); say('Link copied') }}><Share2 size={14} className="inline mr-1" />Share</button>
          </div>
          <p className="text-xs text-neutral-500">Merchant: not available in demo data (no affiliate link).</p>
          <table className="w-full text-sm border border-neutral-200"><tbody>{Object.entries(specsOf(p)).map(([k, v]) => <tr key={k} className="border-b border-neutral-100"><td className="p-2 text-neutral-500 w-1/3">{k}</td><td className="p-2">{v}</td></tr>)}</tbody></table>
        </div>
      </div>
      <section><h3 className="font-semibold mb-2">Reviews</h3><div className="grid md:grid-cols-3 gap-3">{REVIEWS.map(([n, r, t]) => <div key={n} className="border border-neutral-200 p-3 text-sm"><b>{n}</b> <Stars r={r} /><p className="mt-1 text-neutral-700">{t}</p></div>)}</div></section>
      {row('Similar products', same)}
      {row('Alternative brands', alt)}
      {row('You may also like', more)}
    </div>
  )
}
