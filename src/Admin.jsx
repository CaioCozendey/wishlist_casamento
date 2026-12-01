import { useCallback, useEffect, useState } from 'react'
import { brl, okLink, okFoto, btn, fotoParaDataUrl } from './util.js'
import { supabase } from './db.js'

const inp = 'mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink'
const quando = (t) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const soma = (cs, st) => cs.filter((c) => c.status === st).reduce((a, c) => a + Number(c.valor), 0)

function Field({ label, value, onChange, type = 'text', placeholder, autoComplete }) {
  return (
    <label className="block text-sm text-muted">{label}
      <input className={inp} type={type} step={type === 'number' ? '0.01' : undefined} autoComplete={autoComplete}
        value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function Centro({ titulo, children }) {
  return (
    <main className="mx-auto max-w-sm px-5 py-24">
      <h1 className="font-serif text-4xl">{titulo}</h1>
      <div className="mt-6 grid gap-4">{children}</div>
    </main>
  )
}

function Login({ say }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [busy, setBusy] = useState(false)
  const entrar = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) say('E-mail ou senha incorretos.')
    setBusy(false)
  }
  return (
    <main className="mx-auto max-w-sm px-5 py-24">
      <h1 className="font-serif text-4xl">Área do casal</h1>
      <form onSubmit={entrar} className="mt-6 grid gap-4">
        <Field label="E-mail" type="email" autoComplete="username" value={email} onChange={setEmail} />
        <Field label="Senha" type="password" autoComplete="current-password" value={senha} onChange={setSenha} />
        <button disabled={busy} className={btn + ' bg-accent text-accent-ink disabled:opacity-50'}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <a href="#" className="text-center text-sm text-muted underline">Voltar ao site</a>
      </form>
    </main>
  )
}

function Painel({ say }) {
  const [itens, setItens] = useState([])
  const [cs, setCs] = useState([])
  const [cfg, setCfg] = useState(null)
  const [aberto, setAberto] = useState(null)
  const [n, setN] = useState({ nome: '', cat: '', preco: '', link: '', foto: '' })

  const carregar = useCallback(async () => {
    const [p, c, k] = await Promise.all([
      supabase.from('presentes').select('*').order('id'),
      supabase.from('contribuicoes').select('*').order('criado_em', { ascending: false }),
      supabase.from('config').select('dados').eq('id', 1).maybeSingle(),
    ])
    if (p.error || c.error || k.error) return say('Erro ao carregar os dados.')
    setItens(p.data); setCs(c.data); setCfg(k.data?.dados)
  }, [])
  useEffect(() => { carregar() }, [])

  const run = async (q, ok) => { const { error } = await q; if (error) say('Não foi possível salvar: ' + error.message); else { if (ok) say(ok); carregar() } }
  const status = (id, st) => run(supabase.from('contribuicoes').update({ status: st }).eq('id', id), st === 'confirmado' ? 'Contribuição confirmada.' : 'Atualizado.')
  const excluirContrib = (id) => confirm('Excluir este registro?') && run(supabase.from('contribuicoes').delete().eq('id', id))
  const excluirPresente = (i) => confirm(`Remover “${i.nome}” e as contribuições dele?`) && run(supabase.from('presentes').delete().eq('id', i.id), 'Presente removido.')

  const escolherFoto = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { setN({ ...n, foto: await fotoParaDataUrl(f) }) } catch (er) { say(er.message) }
  }
  const add = async () => {
    if (!n.nome.trim() || !n.cat.trim()) return say('Informe o nome e a categoria.')
    const preco = parseFloat(n.preco)
    if (!(preco > 0)) return say('Informe o valor total do presente.')
    if (n.link && !okLink(n.link)) return say('O link da loja precisa começar com https://')
    await run(supabase.from('presentes').insert({ nome: n.nome.trim(), cat: n.cat.trim(), preco, link: n.link.trim() || null, foto: n.foto || null }), 'Presente adicionado.')
    setN({ nome: '', cat: '', preco: '', link: '', foto: '' })
  }
  const setC = (k, v) => setCfg((x) => ({ ...x, [k]: v }))
  const setP = (k, v) => setCfg((x) => ({ ...x, pix: { ...x.pix, [k]: v } }))
  const salvarCfg = () => run(supabase.from('config').upsert({ id: 1, dados: cfg }), 'Dados do site salvos.')

  const pendentes = cs.filter((c) => c.status === 'pendente')
  const nomeItem = (id) => itens.find((i) => i.id === id)?.nome || 'Presente removido'

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24">
      <header className="sticky top-0 z-10 -mx-5 mb-6 flex flex-wrap items-center justify-between gap-3 bg-bg/95 px-5 py-4 backdrop-blur">
        <h1 className="font-serif text-3xl">Área do casal</h1>
        <div className="flex gap-2">
          <a href="#" className={btn + ' border border-line bg-surface'}>Ver site</a>
          <button onClick={() => supabase.auth.signOut()} className={btn + ' border border-line'}>Sair</button>
        </div>
      </header>

      <section className="mb-8 rounded-2xl border border-accent/40 bg-surface p-5">
        <h2 className="mb-1 font-serif text-2xl">Aguardando confirmação ({pendentes.length})</h2>
        <p className="mb-3 text-sm text-muted">Confira no extrato do banco e confirme. Só as confirmadas entram na barra de progresso.</p>
        {pendentes.length === 0 && <p className="text-muted">Nenhuma contribuição pendente.</p>}
        <ul className="grid gap-2">
          {pendentes.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{c.nome} · {brl(c.valor)}</div>
                <div className="truncate text-sm text-muted">{nomeItem(c.presente_id)} · {quando(c.criado_em)}</div>
              </div>
              <button onClick={() => status(c.id, 'confirmado')} className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-accent-ink">Confirmar</button>
              <button onClick={() => status(c.id, 'recusado')} className="text-sm font-bold text-accent underline">Recusar</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-serif text-2xl">Presentes e progresso ({itens.length})</h2>
        {itens.length === 0 && <p className="text-muted">Nenhum presente ainda. Adicione o primeiro abaixo.</p>}
        <ul className="grid gap-3">
          {itens.map((i) => {
            const mine = cs.filter((c) => c.presente_id === i.id)
            const ok = soma(mine, 'confirmado'), pend = soma(mine, 'pendente')
            const pct = Math.min(100, Math.round((ok / Number(i.preco)) * 100))
            return (
              <li key={i.id} className="rounded-xl border border-line bg-surface p-3">
                <div className="flex items-center gap-3">
                  {okFoto(i.foto) ? <img src={i.foto} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-lg bg-soft text-2xl" aria-hidden="true">{i.emoji || '🎁'}</span>}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{i.nome}</div>
                    <div className="text-sm text-muted">{i.cat} · valor total {brl(i.preco)}</div>
                  </div>
                  <button className="text-sm font-bold text-accent underline" onClick={() => excluirPresente(i)}>Remover</button>
                </div>
                <div className="mt-3" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} aria-label={'Progresso de ' + i.nome}>
                  <div className="h-3 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-accent transition-all" style={{ width: pct + '%' }} /></div>
                  <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-sm">
                    <span><strong>{brl(ok)}</strong> de {brl(i.preco)} ({pct}%){ok >= Number(i.preco) && ' · completo'}</span>
                    <span className="text-muted">{pend > 0 ? `${brl(pend)} aguardando · ` : ''}faltam {brl(Math.max(0, Number(i.preco) - ok))}</span>
                  </div>
                </div>
                {mine.length > 0 && (
                  <button className="mt-2 text-sm text-muted underline" onClick={() => setAberto(aberto === i.id ? null : i.id)}>
                    {aberto === i.id ? 'Ocultar' : 'Ver'} contribuições ({mine.length})
                  </button>
                )}
                {aberto === i.id && (
                  <ul className="mt-2 grid gap-1 text-sm">
                    {mine.map((c) => (
                      <li key={c.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
                        <span className="flex-1">{c.nome} · {brl(c.valor)} · <em>{c.status}</em> · {quando(c.criado_em)}</span>
                        {c.status !== 'confirmado' && <button className="font-bold text-accent underline" onClick={() => status(c.id, 'confirmado')}>Confirmar</button>}
                        {c.status === 'confirmado' && <button className="font-bold text-accent underline" onClick={() => status(c.id, 'pendente')}>Desfazer</button>}
                        <button className="text-muted underline" onClick={() => excluirContrib(c.id)}>Excluir</button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mb-8 rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-serif text-2xl">Novo presente</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nome do produto" value={n.nome} onChange={(v) => setN({ ...n, nome: v })} />
          <Field label="Categoria" value={n.cat} placeholder="Ex.: Cozinha" onChange={(v) => setN({ ...n, cat: v })} />
          <Field label="Valor total (R$)" type="number" value={n.preco} onChange={(v) => setN({ ...n, preco: v })} />
          <Field label="Link da loja (opcional)" value={n.link} placeholder="https://" onChange={(v) => setN({ ...n, link: v })} />
          <label className="block text-sm text-muted sm:col-span-2">Foto do produto
            <input type="file" accept="image/*" onChange={escolherFoto} className="mt-1 block w-full text-sm" />
          </label>
          {okFoto(n.foto) && <img src={n.foto} alt="Prévia da foto" className="h-32 w-40 rounded-xl object-cover" />}
        </div>
        <button onClick={add} className={btn + ' mt-4 bg-ink text-bg'}>Adicionar à lista</button>
      </section>

      {cfg && (
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 font-serif text-2xl">Dados do site</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Primeiro nome" value={cfg.nomes?.[0] || ''} onChange={(v) => setC('nomes', [v, cfg.nomes?.[1] || ''])} />
            <Field label="Segundo nome" value={cfg.nomes?.[1] || ''} onChange={(v) => setC('nomes', [cfg.nomes?.[0] || '', v])} />
            <div className="sm:col-span-2"><Field label="Data" value={cfg.data} onChange={(v) => setC('data', v)} /></div>
            <div className="sm:col-span-2"><Field label="Mensagem" value={cfg.mensagem} onChange={(v) => setC('mensagem', v)} /></div>
            <Field label="Tipo da chave Pix" value={cfg.pix.tipo} onChange={(v) => setP('tipo', v)} />
            <Field label="Chave Pix" value={cfg.pix.chave} placeholder="Celular com +55, e-mail ou CPF" onChange={(v) => setP('chave', v)} />
            <Field label="Titular da conta" value={cfg.pix.titular} onChange={(v) => setP('titular', v)} />
            <Field label="Cidade do titular" value={cfg.pix.cidade || ''} onChange={(v) => setP('cidade', v)} />
          </div>
          <button onClick={salvarCfg} className={btn + ' mt-4 bg-accent text-accent-ink'}>Salvar dados do site</button>
        </section>
      )}
    </main>
  )
}

export default function Admin({ say }) {
  const [sessao, setSessao] = useState(undefined)
  const [admin, setAdmin] = useState(undefined)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    setAdmin(undefined)
    if (sessao) supabase.rpc('is_admin').then(({ data, error }) => setAdmin(!error && data === true))
  }, [sessao?.user?.id])

  if (!supabase) return (
    <Centro titulo="Backend não configurado">
      <p className="text-muted">Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja o README) para ativar o login e o progresso.</p>
      <a href="#" className="text-sm underline">Voltar ao site</a>
    </Centro>
  )
  if (sessao === undefined) return <p className="p-10 text-center text-muted">Verificando acesso…</p>
  if (!sessao) return <Login say={say} />
  if (admin === undefined) return <p className="p-10 text-center text-muted">Verificando permissão…</p>
  if (!admin) return (
    <Centro titulo="Sem permissão">
      <p className="text-muted">Este e-mail não está autorizado a editar a lista.</p>
      <button onClick={() => supabase.auth.signOut()} className={btn + ' border border-line'}>Sair</button>
    </Centro>
  )
  return <Painel say={say} />
}
