export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { bg:'var(--bg)', surface:'var(--surface)', ink:'var(--ink)', muted:'var(--muted)', line:'var(--line)', accent:'var(--accent)', 'accent-ink':'var(--accent-ink)', soft:'var(--soft)', rose:'var(--rose)' },
    fontFamily: { serif:['"Cormorant Garamond"','Georgia','serif'], sans:['Jost','system-ui','sans-serif'] }
  } },
  plugins: []
}
