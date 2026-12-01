import fallback from './data.json'

/* Se a página tiver um bloco #data (versão publicada no Claude), usa ele; senão usa src/data.json */
const el = document.getElementById('data')
export const SEED = el ? JSON.parse(el.textContent) : fallback

export const noClaude = () => typeof window.claude?.use === 'function'

export async function ehDono() {
  try { const u = await window.claude.use('user'); return !!u && !!(await u.canEdit()) } catch { return false }
}

function buildDoc(data) {
  const c = document.documentElement.cloneNode(true)
  c.querySelector('#root').innerHTML = ''
  let d = c.querySelector('#data')
  if (!d) { d = document.createElement('script'); d.type = 'application/json'; d.id = 'data'; c.querySelector('body').appendChild(d) }
  d.textContent = JSON.stringify(data).replace(/</g, '\\u003c')
  return '<!DOCTYPE html>\n' + c.outerHTML
}

export async function publicarNoClaude(data) {
  const a = await window.claude.use('artifact')
  if (!a) throw new Error('indisponível')
  await a.publish(buildDoc(data))
}
