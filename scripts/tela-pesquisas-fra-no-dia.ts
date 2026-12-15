/**
 * ATALHO para edição ATRASADA (Weekly ou Tradeoff da França escritos depois do dia
 * da edição): as pesquisas COMO A TELA AS MOSTRAVA num dia passado. Só leitura.
 * Criado 15/Dez/2026, na Weekly №4 (data de segunda 14/12, escrita na terça 15/12).
 *
 *   npx tsx scripts/tela-pesquisas-fra-no-dia.ts --dia=2026-12-14 [--par="David Lisnard|Édouard Philippe"]...
 *
 * POR QUE EXISTE. `medidas-fra.ts` e `frente-a-frente-fra.ts --em=` usam o registro
 * `fr-polls` MAIS RECENTE: com `--em` a janela é a do dia pedido, mas os dados são os
 * de agora. Em 15/12 o registro novo trouxe a OpinionWay/RCF (10406, campo 25-26/11),
 * que entraria nas contagens de 14/12 sem ter estado na tela naquele dia. Aqui o
 * registro é o ÚLTIMO GRAVADO ATÉ o fim do dia pedido (23:59:59 UTC), e a janela é a
 * da tela naquele dia (as funções de lib/fr cortam pela DATA, então 00:30 e 23:59 dão
 * o mesmo universo). Regra da edição atrasada: nada depois do corte entra.
 *
 * Imprime: registro usado, média de 30 dias, contagens de 45 dias (listas, 1º, top-2,
 * duelos), lista principal por instituto, duelos da tela, fichas pendentes DAQUELE
 * registro e, por par pedido, quem está à frente nas listas que testam os dois.
 * CONTROLE: com --dia=<hoje> e o registro de hoje, as contagens têm de bater com o
 * `medidas-fra.ts`; e por par, listas de cada um = `estatisticasPorCandidato`.
 */
import { config } from 'dotenv'
config({ path: '.env.local' })
config({ path: '.env' })

import { mediaPorCandidato, duelosSegundoTurno, listaPrincipalPorInstituto, type FrPollsData, type FrPesquisa } from '../lib/fr/painel'
import { listasNaJanela, estatisticasPorCandidato } from '../lib/fr/candidatos'

const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3)
const args = (n: string) => process.argv.filter((a) => a.startsWith(`--${n}=`)).map((a) => a.slice(n.length + 3))

async function main() {
  const dia = arg('dia')
  if (!dia || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) throw new Error('uso: --dia=AAAA-MM-DD [--par="A|B"]...')
  const fim = new Date(`${dia}T23:59:59.999Z`)
  const em = new Date(`${dia}T00:30:00Z`)
  const { getPrisma } = await import('../lib/db')
  const prisma = getPrisma()
  if (!prisma) throw new Error('SEM BANCO: DATABASE_URL ausente (copiar .env.local para o worktree)')
  const r = await prisma.analysisReport.findFirst({
    where: { slug: { startsWith: 'fr-polls-' }, publishedAt: { lte: fim } }, orderBy: { publishedAt: 'desc' },
    select: { slug: true, bodyMarkdown: true, publishedAt: true },
  })
  const depois = await prisma.analysisReport.findMany({
    where: { slug: { startsWith: 'fr-polls-' }, publishedAt: { gt: fim } }, orderBy: { publishedAt: 'asc' }, select: { slug: true, publishedAt: true },
  })
  await prisma.$disconnect()
  if (!r) throw new Error(`nenhum fr-polls gravado até ${fim.toISOString()}`)
  const P = JSON.parse(r.bodyMarkdown) as FrPollsData
  const pub: FrPesquisa[] = P.pesquisas.filter((p) => p.publicavel)

  console.log(`🗳️ TELA DAS PESQUISAS NO DIA · FRANÇA · ${dia}`)
  console.log(`   registro: ${r.slug} (gravado ${r.publishedAt?.toISOString()}), o último gravado até ${fim.toISOString()}`)
  console.log(`   gravados DEPOIS do corte (FORA desta medição): ${depois.map((d) => `${d.slug} ${d.publishedAt?.toISOString()}`).join(' · ') || 'nenhum'}`)
  console.log(`   publicáveis no registro: ${P.qualidade.publicaveis} de ${P.qualidade.pesquisas}`)

  const l45 = listasNaJanela(pub, em, 45).filter((p) => p.turno === 1)
  const d45 = listasNaJanela(pub, em, 45).filter((p) => p.turno === 2 && p.intencoes.length === 2)
  const inst = (xs: FrPesquisa[]) => new Set(xs.map((p) => p.instituto.trim().toLowerCase())).size
  const campos = l45.map((p) => p.campo.fim).sort()
  console.log(`\n== 1º TURNO, 45 dias: ${l45.length} listas de ${inst(l45)} institutos · fim do campo de ${campos[0]} a ${campos[campos.length - 1]}`)
  const lider = new Map<string, number>()
  for (const p of l45) lider.set(p.intencoes[0]?.candidato, (lider.get(p.intencoes[0]?.candidato) ?? 0) + 1)
  console.log('   primeiro lugar por lista: ' + [...lider.entries()].map(([c, n]) => `${c} ${n}`).join(' · '))

  const medias = mediaPorCandidato(pub, em, 30)
  const estat = new Map(estatisticasPorCandidato(pub, em, 45).map((e) => [e.candidato, e]))
  const l30 = listasNaJanela(pub, em, 30).filter((p) => p.turno === 1)
  console.log(`\n== POR CANDIDATO (média = 30 dias, ${l30.length} listas de ${inst(l30)} institutos; contagens = 45 dias)`)
  for (const m of medias.slice(0, 12)) {
    const e = estat.get(m.candidato)
    console.log(`   ${m.candidato.padEnd(22)} média ${m.media.toFixed(1)} (${m.listas} listas, ${m.institutos} inst., ${m.minimo}-${m.maximo})` +
      ` | 45d: ${e?.listas ?? 0} listas, 1º em ${e?.primeiro ?? 0}, top-2 em ${e?.top2 ?? 0} | duelos ${e?.duelosVencidos ?? 0}/${e?.duelos ?? 0} vencidos`)
  }

  console.log(`\n== LISTA PRINCIPAL por instituto (tela de ${dia})`)
  for (const p of listaPrincipalPorInstituto(pub, em, 45)) {
    console.log(`   ${p.instituto}/${p.cliente} campo ${p.campo.inicio}..${p.campo.fim} · n=${p.amostra} · ficha ${p.ficha?.numero ?? 'n/d'} · ${p.listasNaRodada} listas na rodada · ` +
      p.intencoes.slice(0, 6).map((i) => `${i.candidato.split(' ').pop()} ${i.pct}`).join(' · '))
  }
  const duelos = duelosSegundoTurno(pub, em, 45)
  console.log(`\n== 2º TURNO, 45 dias: ${d45.length} duelos de ${inst(d45)} institutos; na tela (rodada mais recente de cada instituto): ${duelos.length}`)
  for (const d of duelos) console.log(`   na tela: ${d.instituto} até ${d.fim} · ficha ${d.ficha?.numero ?? 'n/d'} · ${d.a.candidato.split(' ').pop()} ${d.a.pct} x ${d.b.candidato.split(' ').pop()} ${d.b.pct}`)
  for (const d of d45.slice().sort((a, b) => b.campo.fim.localeCompare(a.campo.fim))) {
    console.log(`   ${d.instituto} campo até ${d.campo.fim}: ${d.intencoes.map((i) => `${i.candidato.split(' ').pop()} ${i.pct}`).join(' x ')}`)
  }

  console.log(`\n== FICHAS PENDENTES no registro de ${dia} (ficha oficial sem lista na base): ${P.pendentes?.length ?? 0}`)
  for (const f of P.pendentes ?? []) console.log(`   ⏳ ${f.rotulo} · ${f.url}`)

  let controleOk = true
  for (const par of args('par')) {
    const [A, B] = par.split('|')
    const pct = (p: FrPesquisa, c: string) => p.intencoes.find((i) => i.candidato === c)?.pct
    const ambos = l45.filter((p) => pct(p, A) !== undefined && pct(p, B) !== undefined)
    const a = ambos.filter((p) => (pct(p, A) as number) > (pct(p, B) as number)).length
    const b = ambos.filter((p) => (pct(p, B) as number) > (pct(p, A) as number)).length
    const nA = l45.filter((p) => pct(p, A) !== undefined).length, nB = l45.filter((p) => pct(p, B) !== undefined).length
    const ok = estat.get(A)?.listas === nA && estat.get(B)?.listas === nB
    controleOk &&= ok
    console.log(`\n🆚 ${A} x ${B}: ${ambos.length} listas com os dois · ${A.split(' ').pop()} à frente ${a} · ${B.split(' ').pop()} à frente ${b} · empate ${ambos.length - a - b}` +
      ` · CONTROLE ${ok ? 'CONFERE' : '⛔ SEM VALOR'} (${nA}/${estat.get(A)?.listas ?? 0}, ${nB}/${estat.get(B)?.listas ?? 0})`)
    const porInst = new Map<string, string[]>()
    for (const p of ambos) { const k = p.instituto; porInst.set(k, [...(porInst.get(k) ?? []), `${pct(p, A)}x${pct(p, B)}`]) }
    for (const [k, v] of porInst) console.log(`      ${k}: ${v.join(' ')}`)
  }
  process.exit(controleOk ? 0 : 1)
}
main().catch((e) => { console.error('❌', e instanceof Error ? e.message : e); process.exit(1) })
