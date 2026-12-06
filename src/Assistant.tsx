import { useEffect, useRef, useState } from 'react'
import { Plus, Send } from 'lucide-react'
import { useS } from './store'
import { reply, PROMPTS, type Msg } from './assistantEngine'
import { Mini, PM, btn, red, input } from './ui'

const safe = (s: string) => ((s.match(/\*\*/g)?.length ?? 0) % 2 ? s.slice(0, s.lastIndexOf('**')) : s)
const Rich = ({ t }: { t: string }) => <span className="whitespace-pre-line">{t.split(/(\*\*[^*]+\*\*)/g).map((s, i) => (s.startsWith('**') ? <b key={i}>{s.slice(2, -2)}</b> : s))}</span>

export default function Assistant() {
  const { chat, setChat } = useS()
  const [typing, setTyping] = useState(false); const [text, setText] = useState('')
  const [stream, setStream] = useState<{ i: number; n: number } | null>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [chat, typing, stream])
  useEffect(() => {
    if (!stream) return
    const m = chat[stream.i]
    if (!m || stream.n >= m.text.length) { setStream(null); return }
    const id = setTimeout(() => setStream({ i: stream.i, n: stream.n + 3 }), 20)
    return () => clearTimeout(id)
  }, [stream, chat])

  const send = (t: string) => {
    if (!t.trim() || typing || stream) return
    const s = useS.getState()
    const hist: Msg[] = [...s.chat, { role: 'user', text: t }]
    setChat(hist); setText(''); setTyping(true)
    const last = [...hist].reverse().find(m => m.role === 'ai' && (m.ids || m.meta))
    const r = reply(t, { mine: s.cols.filter(c => c.owner === s.me), last })
    setTimeout(() => {
      const st = useS.getState(); const act = r.act
      if (act?.k === 'create') st.create(act.name, 'private', act.ids)
      if (act?.k === 'add') act.ids.forEach(pid => st.add(act.cid, pid))
      const next = [...st.chat, r]
      st.setChat(next); setTyping(false); setStream({ i: next.length - 1, n: 0 })
    }, 600 + Math.min(1600, r.text.length * 9))
  }
  const chips = (list: string[]) => <div className="flex flex-wrap gap-2 mt-2">{list.map(c => <button key={c} onClick={() => send(c)} className="text-xs border border-neutral-300 bg-white px-3 py-1 hover:border-red-600 hover:text-red-600">{c}</button>)}</div>
  return (
    <div className="max-w-3xl flex flex-col h-[75vh]">
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-600" /><b>Fynn</b><span className="text-neutral-500">AI stylist · runs in your browser</span></span>
        <button className={btn + ' text-xs'} onClick={() => setChat([])}><Plus size={12} className="inline mr-1" />New chat</button>
      </div>
      <div className="flex-1 overflow-auto space-y-4 border border-neutral-200 p-4">
        {chat.length === 0 && <div className="bg-neutral-100 p-3 text-sm max-w-[85%]">Hi, I'm <b>Fynn</b>. Tell me an occasion, a budget or a piece you're after.{chips(PROMPTS)}</div>}
        {chat.map((m, i) => {
          const live = stream?.i === i
          return (
            <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
              <div className={`max-w-[85%] text-sm p-3 ${m.role === 'user' ? 'bg-black text-white' : 'bg-neutral-100'}`}>
                <Rich t={live ? safe(m.text.slice(0, stream!.n)) : m.text} />
                {!live && m.ids && <div className="flex gap-2 overflow-x-auto mt-3">{m.ids.map(id => <Mini key={id} p={PM[id]} />)}</div>}
                {!live && m.follow && i === chat.length - 1 && chips(m.follow)}
              </div>
            </div>
          )
        })}
        {typing && <div className="bg-neutral-100 inline-flex gap-1 p-3">{[0, 1, 2].map(d => <span key={d} className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: d * 120 + 'ms' }} />)}</div>}
        <div ref={end} />
      </div>
      <div className="flex gap-2 mt-3">
        <input className={input} placeholder="Ask Fynn about outfits, sizes, gifts, budgets…" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(text)} />
        <button className={red} onClick={() => send(text)}><Send size={16} /></button>
      </div>
    </div>
  )
}
