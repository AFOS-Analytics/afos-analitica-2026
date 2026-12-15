/**
 * Leitura FIXA da véspera para o painel dos EUA congelado (10/Nov/2026).
 *
 * O painel do Brasil foi congelado com uma leitura AO VIVO salva na hora
 * (`public/brz-congelado/polymarket-2026-11-02.json`). Nos EUA a véspera já
 * passou quando veio a ordem de congelar, e a rota ao vivo hoje devolve o preço
 * de RESOLUÇÃO (1 e 0). Então a leitura da véspera sai da série gravada no
 * Neon: para cada desfecho, a ÚLTIMA linha até a leitura certificada de
 * 02/Nov 22:06Z. A série só grava quando o preço muda (dedup), por isso "a
 * última até" e não "a linha das 22:00".
 *
 * O molde (perguntas, ordem, slugs, campos) é o payload de hoje de
 * `/api/polymarket?country=us`; troca-se preço, volume e `closed`. O pareamento
 * pergunta → desfecho usa `extractOutcomeLabel`, a MESMA função que o coletor
 * usou para gravar o rótulo, nunca um mapa à mão.
 *
 * Desfecho que a série nunca gravou (os "Party A..F" e "another party" dos
 * binários, sempre ~0) sai com preço 0. Qualquer outro sem par ABORTA.
 *
 * Uso: npx tsx scripts/build-us-congelado.ts <payload-de-hoje.json> [--gravar]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { neon } from '@neondatabase/serverless'
import { extractOutcomeLabel } from '../app/lib/polymarket/outcome-label'

const LEITURA_VESPERA = '2026-11-02T22:06:59Z'
const SAIDA = join(process.cwd(), 'public', 'us-congelado', 'polymarket-2026-11-02.json')
const SEM_SERIE = /Will (Party [A-F]|another party) control/i

const [entrada, flag] = process.argv.slice(2)
if (!entrada) { console.error('uso: build-us-congelado.ts <payload.json> [--gravar]'); process.exit(2) }

async function main() {
  const sql = neon(process.env.DATABASE_URL!)
  const atual = JSON.parse(readFileSync(entrada, 'utf8'))
  const out = JSON.parse(JSON.stringify(atual))
  let faltas = 0, trocas = 0, zerados = 0
  let maisNova = ''

  for (const [chave, ev] of Object.entries<any>(atual)) {
    if (!ev || typeof ev !== 'object' || !Array.isArray(ev.markets)) continue
    const rows: any[] = await sql.query(
      `select distinct on (o.id) o.outcome_name, p.price, p.volume, p.snapshot_at
         from market.markets m join market.market_outcomes o on o.market_id = m.id
         join market.market_prices p on p.outcome_id = o.id
        where m.slug = $1 and p.snapshot_at <= $2
        order by o.id, p.snapshot_at desc`, [ev.slug, LEITURA_VESPERA])
    const porRotulo = new Map(rows.map(r => [r.outcome_name, r]))
    ev.markets.forEach((mk: any, i: number) => {
      const alvo = out[chave].markets[i]
      alvo.closed = false
      const rot = extractOutcomeLabel(mk.question)
      const r = porRotulo.get(rot)
      if (!r) {
        if (SEM_SERIE.test(mk.question) || /another outcome/i.test(mk.question)) {
          alvo.outcomePrices = ['0', '1']; zerados++
          return
        }
        faltas++; console.log('  SEM PAR:', chave, '|', rot, '|', mk.question); return
      }
      porRotulo.delete(rot)
      const p = Number(r.price) / 100
      alvo.outcomePrices = [String(+p.toFixed(6)), String(+(1 - p).toFixed(6))]
      if (r.volume != null) alvo.volumeNum = Number(r.volume)
      const iso = new Date(r.snapshot_at).toISOString()
      if (iso > maisNova) maisNova = iso
      trocas++
      console.log('  ', chave.padEnd(18), rot.padEnd(26), (p * 100).toFixed(2).padStart(6), iso.slice(5, 16))
    })
    for (const rot of porRotulo.keys()) { faltas++; console.log('  GRAVADO SEM PERGUNTA:', chave, rot) }
  }

  out.fetchedAt = maisNova
  out.degraded = false
  out.failedCount = 0
  console.log(`trocas ${trocas} · zerados ${zerados} · faltas ${faltas} · fetchedAt ${maisNova}`)
  if (faltas) { console.error('ABORTADO: há desfecho sem par'); process.exit(1) }
  if (flag === '--gravar') {
    mkdirSync(join(process.cwd(), 'public', 'us-congelado'), { recursive: true })
    writeFileSync(SAIDA, JSON.stringify(out))
    console.log('gravado', SAIDA)
  }
}
main().catch(e => { console.error(e); process.exit(1) })
