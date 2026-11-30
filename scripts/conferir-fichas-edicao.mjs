// Confere os links de ficha da Commission des sondages citados numa edição (30/Nov/2026).
// Cada fonte "Commission des sondages · notice N" segue o link, e o PDF de chegada tem de começar por N.
// Nasceu da Weekly №2: 8 de 8 links iam para a ficha vizinha, todos 200, e nenhum portão via.
// Uso: node scripts/conferir-fichas-edicao.mjs public/afos-weekly/fr/AAAA-MM-DD.md [outros arquivos]
import { readFileSync } from 'node:fs'
let erros = 0, total = 0
for (const arq of process.argv.slice(2)) {
  const linhas = readFileSync(arq, 'utf8').split('\n')
  const pares = []
  linhas.forEach((l, i) => {
    const m = l.match(/source: .*Commission des sondages.*?(\d{5})/)
    if (!m) return
    const link = linhas.slice(i + 1, i + 4).map((x) => x.match(/link: "?(https?:\/\/[^\s"]+)/)?.[1]).find(Boolean)
    pares.push([m[1], link])
  })
  console.log(`${arq}: ${pares.length} ficha(s) citada(s)`)
  for (const [n, url] of pares) {
    total++
    const r = url ? await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(30000) }).catch((e) => ({ status: String(e), url: '' })) : { status: 'sem link', url: '' }
    const fim = decodeURIComponent(r.url.split('/').pop() ?? '')
    const ok = r.status === 200 && fim.startsWith(n + '-')
    if (!ok) erros++
    console.log(`   ${ok ? '✓' : '❌'} ${n} → ${r.status} ${fim}`)
  }
}
if (!total) { console.log('VEREDITO: CEGO, nenhuma ficha lida'); process.exit(2) }
console.log(erros ? `VEREDITO: ${erros} LINK(S) ERRADO(S)` : 'VEREDITO: CONFERE')
process.exit(erros ? 1 : 0)
