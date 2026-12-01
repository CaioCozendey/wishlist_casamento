import { createClient } from '@supabase/supabase-js'
import fallback from './data.json'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = url && key ? createClient(url, key) : null

export async function carregarSite() {
  if (!supabase) return { config: fallback.config, itens: fallback.itens, demo: true }
  const [c, p] = await Promise.all([
    supabase.from('config').select('dados').eq('id', 1).maybeSingle(),
    supabase.from('presentes').select('*').order('id'),
  ])
  if (c.error || p.error) throw c.error || p.error
  return { config: c.data?.dados || fallback.config, itens: p.data, demo: false }
}

export async function registrarContribuicao(presente_id, nome, valor) {
  if (!supabase) throw new Error('Backend não configurado')
  const { error } = await supabase.from('contribuicoes').insert({ presente_id, nome, valor })
  if (error) throw error
}
