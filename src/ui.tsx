import { useState } from 'react'
import { Star } from 'lucide-react'
import { useS } from './store'
import { PRODUCTS, type Product } from './data'
import { IMAGES } from './images'

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const PM = Object.fromEntries(PRODUCTS.map(p => [p.id, p])) as Record<string, Product>
export const btn = 'px-4 py-2 text-sm font-medium border border-black hover:bg-black hover:text-white transition'
export const red = 'px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition'
export const input = 'border border-neutral-300 px-3 py-2 text-sm w-full focus:outline-none focus:border-red-600'

export function Img({ p, n = 0, className = '' }: { p: Product; n?: number; className?: string }) {
  const [bad, setBad] = useState(false)
  const list = (IMAGES[p.id] ?? []).filter(Boolean)
  const src = list[n] || list[0]
  if (!src || bad) return (
    <div className={`bg-neutral-100 border border-dashed border-neutral-300 text-neutral-500 flex flex-col items-center justify-center text-center text-[10px] p-2 ${className}`}>
      <span className="font-black text-xl text-black">{p.id.toUpperCase()}<span className="text-red-600">.</span></span>
      <span className="leading-tight">{p.name}</span><span>add image in images.ts</span>
    </div>
  )
  return <img src={src} alt={p.name} loading="lazy" onError={() => setBad(true)} className={`object-cover bg-neutral-100 ${className}`} />
}
export const Stars = ({ r }: { r: number }) => <span className="inline-flex items-center gap-1 text-sm"><Star size={14} className="fill-red-600 text-red-600" />{r}</span>

export function Mini({ p }: { p: Product }) {
  const openProd = useS(s => s.openProd)
  return (
    <button onClick={() => openProd(p.id)} className="text-left border border-neutral-200 w-36 shrink-0 bg-white">
      <Img p={p} className="w-full aspect-[4/5]" />
      <div className="p-2 text-xs"><div className="truncate font-medium">{p.name}</div><div>{inr(p.price)}</div></div>
    </button>
  )
}
