import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Msg } from './assistantEngine'
import { USERS, COLS, REL, type User, type Collection, type Privacy, type Rel } from './data'

const id = () => Math.random().toString(36).slice(2, 9)
const upd = (cols: Collection[], cid: string, f: (c: Collection) => Partial<Collection>) =>
  cols.map(c => (c.id === cid ? { ...c, ...f(c), updated: Date.now() } : c))

type S = {
  me: string | null; users: User[]; cols: Collection[]; rel: Record<string, Rel>; wish: string[]
  picking: string | null; toast: string
  prod: string | null; compare: string[]; chat: Msg[]
  openProd: (p: string | null) => void; toggleCompare: (p: string) => void; setChat: (m: Msg[]) => void
  register: (u: { username: string; name: string; email: string; pw: string }) => string | null
  login: (email: string, pw: string) => string | null
  logout: () => void
  create: (name: string, privacy: Privacy, pid?: string | string[]) => void
  add: (cid: string, pid: string) => void
  removeItem: (cid: string, pid: string) => void
  setPrivacy: (cid: string, p: Privacy) => void
  del: (cid: string) => void
  copy: (cid: string) => void
  setRel: (uid: string, r: Rel) => void
  wishToggle: (pid: string) => void
  pick: (pid: string | null) => void
  say: (m: string) => void
  reset: () => void
}

export const useS = create<S>()(persist((set, get) => ({
  me: null, users: USERS, cols: COLS, rel: REL, wish: [], picking: null, toast: '', prod: null, compare: [], chat: [],
  register: ({ username, name, email, pw }) => {
    const s = get()
    if (!/^[a-z0-9_.]{3,20}$/i.test(username)) return 'Username: 3-20 letters, numbers, . or _'
    if (s.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return 'Username is taken'
    if (!/^\S+@\S+\.\S+$/.test(email)) return 'Enter a valid email'
    if (pw.length < 6) return 'Password needs 6+ characters'
    if (s.users.some(u => u.email === email)) return 'Email already registered'
    const user: User = { id: 'me' + id(), username, name: name || username, bio: 'New on Fyndd', email, pw }
    set({ users: [...s.users, user], me: user.id, rel: REL })
    return null
  },
  login: (email, pw) => {
    const u = get().users.find(x => x.email === email && x.pw === pw)
    if (!u) return 'Wrong email or password'
    set({ me: u.id })
    return null
  },
  logout: () => set({ me: null }),
  create: (name, privacy, pid) => {
    const me = get().me!
    set(s => ({ cols: [{ id: id(), owner: me, name, privacy, items: pid ? ([] as string[]).concat(pid) : [], updated: Date.now() }, ...s.cols] }))
    get().say(`Created “${name}”`)
  },
  add: (cid, pid) => {
    set(s => ({ cols: upd(s.cols, cid, c => ({ items: c.items.includes(pid) ? c.items : [...c.items, pid] })) }))
    get().say('Added to collection')
  },
  removeItem: (cid, pid) => set(s => ({ cols: upd(s.cols, cid, c => ({ items: c.items.filter(i => i !== pid) })) })),
  setPrivacy: (cid, p) => set(s => ({ cols: upd(s.cols, cid, () => ({ privacy: p })) })),
  del: cid => set(s => ({ cols: s.cols.filter(c => c.id !== cid) })),
  copy: cid => {
    const s = get(); const c = s.cols.find(x => x.id === cid)
    if (!c || !s.me) return
    set({ cols: [{ ...c, id: id(), owner: s.me, name: c.owner === s.me ? c.name + ' (copy)' : c.name, items: [...c.items], privacy: 'private', updated: Date.now() }, ...s.cols] })
    get().say('Copied to your collections (private)')
  },
  setRel: (uid, r) => set(s => ({ rel: { ...s.rel, [uid]: r } })),
  wishToggle: pid => set(s => ({ wish: s.wish.includes(pid) ? s.wish.filter(w => w !== pid) : [...s.wish, pid] })),
  openProd: p => set({ prod: p }),
  toggleCompare: p => {
    const c = get().compare
    if (c.includes(p)) return set({ compare: c.filter(x => x !== p) })
    if (c.length >= 3) return get().say('Compare up to 3 products')
    set({ compare: [...c, p] }); get().say('Added to compare')
  },
  setChat: m => set({ chat: m }),
  pick: pid => set({ picking: pid }),
  say: m => { set({ toast: m }); setTimeout(() => get().toast === m && set({ toast: '' }), 2200) },
  reset: () => { localStorage.removeItem('fyndd-v2'); location.reload() },
}), { name: 'fyndd-v2', partialize: s => ({ me: s.me, users: s.users, cols: s.cols, rel: s.rel, wish: s.wish, chat: s.chat, compare: s.compare }) }))

/** Privacy rule: owner sees all; hidden never leaks; public open; private needs accepted friendship. */
export const canView = (c: Collection, me: string | null, rel: Record<string, Rel>) =>
  c.owner === me ? true : c.privacy === 'hidden' ? false : c.privacy === 'public' ? true : rel[c.owner] === 'friends'
