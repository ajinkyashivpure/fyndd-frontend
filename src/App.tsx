import { useState } from 'react'
import { Home, Layers, Users, Heart, LogOut, Lock, Globe, EyeOff, Plus, X, Copy, Trash2, RotateCcw, Sparkles, Scale } from 'lucide-react'
import { useS, canView } from './store'
import { PRODUCTS, CATS, type Product, type Collection, type Privacy, type User } from './data'
import { inr, PM, btn, red, input, Img } from './ui'
import Assistant from './Assistant'
import Detail from './Detail'
import Compare from './Compare'

const ICON = { public: Globe, private: Lock, hidden: EyeOff }
const total = (c: Collection) => c.items.reduce((s, i) => s + (PM[i]?.price ?? 0), 0)

function Badge({ p }: { p: Privacy }) {
  const I = ICON[p]
  return <span className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-red-600"><I size={12} />{p}</span>
}

function Tile({ p }: { p: Product }) {
  const { wish, wishToggle, pick, openProd, compare, toggleCompare } = useS()
  return (
    <div className="border border-neutral-200">
      <div className="aspect-[4/5] relative cursor-pointer" onClick={() => openProd(p.id)}>
        <Img p={p} className="w-full h-full" />
        <button aria-label="Wishlist" onClick={e => { e.stopPropagation(); wishToggle(p.id) }} className="absolute top-2 right-2 bg-white p-1.5">
          <Heart size={16} className={wish.includes(p.id) ? 'fill-red-600 text-red-600' : 'text-black'} />
        </button>
      </div>
      <div className="p-3">
        <div className="text-xs text-neutral-500">{p.brand}</div>
        <button className="text-sm font-medium truncate block w-full text-left" onClick={() => openProd(p.id)}>{p.name}</button>
        <div className="text-sm mt-1"><b>{inr(p.price)}</b> <s className="text-neutral-400">{inr(p.mrp)}</s> <span className="text-red-600">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></div>
        <div className="flex gap-2 mt-3">
          <button className={btn + ' flex-1'} onClick={() => pick(p.id)}>Add to collection</button>
          <button title="Compare" aria-label="Compare" className={`border px-2 ${compare.includes(p.id) ? 'bg-red-600 text-white border-red-600' : 'border-black'}`} onClick={() => toggleCompare(p.id)}><Scale size={16} /></button>
        </div>
      </div>
    </div>
  )
}

function Picker() {
  const { picking, pick, cols, me, add, create } = useS()
  const [n, setN] = useState(''); const [pv, setPv] = useState<Privacy>('private')
  if (!picking) return null
  const mine = cols.filter(c => c.owner === me)
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => pick(null)}>
      <div className="bg-white w-[420px] max-w-[92vw] p-5" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between mb-3"><b>Add “{PM[picking].name}” to…</b><button onClick={() => pick(null)}><X size={18} /></button></div>
        <div className="max-h-56 overflow-auto divide-y divide-neutral-200 border border-neutral-200">
          {mine.length === 0 && <div className="p-4 text-sm text-neutral-500">No collections yet — create one below.</div>}
          {mine.map(c => (
            <button key={c.id} className="w-full flex justify-between items-center p-3 text-sm hover:bg-neutral-100" onClick={() => { add(c.id, picking); pick(null) }}>
              <span>{c.name} <span className="text-neutral-400">({c.items.length}{c.items.includes(picking) ? ' · added' : ''})</span></span><Badge p={c.privacy} />
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-4">
          <input className={input} placeholder="New collection name" value={n} onChange={e => setN(e.target.value)} />
          <select className="border border-neutral-300 text-sm px-2" value={pv} onChange={e => setPv(e.target.value as Privacy)}>
            <option value="public">Public</option><option value="private">Private</option><option value="hidden">Hidden</option>
          </select>
        </div>
        <button className={red + ' w-full mt-2 disabled:opacity-40'} disabled={!n.trim()} onClick={() => { create(n.trim(), pv, picking); pick(null) }}>Create & add</button>
      </div>
    </div>
  )
}

function Discover({ open }: { open: (u: string) => void }) {
  const { cols, me, rel, users, copy } = useS()
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [sort, setSort] = useState('pop')
  let list = PRODUCTS.filter(p => (cat === 'All' || p.cat === cat) && (p.name + p.brand).toLowerCase().includes(q.toLowerCase()))
  if (sort === 'lo') list = [...list].sort((a, b) => a.price - b.price)
  if (sort === 'hi') list = [...list].sort((a, b) => b.price - a.price)
  const feed = cols.filter(c => c.owner !== me && c.privacy === 'public').sort((a, b) => b.updated - a.updated)
  const owner = (c: Collection) => users.find(u => u.id === c.owner)!
  return (
    <div className="space-y-8">
      <div className="flex gap-2 flex-wrap">
        <input className={input + ' max-w-md'} placeholder="Search jeans, kurtas, jackets, brands…" value={q} onChange={e => setQ(e.target.value)} />
        <select className="border border-neutral-300 text-sm px-2" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="pop">Popular</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option>
        </select>
      </div>
      <div className="flex gap-2 flex-wrap">
        {['All', ...CATS].map(c => <button key={c} onClick={() => setCat(c)} className={`px-3 py-1 text-sm border ${cat === c ? 'bg-red-600 text-white border-red-600' : 'border-neutral-300'}`}>{c}</button>)}
      </div>
      {list.length === 0 ? <p className="text-neutral-500">No products match “{q}”.</p> :
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{list.map(p => <Tile key={p.id} p={p} />)}</div>}
      <section>
        <h2 className="text-lg font-semibold mb-3">Trending public collections</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {feed.map(c => (
            <div key={c.id} className="border border-neutral-200 p-4">
              <div className="flex justify-between"><b>{c.name}</b><Badge p={c.privacy} /></div>
              <button className="text-sm text-red-600" onClick={() => open(c.owner)}>@{owner(c).username}</button>
              <div className="text-xs text-neutral-500 mt-1">{c.items.length} products · {inr(total(c))}</div>
              <div className="text-xs mt-2 text-neutral-700">{c.items.slice(0, 3).map(i => PM[i].name).join(' · ')}</div>
              <button className={btn + ' mt-3 text-xs'} onClick={() => copy(c.id)}><Copy size={12} className="inline mr-1" />Copy to mine</button>
            </div>
          ))}
        </div>
        {rel === undefined && null}
      </section>
    </div>
  )
}

function ColBody({ c, mine }: { c: Collection; mine: boolean }) {
  const { removeItem, pick } = useS()
  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-3">
      {c.items.map(i => (
        <div key={i} className="relative border border-neutral-200 bg-white">
          <Img p={PM[i]} className="w-full aspect-[4/5]" />
          <div className="p-1 text-[10px] leading-tight"><div className="truncate">{PM[i].name}</div><b>{inr(PM[i].price)}</b></div>
          {mine && <button aria-label="Remove" className="absolute top-1 right-1 bg-white p-0.5" onClick={() => removeItem(c.id, i)}><X size={12} /></button>}
        </div>
      ))}
      {c.items.length === 0 && <p className="col-span-full text-sm text-neutral-500">Empty. Add products from Home.{pick && null}</p>}
    </div>
  )
}

function MyCollections() {
  const { cols, me, create, setPrivacy, del, copy } = useS()
  const [tab, setTab] = useState<'all' | Privacy>('all'); const [n, setN] = useState(''); const [pv, setPv] = useState<Privacy>('private')
  const mine = cols.filter(c => c.owner === me && (tab === 'all' || c.privacy === tab))
  return (
    <div className="space-y-5">
      <div className="flex gap-2 flex-wrap items-center border border-neutral-200 p-3">
        <input className={input + ' max-w-xs'} placeholder="New collection (e.g. Dream Sneakers)" value={n} onChange={e => setN(e.target.value)} />
        <select className="border border-neutral-300 text-sm px-2 py-2" value={pv} onChange={e => setPv(e.target.value as Privacy)}>
          <option value="public">Public</option><option value="private">Private (friends)</option><option value="hidden">Hidden (only me)</option>
        </select>
        <button className={red} disabled={!n.trim()} onClick={() => { create(n.trim(), pv); setN('') }}><Plus size={14} className="inline mr-1" />Create collection</button>
      </div>
      <div className="flex gap-2">{(['all', 'public', 'private', 'hidden'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`px-3 py-1 text-sm capitalize border ${tab === t ? 'bg-black text-white border-black' : 'border-neutral-300'}`}>{t}</button>)}</div>
      {mine.length === 0 && <p className="text-neutral-500">Nothing here yet.</p>}
      {mine.map(c => (
        <div key={c.id} className="border border-neutral-200 p-4">
          <div className="flex flex-wrap justify-between gap-2 items-center">
            <div><b>{c.name}</b> <Badge p={c.privacy} /><div className="text-xs text-neutral-500">{c.items.length} products · {inr(total(c))} · updated {new Date(c.updated).toLocaleDateString()}</div></div>
            <div className="flex gap-2 items-center">
              <select className="border border-neutral-300 text-xs px-2 py-1" value={c.privacy} onChange={e => setPrivacy(c.id, e.target.value as Privacy)}>
                <option value="public">Public</option><option value="private">Private</option><option value="hidden">Hidden</option>
              </select>
              <button title="Duplicate" onClick={() => copy(c.id)}><Copy size={16} /></button>
              <button title="Delete" onClick={() => confirm(`Delete “${c.name}”?`) && del(c.id)}><Trash2 size={16} className="text-red-600" /></button>
            </div>
          </div>
          <ColBody c={c} mine />
        </div>
      ))}
    </div>
  )
}

function RelBtn({ u }: { u: User }) {
  const { rel, setRel, say } = useS(); const r = rel[u.id] ?? 'none'
  if (r === 'none') return <button className={red} onClick={() => { setRel(u.id, 'sent'); say('Friend request sent') }}>Add friend</button>
  if (r === 'sent') return <button className={btn} onClick={() => setRel(u.id, 'none')}>Cancel request</button>
  if (r === 'received') return <span className="flex gap-2"><button className={red} onClick={() => setRel(u.id, 'friends')}>Accept</button><button className={btn} onClick={() => setRel(u.id, 'none')}>Reject</button></span>
  return <button className={btn} onClick={() => confirm('Remove friend?') && setRel(u.id, 'none')}>Friends ✓ Remove</button>
}

function Profile({ uid }: { uid: string }) {
  const { users, cols, me, rel, copy } = useS()
  const u = users.find(x => x.id === uid)!
  const list = cols.filter(c => c.owner === uid && c.privacy !== 'hidden')
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
        <div><div className="text-2xl font-bold">{u.name}</div><div className="text-red-600">@{u.username}</div><div className="text-sm text-neutral-500">{u.bio}</div></div>
        {uid !== me && <RelBtn u={u} />}
      </div>
      {list.map(c => (
        <div key={c.id} className="border border-neutral-200 p-4">
          <div className="flex justify-between"><b>{c.name}</b><Badge p={c.privacy} /></div>
          {canView(c, me, rel) ? <>
            <div className="text-xs text-neutral-500">{c.items.length} products · {inr(total(c))}</div>
            <ColBody c={c} mine={false} />
            {c.privacy === 'public' && uid !== me && <button className={btn + ' mt-3 text-xs'} onClick={() => copy(c.id)}>Copy to mine</button>}
          </> : <p className="text-sm text-neutral-500 mt-2"><Lock size={14} className="inline mr-1" />Private — become friends to view {c.items.length} products.</p>}
        </div>
      ))}
    </div>
  )
}

function Friends({ open }: { open: (u: string) => void }) {
  const { users, me, rel, setRel } = useS(); const [q, setQ] = useState('')
  const others = users.filter(u => u.id !== me)
  const found = q ? others.filter(u => (u.username + u.name).toLowerCase().includes(q.toLowerCase())) : []
  const by = (r: string) => others.filter(u => rel[u.id] === r)
  const Row = ({ u, extra }: { u: User; extra?: React.ReactNode }) => (
    <div className="flex justify-between items-center py-2 border-b border-neutral-100">
      <button onClick={() => open(u.id)} className="text-left"><b>{u.name}</b> <span className="text-red-600 text-sm">@{u.username}</span></button>
      <span className="flex gap-2 items-center">{extra}<RelBtn u={u} /></span>
    </div>
  )
  return (
    <div className="space-y-6">
      <input className={input + ' max-w-md'} placeholder="Search by username or name" value={q} onChange={e => setQ(e.target.value)} />
      {q && (found.length ? found.map(u => <Row key={u.id} u={u} />) : <p className="text-neutral-500">No users found.</p>)}
      <section><h3 className="font-semibold">Requests received ({by('received').length})</h3>{by('received').map(u => <Row key={u.id} u={u} />)}</section>
      <section><h3 className="font-semibold">Requests sent ({by('sent').length})</h3>
        {by('sent').map(u => <Row key={u.id} u={u} extra={<button className="text-xs underline" onClick={() => setRel(u.id, 'friends')}>Simulate their acceptance</button>} />)}</section>
      <section><h3 className="font-semibold">Friends ({by('friends').length})</h3>{by('friends').map(u => <Row key={u.id} u={u} />)}</section>
    </div>
  )
}

function Wishlist() {
  const { wish } = useS()
  return wish.length ? <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{wish.map(i => <Tile key={i} p={PM[i]} />)}</div> : <p className="text-neutral-500">Your wishlist is empty. Tap the heart on any product.</p>
}

function Auth() {
  const { register, login } = useS()
  const [reg, setReg] = useState(false); const [f, setF] = useState({ username: '', name: '', email: '', pw: '' }); const [err, setErr] = useState('')
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="bg-black text-white flex flex-col justify-center p-12"><div className="text-6xl font-black">Fyndd<span className="text-red-600">.</span></div><p className="mt-4 text-neutral-300">Shop in collections. Share with friends. Keep secrets secret.</p></div>
      <div className="flex items-center justify-center p-8"><div className="w-full max-w-sm space-y-3">
        <h1 className="text-xl font-bold">{reg ? 'Create your account' : 'Welcome back'}</h1>
        {!reg && <p className="text-xs text-neutral-500">Demo login: admin@fyndd.com / fynddadmin</p>}
        {reg && <><input className={input} placeholder="Username (unique)" value={f.username} onChange={set('username')} /><input className={input} placeholder="Display name" value={f.name} onChange={set('name')} /></>}
        <input className={input} placeholder="Email" value={f.email} onChange={set('email')} />
        <input className={input} type="password" placeholder="Password (6+ chars)" value={f.pw} onChange={set('pw')} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className={red + ' w-full'} onClick={() => setErr((reg ? register(f) : login(f.email, f.pw)) ?? '')}>{reg ? 'Register' : 'Log in'}</button>
        <button className="text-sm underline" onClick={() => { setReg(!reg); setErr('') }}>{reg ? 'Have an account? Log in' : 'New here? Register'}</button>
      </div></div>
    </div>
  )
}

const NAV = [['home', 'Home', Home], ['cols', 'My Collections', Layers], ['friends', 'Friends', Users], ['ai', 'AI Assistant', Sparkles], ['wish', 'Wishlist', Heart], ['compare', 'Compare', Scale]] as const

export default function App() {
  const { me, users, logout, toast, reset, prod, openProd } = useS()
  const [page, setPage] = useState<string>('home'); const [prof, setProf] = useState<string | null>(null)
  if (!me) return <Auth />
  const user = users.find(u => u.id === me)!
  const go = (k: string) => { setPage(k); setProf(null); openProd(null) }
  const open = (u: string) => { openProd(null); setProf(u) }
  return (
    <div className="min-h-screen md:flex">
      <aside className="md:w-56 bg-black text-white p-4 flex md:flex-col gap-1 overflow-x-auto md:min-h-screen">
        <div className="text-2xl font-black mb-4 hidden md:block">Fyndd<span className="text-red-600">.</span></div>
        {NAV.map(([k, l, I]) => <button key={k} onClick={() => go(k)} className={`flex items-center gap-2 px-3 py-2 text-sm text-left whitespace-nowrap ${page === k && !prof && !prod ? 'bg-red-600' : 'hover:bg-neutral-800'}`}><I size={16} />{l}</button>)}
        <div className="md:mt-auto text-xs text-neutral-400 hidden md:block px-3">@{user.username}</div>
        <button onClick={() => confirm('Reset all demo data?') && reset()} className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-400 hover:text-white"><RotateCcw size={14} />Reset demo</button>
        <button onClick={logout} className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-400 hover:text-white"><LogOut size={14} />Log out</button>
      </aside>
      <main className="flex-1 p-6 max-w-6xl">
        <h1 className="text-2xl font-bold mb-5">{prod ? 'Product' : prof ? 'Profile' : page === 'home' ? `Hi ${user.name.split(' ')[0]}, discover` : NAV.find(n => n[0] === page)![1]}</h1>
        {prod ? <Detail key={prod} pid={prod} /> : prof ? <Profile uid={prof} /> : page === 'ai' ? <Assistant /> : page === 'compare' ? <Compare /> : page === 'home' ? <Discover open={open} /> : page === 'cols' ? <MyCollections /> : page === 'friends' ? <Friends open={open} /> : <Wishlist />}
      </main>
      <Picker />
      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-black text-white border-l-4 border-red-600 px-4 py-2 text-sm z-50">{toast}</div>}
    </div>
  )
}
