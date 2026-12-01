import { useEffect, useState } from 'react'
import { brl, okLink, okFoto, btn } from './util.js'
import { pixPayload } from './pix.js'
import { registrarContribuicao } from './db.js'

function Divider() {
  return (
    <svg viewBox="0 0 160 28" className="mx-auto h-7 w-40 text-rose" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 14h58M94 14h58" /><path d="M80 3v22M72 10h16" strokeWidth="2" /><circle cx="70" cy="14" r="1.5" /><circle cx="90" cy="14" r="1.5" />
    </svg>
  )
}

function Parte({ item, pix, onClose, say }) {
  const opts = [10, 4, 2].map((n) => ({ n, v: Math.max(1, Math.round(item.preco / n)) }))
  const [sel, setSel] = useState(opts[1].v)
  const [custom, setCustom] = useState('')
  const [etapa, setEtapa] = useState('valor')
  const [nome, setNome] = useState('')
  const [busy, setBusy] = useState(false)
  const valor = custom !== '' ? Math.round((parseFloat(custom.replace(',', '.')) || 0) * 100) / 100 : sel
  const payload = valor > 0 ? pixPayload({ chave: pix.chave, nome: pix.titular, cidade: pix.cidade, valor }) : ''
  const copia = async (txt, m) => {
    try { await navigator.clipboard.writeText(txt); say(m) } catch { say('Não foi possível copiar. Selecione o texto e copie.') }
  }
  const registrar = async () => {
    if (nome.trim().length < 2) return say('Informe seu nome.')
    setBusy(true)
    try { await registrarContribuicao(item.id, nome.trim(), valor); setEtapa('ok') }
    catch { say('Não foi possível registrar agora. Tente de novo.') }
    setBusy(false)
  }
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/50 sm:place-items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={'Pagar uma parte de ' + item.nome}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-bg p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-serif text-3xl">Pagar uma parte</h2>
        <p className="mt-1 text-muted">{item.nome}</p>

        {etapa === 'valor' && (<>
          <p className="mt-4 text-sm text-muted">1. Escolha quanto quer contribuir:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {opts.map((o) => (
              <button key={o.n} onClick={() => { setSel(o.v); setCustom('') }} aria-pressed={custom === '' && sel === o.v}
                className={'rounded-full border px-4 py-2 text-sm font-medium ' + (custom === '' && sel === o.v ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>
                {brl(o.v)}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-sm text-muted">Ou digite outro valor (R$)
            <input inputMode="decimal" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Ex.: 20"
              className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink" />
          </label>
          <div className="my-5 text-center">
            <div className="text-sm text-muted">Você vai enviar</div>
            <div className="font-serif text-5xl text-accent">{brl(valor)}</div>
          </div>
          <p className="text-sm text-muted">2. Faça o Pix:</p>
          <button disabled={!payload} onClick={() => copia(payload, 'Pix Copia e Cola copiado!')} className={btn + ' mt-2 w-full bg-accent text-accent-ink disabled:opacity-40'}>Copiar Pix Copia e Cola</button>
          <p className="mt-2 text-xs text-muted">No app do banco: Pix, “Pix Copia e Cola”. O valor já vem preenchido.</p>
          <div className="mt-3 rounded-xl border border-dashed border-line p-3 text-sm">
            <div className="text-muted">Ou use a chave ({pix.tipo.toLowerCase()}):</div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <code className="break-all font-medium">{pix.chave}</code>
              <button onClick={() => copia(pix.chave, 'Chave Pix copiada!')} className="shrink-0 font-bold text-accent underline">Copiar</button>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted">3. Depois de pagar, avise o casal:</p>
          <button disabled={!payload} onClick={() => setEtapa('registrar')} className={btn + ' mt-2 w-full border border-accent text-accent disabled:opacity-40'}>Já fiz o Pix</button>
        </>)}

        {etapa === 'registrar' && (<>
          <div className="my-5 text-center">
            <div className="text-sm text-muted">Contribuição</div>
            <div className="font-serif text-5xl text-accent">{brl(valor)}</div>
          </div>
          <label className="block text-sm text-muted">Seu nome
            <input value={nome} maxLength={80} onChange={(e) => setNome(e.target.value)} placeholder="Como aparece no seu Pix"
              className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink" />
          </label>
          <button disabled={busy} onClick={registrar} className={btn + ' mt-4 w-full bg-accent text-accent-ink disabled:opacity-40'}>{busy ? 'Registrando…' : 'Registrar minha contribuição'}</button>
          <button onClick={() => setEtapa('valor')} className="mt-3 w-full text-sm text-muted underline">Voltar</button>
        </>)}

        {etapa === 'ok' && (
          <p className="my-6 text-center font-serif text-2xl italic">Muito obrigado, {nome.trim().split(' ')[0]}! O casal vai confirmar o seu Pix. Que Deus abençoe você.</p>
        )}
        <button onClick={onClose} className={btn + ' mt-4 w-full border border-line bg-surface'}>Fechar</button>
      </div>
    </div>
  )
}

export default function Site({ data, say }) {
  const { config: c, itens } = data
  const [filtro, setFiltro] = useState('Todos')
  const [parte, setParte] = useState(null)
  const cats = ['Todos', ...new Set(itens.map((i) => i.cat))]
  const lista = itens.filter((i) => filtro === 'Todos' || i.cat === filtro)
  return (
    <main className="mx-auto max-w-5xl px-5">
      <header className="pb-12 pt-14 text-center">
        <Divider />
        <p className="mt-4 font-serif text-xl italic text-rose">Com a bênção de Deus e de nossas famílias</p>
        <h1 className="mt-3 font-serif text-[clamp(3.4rem,13vw,7rem)] font-medium italic leading-none">{c.nomes[0]} <span className="text-rose">&amp;</span> {c.nomes[1]}</h1>
        <p className="mx-auto mt-6 max-w-[48ch] text-lg text-muted">{c.mensagem}</p>
        <span className="mt-6 inline-block border-y border-rose/60 px-6 py-2 font-serif text-2xl">{c.data}</span>
        <p className="mx-auto mt-8 max-w-[40ch] font-serif text-xl italic text-muted">“O que Deus uniu, o homem não o separe.”<span className="block text-sm not-italic tracking-wide">Mateus 19,6</span></p>
      </header>

      <section aria-labelledby="lista-t">
        <div className="mb-8 mx-auto w-full max-w-3xl px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7A1426] via-[#92192E] to-[#5C0E1C] p-6 sm:p-8 text-white shadow-xl shadow-[#7A1426]/25 ring-1 ring-white/15">
            {/* Brilho decorativo de fundo */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

            <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                {/* Ícone de Pino */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                  <svg
                    className="h-6 w-6 text-rose-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>

                <div>
                  <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-rose-100">
                    Onde estamos
                  </span>
                  <h2 className="mt-1.5 text-lg font-bold tracking-tight sm:text-xl">
                    Rua Alexandre Assed, 48 — Bairro Cachoeiro
                  </h2>
                  <p className="mt-0.5 text-sm text-rose-100/90">
                    CEP 28180-000 • Cardoso Moreira - RJ
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 id="lista-t" className="font-serif text-4xl">Lista de presentes</h2>
          <span className="text-sm text-muted">{lista.length} {lista.length === 1 ? 'item' : 'itens'}</span>
        </div>
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
          {cats.map((k) => (
            <button key={k} aria-pressed={k === filtro} onClick={() => setFiltro(k)}
              className={'rounded-full border px-4 py-2 text-sm font-medium ' + (k === filtro ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>{k}</button>
          ))}
        </div>
        {lista.length === 0 && <p className="py-6 text-muted">Ainda não há presentes nesta lista.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((i) => (
            <article key={i.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="relative aspect-[4/3] bg-soft">
                {okFoto(i.foto)
                  ? <img src={i.foto} alt={i.nome} loading="lazy" className="h-full w-full object-cover" />
                  : <div className="grid h-full place-items-center text-6xl" aria-hidden="true">{i.emoji || '🎁'}</div>}
                <span className="absolute right-2 top-2 rounded-full bg-bg/95 px-2.5 py-1 text-xs font-semibold shadow-sm">{brl(i.preco)}</span>
              </div>
              <div className="p-4">
                <h3 className="font-serif text-2xl leading-tight">{i.nome}</h3>
                <div className="text-sm text-muted">{i.cat}</div>
                <div className="mt-4 grid gap-2">
                  {okLink(i.link) && <a href={i.link} target="_blank" rel="noopener noreferrer" className={btn + ' bg-accent text-center text-accent-ink'}>Comprar</a>}
                  <button onClick={() => setParte(i)} className={btn + ' border border-accent text-accent'}>Pagar uma parte</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="py-14 text-center text-muted">
        <Divider />
        <strong className="mt-4 block font-serif text-3xl font-medium italic text-ink">{c.nomes.join(' & ')}</strong>
        <p className="mt-2">Obrigado por fazer parte do nosso dia. Que Deus abençoe você e sua família.</p>
        <div className="mt-4"><a href="#admin" className="text-xs underline">Área do casal</a></div>
      </footer>
      {parte && <Parte item={parte} pix={c.pix} say={say} onClose={() => setParte(null)} />}
    </main>
  )
}
