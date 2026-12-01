/* Gera o "Pix Copia e Cola" (BR Code) com valor definido */
const f = (id, v) => id + String(v.length).padStart(2, '0') + v
const limpa = (s, n) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim().toUpperCase().slice(0, n)
function crc16(s) {
  let c = 0xffff
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff
  }
  return c.toString(16).toUpperCase().padStart(4, '0')
}
export function pixPayload({ chave, nome, cidade, valor }) {
  const conta = f('00', 'br.gov.bcb.pix') + f('01', chave.trim())
  let p = f('00', '01') + f('01', '11') + f('26', conta) + f('52', '0000') + f('53', '986') +
    (valor > 0 ? f('54', valor.toFixed(2)) : '') + f('58', 'BR') +
    f('59', limpa(nome, 25) || 'NA') + f('60', limpa(cidade, 15) || 'CIDADE') + f('62', f('05', '***'))
  p += '6304'
  return p + crc16(p)
}
