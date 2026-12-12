/**
 * ATALHO (12/Dez/2026): o FECHAMENTO de um dia passado, certificado pela régua da
 * trava sobre os pontos GRAVADOS, nos dois livros da França. SÓ LEITURA.
 *
 *   npx tsx scripts/fechamento-certificado-fra.ts --dia=2026-12-10
 *   npx tsx scripts/fechamento-certificado-fra.ts --dia=2026-12-10 --de=2026-12-03 --ordem="David Lisnard>Marine Le Pen"
 *
 * Por que existe: a Tradeoff França №3 era de quinta 10/12 e foi escrita em 12/12.
 * A trava de captura (scripts/capture-guard.ts) faz DUAS LEITURAS AO VIVO com 8
 * minutos de intervalo, e não se roda no passado. O que existe do passado é a
 * série gravada no Neon. Este atalho aplica a MESMA régua (TOLERANCIA_PP, piso de
 * relevância de 0,5, enchimento fora; vencer e 1º colocado por LIVRO, 2º turno e
 * cédula por CONTRATO) aos dois últimos instantes gravados de cada livro até o fim
 * do dia UTC. ⚠️ Não é a trava: o intervalo entre os dois pontos é o da série
 * (de minutos a horas), e o texto tem de dizer isso. Com intervalo maior que 8
 * minutos a régua fica MAIS exigente, não menos.
 *
 * Kalshi: os dois últimos instantes de `market.kalshi_precos` (só capturas ok) até
 * o fim do dia, a soma do livro na última captura ok (régua 85 a 120) e se o
 * líder tinha oferta de compra e de venda.
 *
 * --ordem="A>B": em que intervalos da semana (do fechamento de --de ao fechamento
 * de --dia) A esteve acima de B no contrato de vencer, nos dois livros, e no de ir
 * ao 2º turno da Polymarket: a 1ª vez, quantos pontos, e quem fechou à frente.
 *
 * 🧪 Controle positivo: o fechamento de cada contrato citado tem de ser o mesmo que
 * `semana-do-contrato.mjs --neon` e `semana-kalshi.ts` imprimem como "fecha em".
 * Conferido em 12/Dez com --dia=2026-12-10 (Le Pen 37.95 e 39.00, Lisnard 36.95 e 34.00).
 */
import { config } from 'dotenv'
config({ path: '.env.local' })
import { TOLERANCIA_PP } from './lib/tolerancia-de-preco.mjs'
import { ehEnchimento } from '../app/lib/polymarket/enchimento'

const PISO_RELEVANCIA_PCT = 0.5 // o mesmo de scripts/capture-guard.ts
const LIVROS = [
  { chave: 'winner', slug: 'next-french-presidential-election', porContrato: false, rotulo: 'vencer' },
  { chave: 'firstRoundWinner', slug: 'french-presidential-election-first-round-winner', porContrato: false, rotulo: '1º colocado' },
  { chave: 'secondRound', slug: 'next-french-presidential-election-who-will-advance-to-the-2nd-round', porContrato: true, rotulo: 'vai ao 2º turno' },
  { chave: 'onBallot', slug: '2027-french-presidential-election-who-will-be-on-the-ballot', porContrato: true, rotulo: 'na cédula' },
] as const

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3)
const fimDoDia = (d: string) => new Date(`${d}T23:59:59.999Z`)
const hm = (d: Date) => d.toISOString().slice(5, 16).replace('T', ' ')
// O preço da Polymarket mora no Neon em PONTOS (0 a 100): 0.50 é meio ponto, não 50%.
// A 1ª versão multiplicava por 100 o que fosse <= 1 e deu "Lagarde 50.00" (12/Dez).
const pct = (p: number) => p
type P = { t: Date; v: number; vol: number | null }
const ate = (ps: P[], t: Date) => { let r: P | null = null; for (const p of ps) { if (p.t <= t) r = p; else break } return r }

async function main() {
  const dia = arg('dia')
  if (!dia || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) throw new Error('--dia=AAAA-MM-DD é obrigatório')
  const corte = fimDoDia(dia)
  const de = arg('de')
  const desde = de ? fimDoDia(de) : new Date(corte.getTime() - 7 * 864e5)
  const { getPrisma } = await import('../lib/db')
  const prisma = getPrisma()
  if (!prisma) throw new Error('SEM BANCO: DATABASE_URL ausente (copiar .env.local para o worktree)')
  console.log(`Fechamento certificado (FRA) · dia ${dia} · corte ${corte.toISOString()} · tolerância ${TOLERANCIA_PP}pp · piso ${PISO_RELEVANCIA_PCT}`)
  console.log('⚠️ régua da trava aplicada aos dois últimos instantes GRAVADOS, não às duas leituras ao vivo de 8 min\n')

  const series: Record<string, Map<string, P[]>> = {}
  for (const L of LIVROS) {
    const m = await prisma.market.findFirst({ where: { slug: L.slug }, select: { id: true } })
    if (!m) { console.log(`⛔ ${L.chave}: mercado ${L.slug} não está no Neon`); continue }
    const os = await prisma.marketOutcome.findMany({ where: { marketId: m.id }, select: { id: true, outcomeName: true } })
    const nomeDe = new Map(os.map((o) => [o.id, o.outcomeName]))
    const ps = await prisma.marketPrice.findMany({
      where: { marketId: m.id, snapshotAt: { gte: new Date(desde.getTime() - 3 * 864e5), lte: corte } },
      select: { outcomeId: true, price: true, volume: true, snapshotAt: true }, orderBy: { snapshotAt: 'asc' },
    })
    const s = new Map<string, P[]>()
    for (const p of ps) {
      const nome = p.outcomeId ? nomeDe.get(p.outcomeId) : undefined
      if (!nome) continue
      s.set(nome, [...(s.get(nome) ?? []), { t: p.snapshotAt, v: pct(p.price), vol: p.volume }])
    }
    series[L.chave] = s
    const instantes = [...new Set(ps.map((p) => p.snapshotAt.getTime()))].sort((a, b) => a - b)
    if (instantes.length < 2) { console.log(`⛔ ${L.chave}: menos de 2 instantes gravados até o corte`); continue }
    const t2 = new Date(instantes[instantes.length - 1]), t1 = new Date(instantes[instantes.length - 2])
    const linhas: { nome: string; p1: number; p2: number; d: number }[] = []
    for (const [nome, serie] of s) {
      const a = ate(serie, t1), b = ate(serie, t2)
      if (!a || !b) continue
      if (ehEnchimento(nome, b.vol)) continue
      if (Math.max(a.v, b.v) < PISO_RELEVANCIA_PCT) continue
      linhas.push({ nome, p1: a.v, p2: b.v, d: Math.abs(b.v - a.v) })
    }
    const fora = linhas.filter((l) => l.d > TOLERANCIA_PP)
    const intervalo = ((t2.getTime() - t1.getTime()) / 6e4).toFixed(0)
    const veredito = L.porContrato ? `POR CONTRATO: ${linhas.length - fora.length} de ${linhas.length} certificados` : (fora.length ? 'BLOQUEADO' : 'APROVADO')
    console.log(`== POLYMARKET ${L.chave} (${L.rotulo}) · pontos ${hm(t1)} e ${hm(t2)} UTC (${intervalo} min) · ${veredito}`)
    for (const l of fora) console.log(`   ✗ ${l.nome}: ${l.p1.toFixed(2)} → ${l.p2.toFixed(2)} (${l.d.toFixed(2)}pp)`)
    const top = [...linhas].sort((x, y) => y.p2 - x.p2).slice(0, 10)
    console.log(`   fechamento: ${top.map((l) => `${l.nome} ${l.p2.toFixed(2)}${l.d > TOLERANCIA_PP ? ' ✗' : ''}`).join(' · ')}`)
    if (L.chave === 'winner' || L.chave === 'firstRoundWinner') console.log(`   soma do livro no fechamento: ${linhas.reduce((a, l) => a + l.p2, 0).toFixed(2)}`)
  }

  // Kalshi
  const kp = await prisma.kalshiPreco.findMany({
    where: { captura: { pais: 'fra', ok: true }, snapshotAt: { gte: new Date(desde.getTime() - 3 * 864e5), lte: corte } },
    select: { candidato: true, preco: true, compra: true, venda: true, snapshotAt: true, ultimaNegociacaoEm: true }, orderBy: { snapshotAt: 'asc' },
  })
  const capUlt = await prisma.kalshiCaptura.findFirst({ where: { pais: 'fra', ok: true, startedAt: { lte: corte } }, orderBy: { startedAt: 'desc' }, select: { startedAt: true, somaPrecos: true } })
  const ks = new Map<string, (P & { compra: number | null; venda: number | null; neg: Date | null })[]>()
  for (const k of kp) ks.set(k.candidato, [...(ks.get(k.candidato) ?? []), { t: k.snapshotAt, v: k.preco, vol: null, compra: k.compra, venda: k.venda, neg: k.ultimaNegociacaoEm }])
  const kInst = [...new Set(kp.map((k) => k.snapshotAt.getTime()))].sort((a, b) => a - b)
  if (kInst.length >= 2) {
    const t2 = new Date(kInst[kInst.length - 1]), t1 = new Date(kInst[kInst.length - 2])
    const linhas = [...ks].map(([nome, s]) => ({ nome, a: ate(s, t1), b: ate(s, t2) as (typeof s)[number] | null }))
      .filter((x) => x.a && x.b && Math.max(x.a.v, x.b.v) >= PISO_RELEVANCIA_PCT)
      .map((x) => ({ nome: x.nome, p1: x.a!.v, p2: x.b!.v, d: Math.abs(x.b!.v - x.a!.v), compra: x.b!.compra, venda: x.b!.venda, neg: x.b!.neg }))
    const fora = linhas.filter((l) => l.d > TOLERANCIA_PP)
    const lider = [...linhas].sort((x, y) => y.p2 - x.p2)[0]
    const somaOk = capUlt?.somaPrecos != null && capUlt.somaPrecos >= 85 && capUlt.somaPrecos <= 120
    const liderOk = lider && lider.compra != null && lider.venda != null
    console.log(`\n== KALSHI winner · pontos ${hm(t1)} e ${hm(t2)} UTC (${((t2.getTime() - t1.getTime()) / 6e4).toFixed(0)} min) · ${fora.length ? 'BLOQUEADO' : 'APROVADO'} · soma na última captura ok (${capUlt ? hm(capUlt.startedAt) : 'n/d'}) ${capUlt?.somaPrecos?.toFixed(1) ?? 'n/d'} ${somaOk ? '✓' : '✗'} · líder com compra e venda ${liderOk ? `✓ (${lider.compra}/${lider.venda})` : '✗'}`)
    for (const l of fora) console.log(`   ✗ ${l.nome}: ${l.p1.toFixed(2)} → ${l.p2.toFixed(2)} (${l.d.toFixed(2)}pp)`)
    console.log(`   fechamento: ${[...linhas].sort((x, y) => y.p2 - x.p2).slice(0, 8).map((l) => `${l.nome} ${l.p2.toFixed(2)} (neg. ${l.neg ? hm(l.neg) : 'n/d'})`).join(' · ')}`)
  } else console.log('\n⛔ KALSHI: menos de 2 instantes gravados até o corte')

  // Ordem entre dois nomes ao longo da semana
  const ordem = arg('ordem')
  if (ordem) {
    const [A, B] = ordem.split('>').map((s) => s.trim())
    const varrer = (rot: string, sa?: P[], sb?: P[]) => {
      if (!sa || !sb) { console.log(`   ${rot}: sem série de ${!sa ? A : B}`); return }
      const ts = [...new Set([...sa, ...sb].map((p) => p.t.getTime()))].filter((t) => t > desde.getTime() && t <= corte.getTime()).sort((x, y) => x - y)
      let n = 0, prim: string | null = null, estado = '', trocas: string[] = []
      for (const t of ts) {
        const a = ate(sa, new Date(t)), b = ate(sb, new Date(t))
        if (!a || !b) continue
        const e = a.v > b.v ? '>' : a.v < b.v ? '<' : '='
        if (e === '>') { n++; prim ??= `${hm(new Date(t))} (${a.v.toFixed(2)} x ${b.v.toFixed(2)})` }
        if (e !== estado) { trocas.push(`${hm(new Date(t))} ${e} (${a.v.toFixed(2)} x ${b.v.toFixed(2)})`); estado = e }
      }
      const fa = ate(sa, corte), fb = ate(sb, corte)
      console.log(`   ${rot}: ${A} acima em ${n} de ${ts.length} instantes · 1ª vez ${prim ?? 'nunca'} · no fechamento ${fa?.v.toFixed(2)} x ${fb?.v.toFixed(2)}`)
      console.log(`      trocas: ${trocas.join(' | ')}`)
    }
    // E antes da semana, alguma vez desde 08/11?
    console.log(`\n== ORDEM ${A} > ${B}, do fechamento de ${de ?? '(7 dias antes)'} ao fechamento de ${dia}`)
    varrer('Polymarket vencer', series.winner?.get(A), series.winner?.get(B))
    const kA = ks.get(A), kB = ks.get(B)
    varrer('Kalshi vencer', kA, kB)
    varrer('Polymarket vai ao 2º turno', series.secondRound?.get(A), series.secondRound?.get(B))
  }
  await prisma.$disconnect()
}
main().catch((e) => { console.error(e); process.exit(1) })
