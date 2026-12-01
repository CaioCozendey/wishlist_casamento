import { useEffect, useState } from 'react'
import Site from './Site.jsx'
import Admin from './Admin.jsx'
import { carregarSite } from './db.js'

export default function App() {
  const [hash, setHash] = useState(location.hash)
  const [msg, setMsg] = useState('')
  const [site, setSite] = useState(null)
  const [erro, setErro] = useState(false)
  useEffect(() => {
    const f = () => setHash(location.hash)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => { carregarSite().then(setSite).catch(() => setErro(true)) }, [hash])
  const say = (m) => { setMsg(m); clearTimeout(say.t); say.t = setTimeout(() => setMsg(''), 2800) }
  const admin = hash === '#admin'
  return (
    <>
      {admin ? <Admin say={say} />
        : erro ? <p className="p-10 text-center text-muted">Não foi possível carregar a lista agora. Atualize a página.</p>
        : !site ? <p className="p-10 text-center text-muted">Carregando…</p>
        : <Site data={site} say={say} />}
      <div role="status" aria-live="polite"
        className={'fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-bg transition ' + (msg ? 'opacity-100' : 'pointer-events-none opacity-0')}>
        {msg}
      </div>
    </>
  )
}
