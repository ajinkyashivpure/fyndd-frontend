import { useS } from './store'
import { specsOf } from './data'
import { PM, inr, btn, red, Img } from './ui'

export default function Compare() {
  const { compare, toggleCompare, pick, openProd } = useS()
  const items = compare.map(i => PM[i])
  if (items.length < 2) return <p className="text-neutral-500">Pick 2–3 products with the scale icon on any product ({items.length}/3 selected).</p>
  const keys = [...new Set(items.flatMap(p => Object.keys(specsOf(p))))]
  const minPrice = Math.min(...items.map(p => p.price)); const maxRating = Math.max(...items.map(p => p.rating))
  const Row = ({ label, vals, best }: { label: string; vals: string[]; best?: (i: number) => boolean }) => (
    <tr className={new Set(vals).size > 1 ? 'bg-red-50' : ''}>
      <td className="p-3 text-neutral-500 text-sm">{label}</td>
      {vals.map((v, i) => <td key={i} className={`p-3 text-sm ${best?.(i) ? 'text-red-600 font-bold' : ''}`}>{v}</td>)}
    </tr>
  )
  return (
    <div className="overflow-x-auto">
      <table className="w-full border border-neutral-200 min-w-[640px]">
        <thead><tr><th className="w-32" />{items.map(p => (
          <th key={p.id} className="p-3 text-left align-top font-normal w-1/3">
            <button onClick={() => openProd(p.id)}><Img p={p} className="w-full aspect-[4/5]" /></button>
            <div className="font-semibold mt-2">{p.name}</div>
            <div className="flex gap-2 mt-2"><button className={red + ' text-xs'} onClick={() => pick(p.id)}>Add to collection</button><button className={btn + ' text-xs'} onClick={() => toggleCompare(p.id)}>Remove</button></div>
          </th>))}</tr></thead>
        <tbody>
          <Row label="Brand" vals={items.map(p => p.brand)} />
          <Row label="Price" vals={items.map(p => inr(p.price))} best={i => items[i].price === minPrice} />
          <Row label="Discount" vals={items.map(p => Math.round((1 - p.price / p.mrp) * 100) + '% off')} />
          <Row label="Rating" vals={items.map(p => p.rating + ' ★')} best={i => items[i].rating === maxRating} />
          {keys.filter(k => k !== 'Brand').map(k => <Row key={k} label={k} vals={items.map(p => specsOf(p)[k] ?? '—')} />)}
        </tbody>
      </table>
      <p className="text-xs text-neutral-500 mt-2">Red text marks the best price and rating. Shaded rows differ between products.</p>
    </div>
  )
}
