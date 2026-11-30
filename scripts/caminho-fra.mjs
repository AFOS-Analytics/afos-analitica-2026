// Caminho de um candidato no contrato de vitória, nos DOIS livros, ponto a ponto (30/Nov/2026).
// Serve aos cruzamentos da Weekly e do Tradeoff: em que hora cada livro andou. Só leitura, Neon direto.
// Os dois livros saem lado a lado e nunca são somados nem tirados em média.
// Uso: node scripts/caminho-fra.mjs --candidato="François Hollande" --de=2026-11-23 [--ate=AAAA-MM-DD] [--passo=1]
import { config } from 'dotenv'
import { neon } from '@neondatabase/serverless'
config({ path: '.env.local', quiet: true })
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d
const nome = arg('candidato'), de = arg('de'), ate = arg('ate', '2100-01-01'), passo = Number(arg('passo', '1'))
if (!nome || !/^\d{4}-\d\d-\d\d$/.test(de ?? '')) { console.error('uso: --candidato="Nome" --de=AAAA-MM-DD [--ate=] [--passo=pontos]'); process.exit(1) }
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)
const pm = await sql.query(`select p.snapshot_at t, p.price p from market.market_prices p join market.market_outcomes o on o.id=p.outcome_id join market.markets m on m.id=p.market_id where m.slug='next-french-presidential-election' and o.outcome_name=$1 and p.snapshot_at >= $2 order by 1`, [nome, '2026-11-08T19:30:00Z'])
const ks = await sql.query(`select p.snapshot_at t, p.preco p from market.kalshi_precos p join market.kalshi_capturas c on c.id=p.captura_id where c.pais in ('fra','fr') and c.ok and p.candidato=$1 order by 1`, [nome])
console.log(`Caminho · FRANÇA · ${nome} · contrato de vitória · passo ${passo} ponto(s)`)
for (const [livro, linhas] of [['Polymarket', pm], ['Kalshi', ks]]) {
  // A escala sai do dado: fração se nenhum ponto passa de 1.
  const bruto = linhas.map((l) => ({ t: new Date(l.t), p: Number(l.p) }))
  const esc = livro === 'Polymarket' && bruto.length && Math.max(...bruto.map((x) => x.p)) <= 1 ? 100 : 1
  const s = bruto.map((x) => ({ t: x.t, p: Math.round(x.p * esc * 100) / 100 }))
  if (!s.length) { console.log(`   ⛔ ${livro}: NENHUM ponto lido (nome, livro ou país errado): nada vale`); continue }
  const jan = s.filter((x) => x.t >= new Date(de + 'T00:00:00Z') && x.t < new Date(Date.parse(ate + 'T00:00:00Z') + 864e5))
  const ant = s.filter((x) => x.t < new Date(de + 'T00:00:00Z'))
  console.log(`\n   ${livro}: ${s.length} pontos desde ${s[0].t.toISOString().slice(0, 16)} · ${jan.length} na janela · último ${s.at(-1).t.toISOString().slice(0, 16)} a ${s.at(-1).p.toFixed(2)}`)
  let ref = ant.at(-1) ?? jan[0]
  console.log(`      parte de ${ref.p.toFixed(2)} (${ref.t.toISOString().slice(5, 16)})`)
  let prev = ref
  for (const x of jan) { if (Math.abs(x.p - ref.p) >= passo) { console.log(`      ${x.t.toISOString().slice(5, 16)} UTC  ${ref.p.toFixed(2)} → ${x.p.toFixed(2)}   (ponto anterior ${prev.p.toFixed(2)} às ${prev.t.toISOString().slice(5, 16)})`); ref = x } prev = x }
  const ext = (f) => jan.reduce((a, b) => (f(b.p, a.p) ? b : a), jan[0])
  if (jan.length) { const mx = ext((a, b) => a > b), mn = ext((a, b) => a < b); const recT = s.every((x) => x.t >= new Date(de + 'T00:00:00Z') || x.p < mx.p), recP = s.every((x) => x.t >= new Date(de + 'T00:00:00Z') || x.p > mn.p)
    console.log(`      piso ${mn.p.toFixed(2)} (${mn.t.toISOString().slice(5, 16)})${recP ? ' · piso da SÉRIE' : ''} · topo ${mx.p.toFixed(2)} (${mx.t.toISOString().slice(5, 16)})${recT ? ' · topo da SÉRIE' : ''}`) }
}
