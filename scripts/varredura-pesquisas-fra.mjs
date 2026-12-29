/**
 * ATALHO (01/Dez/2026): a VARREDURA da internet do /atualizar-pesquisas-fra numa
 * chamada só. SÓ LEITURA, nada é gravado e nenhum número de pesquisa é lido.
 * Existe porque toda rodada refazia à mão a mesma busca (Commission, institutos,
 * imprensa, base, Wikipedia), e o que se refaz à mão se esquece.
 *
 *   node scripts/varredura-pesquisas-fra.mjs              # últimos 4 dias
 *   node scripts/varredura-pesquisas-fra.mjs --dias=7
 *
 * Cada fonte responde primeiro "consegui olhar?" (controle positivo) e só depois
 * "o que vi?". Fonte sem controle sai ⛔ CEGA e não vale como "nada novo".
 * Ver o que já tem ficha é do `pesquisas-fra.ts`; aqui se procura o que NÃO tem.
 */
import { buscarCommission } from './lib/buscar-commission.mjs'
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1]
const DIAS = Number(arg('dias') ?? 4)
if (!(DIAS > 0 && DIAS <= 30)) { console.error('--dias entre 1 e 30'); process.exit(2) }
const AGORA = Date.now(), DESDE = AGORA - DIAS * 864e5
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/142 Safari/537.36'
const COMMISSION = 'https://www.commission-des-sondages.fr'
const cegas = []
const cega = (fonte, motivo) => { cegas.push(fonte); console.log(`   ⛔ CEGA: ${motivo}`) }
const pega = (url, opt = {}) => fetch(url, { ...opt, headers: { 'user-agent': UA, ...(opt.headers ?? {}) }, signal: AbortSignal.timeout(30_000) })
// Uma segunda tentativa: o Google News e a Wikipedia recusam pedidos em rajada (429), e recusa não é "nada novo".
const texto = async (url, opt, vezes = 2) => {
  for (let i = 1; ; i++) {
    try { const r = await pega(url, opt); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.text() }
    catch (e) { if (i >= vezes) throw e; await new Promise((ok) => setTimeout(ok, 4000)) }
  }
}
const ent = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&rsquo;/g, '’').replace(/&eacute;/g, 'é').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()
const norm = (s) => ent(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").toLowerCase()
const quando = (t) => new Date(t).toISOString().slice(5, 16).replace('T', ' ')
const POLITICA = /presidentiel|intentions? de vote|intention de voter|\b2027\b|elysee|premier tour|1er tour|second tour|primaire|electeur|election/
// A pergunta, e não a palavra solta "vote": institutos citam a eleição em estudo de consumo.
const PERGUNTA = /plus de chances? que vous votiez|intentions? de vote|intention de voter/

console.log(`Varredura de pesquisas FRA · agora ${new Date(AGORA).toISOString()} · últimos ${DIAS} dias · SÓ LEITURA`)

// ---------------------------------------------------------------- 1. Commission
console.log('\n== COMMISSION DES SONDAGES')
let fichas = []
try {
  const lista = (h) => [...h.matchAll(/\/(?:add|open)\/(\d+)"[^>]*>\s*([^<]+)/g)].map((m) => ({ id: +m[1], rotulo: ent(m[2]), numero: +(ent(m[2]).match(/^(\d{4,5})/)?.[1] ?? 0) }))
  const geral = lista(await texto(`${COMMISSION}/notices/`))
  fichas = lista(await texto(`${COMMISSION}/medias/fichiers/bytag/14/2027-Presidentielle`))
  const maxId = Math.max(...geral.map((f) => f.id), ...fichas.map((f) => f.id))
  // Com nova tentativa em 5xx (05/Dez/2026): um envio novo que caísse num 500 passageiro sairia como "nenhum envio".
  const cab = async (id) => { const r = await buscarCommission(`${COMMISSION}/medias/fichiers/open/${id}`, { redirect: 'manual', userAgent: UA, timeoutMs: 30_000 }); const l = r.headers.get('location') ?? ''; await r.body?.cancel(); return { status: r.status, pdf: /\.pdf$/i.test(l) ? l.split('/').pop() : null } }
  const c = await cab(maxId)
  if (!c.pdf || fichas.length < 100) cega('commission', `o último envio (add/${maxId}) deu HTTP ${c.status} sem PDF, ou a listagem veio com ${fichas.length} fichas`)
  else {
    console.log(`   listagem 2027: ${fichas.length} fichas, a mais nova ${fichas.reduce((a, b) => (b.numero > a.numero ? b : a)).rotulo} · último envio add/${maxId} → ${c.pdf} (controle)`)
    const alem = []
    for (let i = maxId + 1; i <= maxId + 8; i++) { const x = await cab(i); if (x.pdf) alem.push(`add/${i} → ${x.pdf}`) }
    console.log(alem.length ? `   📥 NO SERVIDOR E FORA DA LISTAGEM: ${alem.join(' · ')}` : `   envios add/${maxId + 1} a add/${maxId + 8}: nenhum (ficha nova ainda não subiu)`)
    // Ficha com número MENOR que outra já enviada antes: entrou atrasada ou foi republicada (a 10351/10352 nasceu assim).
    const ult = fichas.filter((f) => f.id > maxId - 15).sort((a, b) => b.id - a.id)
    const teto = (id) => Math.max(0, ...fichas.filter((f) => f.id < id).map((f) => f.numero))
    const fora = ult.filter((f) => teto(f.id) - f.numero > 8)
    console.log(fora.length ? `   ↩️ enviadas fora de ordem nos últimos 15 envios (atrasadas ou republicadas): ${fora.map((f) => `${f.rotulo} (add/${f.id})`).join(' · ')}` : '   nenhuma enviada fora de ordem nos últimos 15 envios')
    const naTag = new Set(fichas.map((f) => f.id))
    const semTag = geral.filter((f) => !naTag.has(f.id) && f.id > maxId - 130 && !/\b(Mun|Dep|Reg|Ref|Euro)\b/i.test(f.rotulo))
    console.log(`   fora da etiqueta "2027 Présidentielle" nos últimos 130 envios, tirando outras eleições: ${semTag.length ? semTag.map((f) => f.rotulo).join(' · ') : 'nenhuma'}${semTag.length ? ' (a coleta só lê a etiqueta: se uma delas tiver intenção de voto, não entra)' : ''}`)
  }
} catch (e) { cega('commission', String(e)) }

// ---------------------------------------------------------------- 2. Institutos
console.log('\n== SITES DOS INSTITUTOS (o que publicaram; ❗ = fala de intenção de voto no texto, • = título político)')
const WP = [
  ['Ifop', 'www.ifopgroup.com', 'posts'], ['Elabe', 'elabe.fr', 'posts'], ['Cluster17', 'cluster17.com', 'posts'],
  ['CSA', 'csa.eu', 'news'], ['OpinionWay', 'www.opinion-way.com', 'publications'],
]
// 2ª porta (29/Dez/2026): o RSS do mesmo WordPress, do mesmo tipo de publicação. Desde ~25/12 a API do
// site da Cluster17 responde 403 e o /feed/ responde 200 com título, data e texto (as 10 mais novas):
// a fonte saía CEGA em toda rodada e a busca se refazia à mão. O controle dos 60 dias vale igual.
const lerRss = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
  const campo = (t) => ((it.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) ?? [])[1] ?? '').replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1')
  const t = Date.parse(campo('pubDate'))
  return { date_gmt: Number.isFinite(t) ? new Date(t).toISOString().slice(0, 19) : 'sem data', title: { rendered: campo('title') }, content: { rendered: campo('content:encoded') || campo('description') }, link: ent(campo('link')) }
})
for (const [nome, host, tipo] of WP) {
  let j, porta = ''
  try { j = JSON.parse(await texto(`https://${host}/wp-json/wp/v2/${tipo}?per_page=20&orderby=date`)) }
  catch (e) {
    try { j = lerRss(await texto(`https://${host}/feed/${tipo === 'posts' ? '' : `?post_type=${tipo}`}`)); porta = ` (pelo RSS; a API respondeu ${String(e?.message ?? e).slice(0, 40)})` }
    catch (e2) { console.log(`   ${nome}`); cega(`site ${nome}`, `API: ${String(e?.message ?? e).slice(0, 60)} · RSS: ${String(e2?.message ?? e2).slice(0, 60)}`); continue }
  }
  try {
    const ult = Array.isArray(j) ? Math.max(...j.map((p) => Date.parse(p.date_gmt + 'Z'))) : NaN
    if (!(ult > AGORA - 60 * 864e5)) { console.log(`   ${nome}${porta}`); cega(`site ${nome}`, 'nenhuma publicação nos últimos 60 dias'); continue }
    const novas = j.filter((p) => Date.parse(p.date_gmt + 'Z') >= DESDE)
    const pol = novas.map((p) => ({ p, iv: PERGUNTA.test(norm(p.content?.rendered ?? '') + ' ' + norm(p.title?.rendered ?? '')), tit: POLITICA.test(norm(p.title?.rendered ?? '')) })).filter((x) => x.iv || x.tit)
    console.log(`   ${nome}${porta}: ${novas.length} publicação(ões) no período, ${pol.length} a olhar (última ${quando(ult)})`)
    for (const { p, iv } of pol) console.log(`      ${iv ? '❗' : '•'} ${quando(p.date_gmt + 'Z')} ${ent(p.title?.rendered ?? '')} · ${p.link}`)
  } catch (e) { console.log(`   ${nome}`); cega(`site ${nome}`, String(e).slice(0, 100)) }
}
try {
  const h = ent(await texto('https://tolunacorporate.com/fr/enquetes-publiees/').then((s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')))
  const i = h.search(/INFLUENCES 2027|Intentions de vote à l.élection présidentielle/)
  if (i < 0 || !/Intentions de vote à l.élection présidentielle/.test(h)) { console.log('   Toluna Harris'); cega('site Toluna', 'a página não traz as intenções de voto conhecidas') }
  else console.log(`   Toluna Harris (sem data na página, os primeiros da lista): ${h.slice(i, i + 420)}…`)
} catch (e) { console.log('   Toluna Harris'); cega('site Toluna', String(e).slice(0, 100)) }
console.log('   sem leitura automática: Ipsos BVA, Verian, YouGov e Odoxa (bloqueiam ou não têm API): cobertos só pela imprensa, abaixo')

// ---------------------------------------------------------------- 3. Imprensa
console.log('\n== IMPRENSA (Google News; só título e veículo)')
const CONSULTAS = ['Ifop', 'Elabe', 'Toluna Harris', 'Ipsos BVA', 'OpinionWay', 'Odoxa', 'Verian', 'YouGov', 'Cluster17', 'CSA', 'Viavoice'].map((i) => `sondage ${i} présidentielle`)
  .concat(['sondage présidentielle 2027', '"intentions de vote" présidentielle', 'sondage exclusif présidentielle', 'sondage "second tour" présidentielle', 'étude "intention de voter" présidentielle'])
const manchetes = new Map()
let consultasOk = 0
await Promise.all(CONSULTAS.map(async (q) => {
  try {
    const x = await texto(`https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:${DIAS}d`)}&hl=fr&gl=FR&ceid=FR:fr`)
    consultasOk++
    for (const it of x.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const t = ent(it[1].match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''), d = Date.parse(it[1].match(/<pubDate>(.*?)<\/pubDate>/)?.[1] ?? '')
      if (t && d >= DESDE) manchetes.set(t, d)
    }
  } catch { /* contada em consultasOk */ }
}))
const SOND = /sondage|intentions? de vote|\bifop\b|\belabe\b|harris|ipsos|opinion ?way|odoxa|verian|yougov|cluster ?17|viavoice|barometre|enquete|scenario/
const deSondagem = [...manchetes].filter(([t]) => SOND.test(norm(t)) && POLITICA.test(norm(t))).sort((a, b) => b[1] - a[1])
if (consultasOk < CONSULTAS.length / 2 || deSondagem.length < 5) cega('imprensa', `${consultasOk} de ${CONSULTAS.length} consultas, ${deSondagem.length} manchete(s) de sondagem: a eleição tem dezenas por semana`)
else {
  console.log(`   ${consultasOk} de ${CONSULTAS.length} consultas · ${manchetes.size} manchetes, ${deSondagem.length} de sondagem da presidencial. Ler e casar com as fichas:`)
  for (const [t, d] of deSondagem.slice(0, 60)) console.log(`      ${quando(d)} ${t.slice(0, 170)}`)
  if (deSondagem.length > 60) console.log(`      … mais ${deSondagem.length - 60}: rodar com --dias menor`)
}

// ---------------------------------------------------------------- 4. Base MieuxVoter
console.log('\n== BASE MieuxVoter (issues, PRs e commits)')
try {
  const api = 'https://api.github.com/repos/MieuxVoter/presidentielle2027'
  const is = JSON.parse(await texto(`${api}/issues?state=all&sort=updated&per_page=40`)), co = JSON.parse(await texto(`${api}/commits?per_page=40`))
  if (!is.length || !co.length) cega('base', 'a API não devolveu issues ou commits')
  else {
    for (const i of is.filter((i) => Date.parse(i.updated_at) >= DESDE || (i.state === 'open' && /n'est pas|erron|erreur|corrig|format|json|yaml/i.test(i.title)))) console.log(`   ${i.pull_request ? 'PR' : 'issue'} #${i.number} ${i.state} ${quando(i.updated_at)} ${i.title}`)
    for (const c of co.filter((c) => Date.parse(c.commit.author.date) >= DESDE && !/🤖|^Merge/.test(c.commit.message))) console.log(`   commit ${c.sha.slice(0, 8)} ${quando(c.commit.author.date)} ${c.commit.message.split('\n')[0]}`)
  }
} catch (e) { cega('base', String(e).slice(0, 100)) }

// ---------------------------------------------------------------- 5. Wikipedia
console.log('\n== WIKIPEDIA (edições da página de sondagens)')
for (const [l, titulo] of [['en', 'Opinion_polling_for_the_2027_French_presidential_election'], ['fr', "Liste_de_sondages_sur_l'élection_présidentielle_française_de_2027"]]) {
  try {
    const j = JSON.parse(await texto(`https://${l}.wikipedia.org/w/api.php?action=query&prop=revisions&rvlimit=40&rvprop=timestamp|comment&format=json&titles=${encodeURIComponent(titulo)}`, { headers: { 'user-agent': 'poll-list-checker/1.0' } }))
    const rs = Object.values(j.query.pages)[0].revisions
    if (!rs?.length) { console.log(`   ${l}`); cega(`wikipedia ${l}`, 'página sem revisões (título mudou?)'); continue }
    const n = rs.filter((r) => Date.parse(r.timestamp) >= DESDE)
    console.log(`   ${l}: ${n.length} edição(ões) no período, a última da página em ${quando(rs[0].timestamp)}`)
    for (const r of n.slice(0, 8)) console.log(`      ${quando(r.timestamp)} ${(r.comment ?? '').slice(0, 120)}`)
  } catch (e) { console.log(`   ${l}`); cega(`wikipedia ${l}`, String(e).slice(0, 100)) }
}

console.log(cegas.length ? `\nVEREDITO: ${cegas.length} FONTE(S) CEGA(S): ${cegas.join(', ')}. O resto foi lido.` : '\nVEREDITO: TODAS AS FONTES LIDAS (o que elas dizem se lê acima)')
process.exitCode = cegas.length ? 1 : 0
