// Harvard Dataverse - France 2027 presidential (pre-electoral). Criado 29/Nov/2026.
//
// O deposito e o MESMO bundle do espelho do Hugging Face (.cache/fr2027-dataset),
// conferido byte a byte depois de publicar. Molde: harvard-publish-us2026.mjs,
// cujas regras valem aqui (trava de ingestao, ?format=original, directoryLabel,
// 403 com duas causas, descricao sem URL nem travessao).
//
// A ORDEM que fecha em UMA versao (licao do deposito dos EUA, que precisou de
// tres): 1) criar o dataset e ler o DOI reservado; 2) gravar o DOI no README e
// no CITATION.cff do bundle e subir no HF; 3) subir o bundle aqui; 4) publicar.
//
// O rascunho do Harvard nao esta funcionando para o Andre (29/Nov/2026): a
// publicacao e feita direto por este script, modo "publicar".
//
// Token: SO a variavel de ambiente DATAVERSE_TOKEN. Nunca em disco.
//
// Uso:
//   node scripts/harvard-fr2027.mjs criar                 cria o dataset, imprime o DOI
//   node scripts/harvard-fr2027.mjs subir <doi:...>       sobe os arquivos do bundle
//   node scripts/harvard-fr2027.mjs publicar <doi:...>    publica versao maior
//   node scripts/harvard-fr2027.mjs conferir <doi:...>    compara o publicado com o bundle
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const BASE = 'https://dataverse.harvard.edu'
const COLECAO = 'afos-analytics'
const ORIGEM = '.cache/fr2027-dataset'
const MODO = process.argv[2]
const PID = process.argv[3]

const TOKEN = (process.env.DATAVERSE_TOKEN ?? '').trim()
if (!TOKEN && MODO !== 'conferir') { console.error('DATAVERSE_TOKEN ausente no ambiente'); process.exit(1) }

const TITULO = 'AFOS · France 2027 Presidential Electoral Divergence Dataset (v1, pre-electoral)'
const DESCRICAO = 'AFOS Analytics records, side by side and before the vote, what prediction markets priced and what published polls measured about the 2027 French presidential election (first round 18 April 2027, runoff 2 May 2027). This is a pre-electoral release: every price and every poll in it was recorded before the vote, and the official result will be added in a later version. Market: four Polymarket books (win, first-round winner, advance to the runoff, on the ballot) and the Kalshi win book, kept as separate books and never averaged, read every 30 minutes since 8 November 2026 and stored on price movement or a heartbeat, with a log of every Kalshi capture. Volume is notional, contracts traded times USD 1. Polls: voting-intention lists from the Mieux Voter open dataset (MIT license), each checked against the official notice listing of the Commission des sondages; lists that fail the check stay in the file, flagged with the reason, and no poll figure is typed by hand. Press: headlines from a fixed list of 24 French outlets. Market prices pay for winning; polls measure vote intention in one round. They are different quantities, and the bundle never subtracts one from the other. Contains only public electoral data and no personal data. Observational research, not investment, betting or voting advice. DOI-backed release of the live mirror maintained at Hugging Face.'
const PALAVRAS = ['elections', 'France', 'presidential election', 'prediction markets', 'polls', 'political risk', 'electoral divergence', 'Europe', 'Polymarket', 'Kalshi', 'open data']

// Regra 5 do molde: a moderacao do Harvard barrou 9 publicacoes em 22/Jul por URL na descricao.
if (/https?:|www\.|\.com\b|\.fr\b/.test(DESCRICAO + TITULO) || new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]").test(DESCRICAO + TITULO)) { console.error('abortando: URL ou travessao no titulo ou na descricao'); process.exit(1) }

async function api(caminho, opcoes = {}) {
  const r = await fetch(BASE + caminho, { ...opcoes, headers: { ...(TOKEN ? { 'X-Dataverse-key': TOKEN } : {}), ...(opcoes.headers || {}) } })
  const t = await r.text()
  let j = null
  try { j = JSON.parse(t) } catch {}
  return { ok: r.ok, status: r.status, json: j, texto: t.slice(0, 500) }
}
const sha = (b) => createHash('sha256').update(b).digest('hex')
const listar = (dir) => readdirSync(join(ORIGEM, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? listar(dir ? dir + '/' + e.name : e.name) : [dir ? dir + '/' + e.name : e.name])

async function esperarDestravar(tentativas = 60, intervaloMs = 3000) {
  for (let i = 1; i <= tentativas; i++) {
    const r = await api('/api/datasets/:persistentId/locks?persistentId=' + PID)
    const travas = Array.isArray(r.json && r.json.data) ? r.json.data : []
    if (!travas.length) return true
    if (i === 1) console.log('   travado (' + travas.map((t) => t.lockType).join(', ') + '), esperando...')
    await new Promise((r2) => setTimeout(r2, intervaloMs))
  }
  console.error('   a trava nao zerou; abortando')
  return false
}

const campo = (typeName, value) => ({ typeName, multiple: false, typeClass: 'primitive', value })

async function criar() {
  const corpo = {
    datasetVersion: {
      license: { name: 'CC BY 4.0', uri: 'https://creativecommons.org/licenses/by/4.0/' },
      metadataBlocks: { citation: { displayName: 'Citation Metadata', fields: [
        campo('title', TITULO),
        { typeName: 'author', multiple: true, typeClass: 'compound', value: [{ authorName: campo('authorName', 'Felipe, Andre'), authorAffiliation: campo('authorAffiliation', 'AFOS-Analytics.com') }] },
        { typeName: 'datasetContact', multiple: true, typeClass: 'compound', value: [{ datasetContactName: campo('datasetContactName', 'AFOS-Analytics'), datasetContactAffiliation: campo('datasetContactAffiliation', 'AFOS-Analytics.com'), datasetContactEmail: campo('datasetContactEmail', 'founder@afos-analytics.com') }] },
        { typeName: 'dsDescription', multiple: true, typeClass: 'compound', value: [{ dsDescriptionValue: campo('dsDescriptionValue', DESCRICAO) }] },
        { typeName: 'subject', multiple: true, typeClass: 'controlledVocabulary', value: ['Social Sciences'] },
        { typeName: 'keyword', multiple: true, typeClass: 'compound', value: PALAVRAS.map((v) => ({ keywordValue: campo('keywordValue', v) })) },
      ] } },
    },
  }
  const r = await api('/api/dataverses/' + COLECAO + '/datasets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
  if (!r.ok || r.json?.status !== 'OK') { console.error('criacao falhou:', r.status, r.texto); process.exit(1) }
  console.log('DOI reservado: ' + r.json.data.persistentId)
}

async function subir() {
  const v = await api('/api/datasets/:persistentId/versions/:latest?persistentId=' + PID)
  if (!v.ok) { console.error('nao li o deposito:', v.status, v.texto); process.exit(1) }
  const ja = new Set(v.json.data.files.map((f) => (f.directoryLabel ? f.directoryLabel + '/' : '') + f.dataFile.filename.replace(/\.tab$/, '.csv')))
  const arquivos = listar('').sort()
  console.log(arquivos.length + ' arquivos no bundle, ' + ja.size + ' ja no deposito')
  for (const rel of arquivos) {
    if (ja.has(rel)) { console.log('ja   ' + rel); continue }
    if (!(await esperarDestravar())) process.exit(1)
    const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : ''
    const saida = execFileSync('curl.exe', ['-s', '-X', 'POST', BASE + '/api/datasets/:persistentId/add?persistentId=' + PID,
      '-H', 'X-Dataverse-key: ' + TOKEN, '-F', 'file=@' + join(ORIGEM, rel), '-F', 'jsonData=' + (dir ? '{"directoryLabel":"' + dir + '"}' : '{}')],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    const ok = /"status":"OK"/.test(saida)
    console.log((ok ? 'OK   ' : 'ERRO ') + rel + (ok ? '' : ' · ' + saida.slice(0, 220)))
    if (!ok) process.exit(1)
  }
  if (!(await esperarDestravar())) process.exit(1)
  console.log('upload completo')
}

async function publicar() {
  if (!(await esperarDestravar())) process.exit(1)
  const pub = await api('/api/datasets/:persistentId/actions/:publish?persistentId=' + PID + '&type=major', { method: 'POST' })
  console.log((pub.ok ? 'OK   ' : 'ERRO ') + 'publicacao: ' + pub.status + ' · ' + pub.texto.slice(0, 300))
  if (!pub.ok) {
    if (/validation scans/i.test(pub.texto)) console.error('-> MODERACAO: PARAR, nao insistir.')
    process.exit(1)
  }
}

// Sem token: le o que o PUBLICO ve. E o que decide se publicou.
async function conferir() {
  const v = await fetch(BASE + '/api/datasets/:persistentId/versions/:latest-published?persistentId=' + PID).then((r) => r.json())
  if (v.status !== 'OK') { console.log('NAO PUBLICADO: ' + JSON.stringify(v).slice(0, 200)); process.exit(1) }
  const d = v.data
  console.log('publicado: v' + d.versionNumber + '.' + d.versionMinorNumber + ' ' + d.versionState + ', ' + d.files.length + ' arquivos')
  const locais = new Set(listar(''))
  let iguais = 0, diferem = 0
  for (const f of d.files) {
    const rel = (f.directoryLabel ? f.directoryLabel + '/' : '') + f.dataFile.filename.replace(/\.tab$/, '.csv')
    if (!existsSync(join(ORIGEM, rel))) { console.log('   SEM PAR LOCAL ' + rel); diferem++; continue }
    locais.delete(rel)
    const buf = Buffer.from(await (await fetch(BASE + '/api/access/datafile/' + f.dataFile.id + '?format=original')).arrayBuffer())
    if (sha(buf) === sha(readFileSync(join(ORIGEM, rel)))) iguais++
    else { diferem++; console.log('   DIFERE ' + rel) }
  }
  for (const rel of locais) { console.log('   FALTA NO DEPOSITO ' + rel); diferem++ }
  console.log('iguais: ' + iguais + ' | diferem ou faltam: ' + diferem)
  console.log(diferem ? 'VEREDITO: NAO CONFERE' : 'VEREDITO: PUBLICADO CONFERE')
}

const MODOS = { criar, subir, publicar, conferir }
if (!MODOS[MODO] || (MODO !== 'criar' && !/^doi:10\.7910\/DVN\/[A-Z0-9]{6}$/.test(PID ?? ''))) {
  console.error('uso: node scripts/harvard-fr2027.mjs criar | subir|publicar|conferir doi:10.7910/DVN/XXXXXX'); process.exit(1)
}
MODOS[MODO]().catch((e) => { console.error('erro:', String(e).slice(0, 400)); process.exit(1) })
