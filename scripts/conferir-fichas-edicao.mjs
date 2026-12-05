// Confere os links de ficha da Commission des sondages citados numa edição (30/Nov/2026).
// Cada fonte "Commission des sondages · notice N" segue o link, e o PDF de chegada tem de começar por N.
// Nasceu da Weekly №2: 8 de 8 links iam para a ficha vizinha, todos 200, e nenhum portão via.
// Uso: node scripts/conferir-fichas-edicao.mjs public/afos-weekly/fr/AAAA-MM-DD.md [outros arquivos]
import { readFileSync } from 'node:fs'
import { buscarCommission } from './lib/buscar-commission.mjs'
let erros = 0, total = 0
for (const arq of process.argv.slice(2)) {
  const linhas = readFileSync(arq, 'utf8').split('\n')
  const pares = []
  linhas.forEach((l, i) => {
    const m = l.match(/source: .*Commission des sondages.*?(\d{5})/)
    if (!m) return
    const link = linhas.slice(i + 1, i + 4).map((x) => x.match(/link: "?(https?:\/\/[^\s"]+)/)?.[1]).find(Boolean)
    pares.push([[m[1]], link])
  })
  // Calendário de fichas do Tradeoff (05/Dez/2026): `print:` cita a ficha e `printLink:` leva a ela. O conferidor
  // só lia `source:` e deixou passar 5 links por edição que, desde 05/12, abriam um formulário interno da Commission.
  linhas.forEach((l, i) => {
    const link = l.match(/printLink: "?(https?:\/\/www\.commission-des-sondages\.fr[^\s"]+)/)?.[1]
    if (!link) return
    const ns = (linhas[i - 1] ?? '').match(/\b1\d{4}\b/g)
    pares.push([ns ?? ['?'], link])
  })
  console.log(`${arq}: ${pares.length} ficha(s) citada(s)`)
  for (const [ns, url] of pares) {
    const n = ns.join(' ou ')
    total++
    const r = url ? await buscarCommission(url, { method: 'HEAD', timeoutMs: 30_000 }).catch((e) => ({ status: String(e), url: '' })) : { status: 'sem link', url: '' }
    const fim = decodeURIComponent(r.url.split('/').pop() ?? '')
    const ok = r.status === 200 && ns.some((x) => fim.startsWith(x + '-'))
    if (!ok) erros++
    console.log(`   ${ok ? '✓' : '❌'} ${n} → ${r.status} ${fim}`)
  }
}
if (!total) { console.log('VEREDITO: CEGO, nenhuma ficha lida'); process.exit(2) }
console.log(erros ? `VEREDITO: ${erros} LINK(S) ERRADO(S)` : 'VEREDITO: CONFERE')
process.exit(erros ? 1 : 0)
