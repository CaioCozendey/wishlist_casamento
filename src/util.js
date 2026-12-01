export const brl = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const okLink = (l) => /^https:\/\//.test(l || '')
export const okFoto = (f) => /^data:image\/(jpeg|png|webp);base64,/.test(f || '')
export const btn = 'rounded-full px-5 py-3 text-sm font-bold transition active:scale-95'

/* Reduz a foto para ~800px e devolve um data URL (fica salvo junto com os dados do site) */
export function fotoParaDataUrl(file, max = 640) {
  return new Promise((ok, err) => {
    const r = new FileReader()
    r.onerror = () => err(new Error('Não foi possível ler a imagem.'))
    r.onload = () => {
      const img = new Image()
      img.onerror = () => err(new Error('Arquivo de imagem inválido.'))
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        ok(c.toDataURL('image/jpeg', 0.72))
      }
      img.src = r.result
    }
    r.readAsDataURL(file)
  })
}
