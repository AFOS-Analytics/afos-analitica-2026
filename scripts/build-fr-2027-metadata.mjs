/**
 * Metadados do bundle FRANCE 2027 presidential (v1, pré-eleitoral): README (cartão
 * do HF), DATASHEET, CITATION, licenças. Criado 08/Nov/2026.
 *
 * Roda DEPOIS de `build-fr-2027-dataset.mjs`, que gera os dados e o resumo.
 * O CHECKSUMS.txt é regerado no fim, cobrindo dados e metadados.
 *
 * ✍️ Regras de texto da casa: descreve a medição, não defende tese; afirma o que o
 * pacote é, sem pedir licença pelo que ele ainda não é; sem travessão.
 */
import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'fs'
import { join } from 'path'
import { createHash } from 'crypto'

const ROOT = process.cwd()
const OUT = process.env.FR2027_OUT || join(ROOT, '.cache', 'fr2027-dataset')
const R = JSON.parse(readFileSync(join(OUT, 'data', 'fr-2027-case-summary.json'), 'utf-8'))
// 1.1.0 (08/Nov/2026): entra a Kalshi, livro próprio
// 1.2.0 (10/Nov/2026): séries até 10/Nov e nota da ficha da Ifop renumerada pela Commission
// 1.3.0 (12/Nov/2026): séries até 12/Nov; preço da Polymarket com 2 casas e livro de vitória inteiro (até 80 contratos) desde 12/Nov
// 1.4.0 (17/Nov/2026): IFOP/LCI 27-29/Out passa a citar a 10351 na fonte (PR #347); manchetes passam pelo classificador atual
// 1.4.1 (18/Nov/2026): séries até 18/Nov, sem mudança de método
// 1.4.2 (19/Nov/2026): séries até 19/Nov; pesquisas 409 listas (392 publicáveis), entram Elabe 10375 e Présitrack 10372; sem mudança de método
// 1.5.0 (20/Nov/2026): séries até 20/Nov; entram YouGov 10382 e Ifop 10384; publicável passa a exigir a forma de lista da presidencial (1º turno com 6 nomes ou mais, 2º turno com 2), regra que nesta versão não tira nenhuma lista
// 1.5.1 (20/Nov/2026, noite): séries até 20/Nov; ficha pendente 10392 (Ifop-Fiducial/Sud Radio); manchetes do dia; sem mudança de método
// 1.5.2 (21/Nov/2026, noite): séries até 21/Nov; Ruffin retira a candidatura (manchetes); sem mudança de método
// 1.5.9 (29/Nov/2026): mesmos dados da 1.5.8; README, DATASHEET e CITATION.cff passam a citar o DOI do Harvard Dataverse
// 1.5.11 (01/Dez/2026): publicável passa a exigir pergunta feita aos inscritos (polls.csv); saem 2 listas, 10228 e 10141; séries até 01/Dez
// 1.5.12 (02/Dez/2026): séries até 02/Dez; entram Cluster17/Politico 10404 e Ifop/LCI, Le Figaro, Sud Radio 10405 (18 listas); sem mudança de método
// 1.5.13 (03/Dez/2026): séries de mercado e imprensa até 03/Dez; pesquisas sem mudança; sem mudança de método
// 1.5.14 (03/Dez/2026): notice_url no endereço novo da Commission (sem /notices/; os antigos dão 404); Kalshi até 03/Dez noite; sem mudança de método
// 1.5.15 (04/Dez/2026): séries até 04/Dez; notice_url no link que a listagem da Commission passou a dar em 04/Dez (/medias/fichiers/open/N); pesquisas sem mudança
// 1.5.16 (05/Dez/2026): séries de mercado e de imprensa até 05/Dez; pesquisas sem mudança
// 1.5.17 (06/Dez/2026): séries de mercado e de imprensa até 06/Dez; ficha 10414 (Toluna Harris Interactive/RTL) entre as pendentes; listas publicadas sem mudança
// 1.5.18 (07/Dez/2026): séries de mercado e de imprensa até 07/Dez; pesquisas sem mudança
// 1.5.19 (08/Dez/2026): séries até 08/Dez ~02:30 UTC, dia da Weekly Nº 3; pesquisas sem mudança
// 1.5.20 (08/Dez/2026, noite): séries até 08/Dez ~21:00 UTC; ficha 10419 (Odoxa) entre as pendentes; listas publicadas sem mudança
// 1.5.21 (09/Dez/2026, noite): séries até 09/Dez ~23:57 UTC; listas publicadas e pendentes sem mudança
// 1.5.22 (12/Dez/2026, noite): séries até 12/Dez ~22:53 UTC; fichas 10423 (Ifop) e 10424 (OpinionWay) entre as pendentes; listas publicadas sem mudança
// 1.5.23 (12/Dez/2026, 23:40 UTC): séries até 12/Dez ~23:40 UTC; listas publicadas e pendentes sem mudança
// 1.5.24 (15/Dez/2026, 17:45 UTC): séries até 15/Dez; listas publicadas e pendentes sem mudança
// 1.5.25 (15/Dez/2026, 22:00 UTC): séries até 15/Dez ~21:30 UTC; entra a lista da OpinionWay/RCF, La Vie (ficha 10406, campo 25-26/11), publicável desde 15/Dez 17:53
// 1.5.26 (17/Dez/2026, ~01:00 UTC): séries até 16/Dez ~23:30 UTC; +30 listas publicáveis (437 -> 467): Elabe 10430, Ifop 10423, Ipsos BVA 10415, Odoxa 10419 (conferida no relatório do instituto); pendentes 10414, 10424 e 10433
// 1.5.27 (17/Dez/2026, ~22:40 UTC): séries até 17/Dez; +3 listas publicáveis (467 -> 470): OpinionWay Présitrack 5, ficha 10424; pendentes 10414, 10433, 10434 e 10436
// 1.5.28 (18/Dez/2026, ~03:00 UTC): séries até a madrugada de 18/Dez; listas publicadas e pendentes sem mudança
// 1.5.29 (18/Dez/2026, ~23:15 UTC): séries até 18/Dez ~23:00 UTC; +8 listas publicáveis (470 -> 478): Ifop/LCI, Le Figaro, Sud Radio, ficha 10434, campo 14-16/12; pendentes 10414, 10433 e 10436 (encolhimento declarado de fr-pending-notices)
// 1.5.30 (19/Dez/2026, ~20:15 UTC): séries até 19/Dez ~20:00 UTC; listas publicadas e pendentes sem mudança; manchetes até a coleta de 19/12 19:46
// 1.5.31 (20/Dez/2026, ~23:15 UTC): séries até 20/Dez ~23:00 UTC; listas publicadas e pendentes sem mudança; manchetes até a coleta de 20/12 18:25
// 1.5.32 (21/Dez/2026, ~18:30 UTC): séries até 21/Dez ~18:15 UTC; listas publicadas e pendentes sem mudança; manchetes até a coleta de 21/12 12:25
// 1.5.33 (22/Dez/2026 BRT, ~00:15 UTC de 23/12): séries até 23/Dez ~00:05 UTC; +13 listas Toluna Harris (10442 de 15-17/12 e 10414 de 2-3/12, 491 publicáveis); pendentes 3 -> 2 (encolhe declarado); manchetes até a coleta de 22/12 18:25
// 1.5.34 (24/Dez/2026): séries até 24/Dez 18:00 UTC; datas dos turnos 11/04 e 25/04/2027 (antecipadas pelo Élysée em 23/12; eram 18/04 e 02/05) no README e no dataset; manchetes até a coleta de 24/12 18:25; pesquisas sem mudança (491 publicáveis, 2 pendentes)
// 1.5.38 (28/Dez/2026 BRT, ~00:45 UTC 29/12): só séries e manchetes; séries até 29/Dez 00:00 UTC (Kalshi 28/12 21:15), manchetes até a coleta de 28/12 18:25; pesquisas iguais (507 publicáveis, pendentes 0)
// 1.5.37 (27/Dez/2026 BRT, ~03:10 UTC 28/12): só séries e manchetes; séries até 28/Dez 03:00 UTC (vencer 01:00, Kalshi 02:45), manchetes até a coleta de 28/12 02:56; pesquisas iguais (507 publicáveis, pendentes 0)
// 1.5.36 (26/Dez/2026 BRT, ~19:10 UTC): só séries e manchetes; séries até 26/Dez ~18:30 UTC (vencer 17:00, Kalshi 17:45), manchetes até a coleta de 26/12 18:25; pesquisas iguais (507 publicáveis, pendentes 0)
// 1.5.35 (25/Dez/2026 BRT, ~01:20 UTC de 26/12): séries até 26/Dez ~01:15 UTC; +16 listas (YouGov/Le HuffPost 10436 de 9-15/12, OpinionWay/CNews 10433 de 14-15/12; 507 publicáveis); pendentes 2 -> 0 (encolhe declarado); manchetes até a coleta de 25/12 18:25
const VERSAO = '1.5.38'
// DOI do deposito no Harvard Dataverse, reservado em 29/Nov/2026 (scripts/harvard-fr2027.mjs).
// A citacao nao nomeia versao: o DOI resolve para a ultima.
const DOI = '10.7910/DVN/ILV2NZ'
const TITULO_HARVARD = 'AFOS · France 2027 Presidential Electoral Divergence Dataset (v1, pre-electoral)'
const K = R.kalshi
const REPO = 'AFOS-Analytics1/france-2027-presidential-divergence'
const P = R.polls

copyFileSync(join(ROOT, 'hf-assets', 'fr-2027', 'LICENSE-MieuxVoter-polls.txt'), join(OUT, 'polls', 'LICENSE-MieuxVoter.txt'))

const linhaMercado = (m) => `| \`${m.file}\` | \`${m.slug}\` | ${m.type} | ${m.rows} | ${m.snapshots} | ${m.from?.slice(0, 16) ?? '-'} | ${m.to?.slice(0, 16) ?? '-'} |`
const totalMercado = R.markets.books.reduce((a, m) => a + m.rows, 0)

const yaml = `---
license: cc-by-4.0
language:
- en
- pt
- es
- fr
pretty_name: AFOS France 2027 Presidential, prediction markets and polls side by side
tags:
- elections
- france
- prediction-markets
- polymarket
- kalshi
- opinion-polls
- political-risk
- forecasting
size_categories:
- 1K<n<10K
configs:
- config_name: winner
  data_files: data/winner.csv
- config_name: advance_to_runoff
  data_files: data/advance-to-runoff.csv
- config_name: first_round_winner
  data_files: data/first-round-winner.csv
- config_name: on_the_ballot
  data_files: data/on-the-ballot.csv
- config_name: kalshi_winner
  data_files: data/kalshi-winner.csv
- config_name: voting_intentions
  data_files: polls/fr-voting-intentions.csv
- config_name: press
  data_files: press/fr-press-timeline.csv
---
`

const corpo = `![AFOS France 2027 Presidential Electoral Divergence](banner.png)

# AFOS France 2027 Presidential: prediction markets and polls, side by side

[![Harvard Dataverse DOI](https://img.shields.io/badge/Harvard%20Dataverse-${DOI.replace(/\//g, '%2F')}-a51c30)](https://doi.org/${DOI})

**English** · [Português](#português) · [Español](#español)

Every price and every poll in this bundle was recorded **before the vote**. The first round is on **11 April 2027** and the runoff on **25 April 2027**. The official result lands in a later version, so anyone can check both instruments against it without taking our word for anything.

Live panel: [afos-analytics.com/en/dashboard/fr](https://www.afos-analytics.com/en/dashboard/fr) · Version ${VERSAO}

## What is inside

| part | content |
|---|---|
| **Market, Polymarket** | ${totalMercado} price observations in 4 books, from ${R.markets.series_starts_utc.slice(0, 16)} UTC |
| **Market, Kalshi** | ${K.rows} price observations in the win book (\`${K.event}\`), from ${K.from?.slice(0, 16)} UTC, plus the log of all ${K.captures} captures |
| **Polls** | ${P.lists} voting-intention lists; ${P.publishable_lists} of them are publishable (official notice, sum, shape and registered-voter checks), from ${P.pollsters} pollsters, fieldwork ${P.fieldwork_from} to ${P.fieldwork_to}: ${P.first_round_lists} first-round lists and ${P.runoff_matchups} runoff matchups |
| **Press** | ${R.press.rows} headlines from a fixed list of ${R.press.outlets_on_list} French outlets, in ${R.press.daily_records} daily ${R.press.daily_records === 1 ? "record" : "records"} |
| **Reference** | pollster table: 2022 first-round error against the official result, and formal actions by the Commission des sondages |

### Market books

| file | Polymarket event | type | rows | snapshots | first (UTC) | last (UTC) |
|---|---|---|---|---|---|---|
${R.markets.books.map(linhaMercado).join('\n')}

- **mutually-exclusive**: only one outcome happens (who wins the election, who tops the first round).
- **independent-binary**: each contract is its own yes/no question (who advances to the runoff, who is on the ballot); prices do not add up to 100.
- \`price_pct\` is the implied probability in points from 0 to 100. \`volume_usd\` is the cumulative **notional** volume of the contract since it opened, as Polymarket reports it: taker-side contracts traded x USD 1. It is not the cash that changed hands and not money at stake today (checked on 24/11/2026 against Polymarket's trade records: one contract showed 88,386 of volume for USD 88 paid).
- A snapshot is stored when any contract of the book moves 0.5 points or more (checked at most once an hour), with a forced snapshot every 4 hours. A book that does not move has few snapshots, and that is a measurement too.
- Placeholder contracts listed by the exchange before a candidate exists ("Candidate A") are not prices and are left out.
- From 12 Nov 2026, about 15:50 UTC, \`price_pct\` is stored with 2 decimals (0.01 point); earlier rows are in steps of 0.1 point. From the same time, the win book stores up to 80 contracts; before, it stored the 20 highest, so the smallest contracts of that book are missing from earlier snapshots.

### Kalshi book

\`data/kalshi-winner.csv\` is the same question as the Polymarket win book, priced on a second exchange. The two books are **never added or averaged**: fees, liquidity and the people trading differ, and the distance between them is a measurement of its own.

- \`last_price_pct\`, \`bid_pct\`, \`ask_pct\` are in points from 0 to 100 (cents per contract). \`volume_contracts\` and \`open_interest_contracts\` are counted in **contracts**. At Kalshi's face value of USD 1 per contract, \`volume_contracts\` x 1 is notional USD, the same convention as Polymarket's \`volume_usd\`; AFOS shows the two side by side in dollars and never adds them up.
- \`last_trade_at_utc\` is the time of the last trade, read from the trades endpoint. It is the freshness of the price; the contract's own update stamp is not.
- Each capture runs every 30 minutes. A row is stored when a contract moves 0.5 points or more, when a new contract appears, or every 4 hours. \`data/kalshi-captures.csv\` logs **every** capture, stored or not, with its check: prices must sum to 85 to 120 and the leader must have a bid and an ask (\`passed_check\`, \`defects\`, \`warnings\`).

Source: Kalshi (kalshi.com), market \`${K.event}\`.

### Polls

\`polls/fr-voting-intentions.csv\` has one row per candidate per list. Each list is checked against the official notice listing of the **Commission des sondages** (tag 2027-Présidentielle): the notice number must exist and name the same pollster. \`notice_check\` says the outcome (\`matches\`, \`mismatch\`, \`no-notice-cited\`, \`not-on-2027-listing\`), and \`publishable\` is true only when the notice matches, the list sums to 97 to 103, it has the shape of a presidential list (first round: 6 names or more; runoff: 2) and, since v1.5.11, the question was put to registered voters (first question base in the source's \`polls.csv\`). Lists that fail stay in the file with \`publishable\` false; those whose notice check fails are also listed with the reason in \`polls/fr-notice-mismatches.csv\`. \`polls/fr-pending-notices.csv\` lists official notices with voting intentions that the source has not structured yet.

**Erratum (v1.5.11, 01 Dec 2026).** Two lists that versions up to 1.5.10 carried as \`publishable\` true are now false. Their rows and figures are unchanged. \`20260708_0709_cl_A\` (Cluster17 for Le Point, notice 10228) asks whom respondents wish to see win, put to the general population, not a voting intention (MieuxVoter/presidentielle2027#332). \`20260201_0206_if_A\` (IFOP for Têtu, notice 10141) measures 742 LGBT+ registered voters; the sample size in the source, 10,196, is another base of that notice. Both keep \`notice_check\` \`matches\`. Version 1.0 on Harvard Dataverse (same data as v1.5.9) still carries both as publishable.

Resolved case: the four IFOP/LCI lists with fieldwork 27 to 29 Oct cited notice 10352 until 16 Nov 2026. The Commission first posted that notice as the file \`10352-pres-iv-ifop-lci-3-novembre.pdf\` on 04 Nov and republished it as \`10351-pres-iv-ifop-lci-3-novembre.pdf\` on 05 Nov; on the listing, 10352 is a different survey. Since 16 Nov 2026 the source cites 10351 (MieuxVoter/presidentielle2027#347), and the four lists are checked and publishable. Earlier versions of this bundle flag them \`mismatch\`.

Poll figures come from the open dataset [MieuxVoter/presidentielle2027](https://github.com/MieuxVoter/presidentielle2027) (MIT License, copyright 2025 Mieux Voter; the notice is in \`polls/LICENSE-MieuxVoter.txt\`). AFOS adds the notice check and the English columns; no poll number is typed by hand.

### Press

\`press/fr-press-timeline.csv\` holds headline, outlet, publication time and link, nothing else. The outlet list is fixed (\`press/fr-outlet-list.csv\`) and carries no political label. Each headline is classified again by the current collector rules when the bundle is built, so a headline that an earlier version of the rules let in is left out of the timeline (${R.press.dropped_by_current_classifier ?? 0} in this version); \`raw/fr-press-archive.json\` keeps every daily record as it was stored.

## What this bundle does not do

- It does not subtract a market price from a poll number. The market pays on **winning the election**; a poll measures **first-round voting intention**. They are different quantities, and the difference would have no unit.
- It does not average polls from an aggregator. The panel shows a simple average per candidate with the number of lists behind it; this bundle gives the lists themselves.
- It does not filter what fails a check: it flags it and says why.

## Português

Todo preço e toda pesquisa deste pacote foram registrados **antes da urna**. O 1º turno é em **11 de abril de 2027** e o 2º turno em **25 de abril de 2027**. O resultado oficial entra numa versão posterior, e aí qualquer pessoa confere os dois instrumentos contra ele sem precisar confiar na nossa palavra.

| parte | conteúdo |
|---|---|
| **Mercado, Polymarket** | ${totalMercado} observações de preço em 4 livros (vencer, mais votado no 1º turno, vai ao 2º turno, estará na cédula), desde ${R.markets.series_starts_utc.slice(0, 16)} UTC |
| **Mercado, Kalshi** | ${K.rows} observações de preço no livro de vitória, desde ${K.from?.slice(0, 16)} UTC, mais o diário das ${K.captures} capturas |
| **Pesquisas** | ${P.lists} listas de intenção de voto; ${P.publishable_lists} delas são publicáveis (conferência da ficha oficial da Commission des sondages, da soma, da forma e da base de inscritos), de ${P.pollsters} institutos, campo de ${P.fieldwork_from} a ${P.fieldwork_to} |
| **Imprensa** | ${R.press.rows} manchetes de uma lista fixa de ${R.press.outlets_on_list} veículos franceses |

- Os dois livros de mercado **nunca são somados nem tirados em média**: taxas, liquidez e quem negocia são diferentes, e a distância entre eles é uma medição própria. O volume da Kalshi é contado em contratos; ao valor de face de US$ 1 por contrato, vira volume nocional em dólares, a mesma convenção do \`volume_usd\` da Polymarket (contratos do lado tomador x US$ 1, não o dinheiro pago; conferido em 24/11/2026). Os dois aparecem lado a lado e nunca somados.
- O pacote **não subtrai** preço de pesquisa. O mercado paga **vencer a eleição**; a pesquisa mede **intenção de voto no 1º turno**. São grandezas diferentes, e a diferença não teria unidade.
- Desde 12/11/2026, por volta das 15:50 UTC, o preço da Polymarket é gravado com 2 casas decimais (antes, de 0,1 em 0,1 ponto), e o livro de vitória guarda até 80 contratos (antes, os 20 maiores).
- Lista que não passa na conferência fica no arquivo, marcada com o motivo.
- **Errata (v1.5.11, 01/12/2026):** duas listas que eram publicáveis até a v1.5.10 deixam de ser; as linhas e os números não mudam. A \`20260708_0709_cl_A\` (Cluster17/Le Point, ficha 10228) pergunta quem a pessoa deseja que vença, à população geral. A \`20260201_0206_if_A\` (IFOP/Têtu, ficha 10141) mede 742 eleitores inscritos LGBT+. A versão 1.0 no Harvard Dataverse ainda traz as duas como publicáveis.
- Pesquisas da base aberta da [Mieux Voter](https://github.com/MieuxVoter/presidentielle2027) (licença MIT). Dados sob CC BY 4.0. Nada aqui é convite a apostar.

## Español

Todo precio y toda encuesta de este paquete se registraron **antes de la votación**. La 1ª vuelta es el **11 de abril de 2027** y la 2ª vuelta el **25 de abril de 2027**. El resultado oficial entra en una versión posterior, y entonces cualquiera puede cotejar los dos instrumentos con él sin tener que confiar en nuestra palabra.

| parte | contenido |
|---|---|
| **Mercado, Polymarket** | ${totalMercado} observaciones de precio en 4 libros (ganar, más votado en la 1ª vuelta, pasa a la 2ª vuelta, estará en la papeleta), desde ${R.markets.series_starts_utc.slice(0, 16)} UTC |
| **Mercado, Kalshi** | ${K.rows} observaciones de precio en el libro de victoria, desde ${K.from?.slice(0, 16)} UTC, más el registro de las ${K.captures} capturas |
| **Encuestas** | ${P.lists} listas de intención de voto; ${P.publishable_lists} de ellas son publicables (cotejo de la ficha oficial de la Commission des sondages, de la suma, de la forma y de la base de inscritos), de ${P.pollsters} encuestadoras, campo de ${P.fieldwork_from} a ${P.fieldwork_to} |
| **Prensa** | ${R.press.rows} titulares de una lista fija de ${R.press.outlets_on_list} medios franceses |

- Los dos libros de mercado **nunca se suman ni se promedian**: comisiones, liquidez y quién negocia son distintos, y la distancia entre ellos es una medición en sí. El volumen de Kalshi se cuenta en contratos; al valor nominal de 1 USD por contrato, es volumen nocional en dólares, la misma convención del \`volume_usd\` de Polymarket (contratos del lado tomador x 1 USD, no el dinero pagado; verificado el 24/11/2026). Los dos aparecen lado a lado y nunca se suman.
- El paquete **no resta** precio de encuesta. El mercado paga **ganar la elección**; la encuesta mide **intención de voto en la 1ª vuelta**. Son magnitudes distintas, y la diferencia no tendría unidad.
- Desde el 12/11/2026, hacia las 15:50 UTC, el precio de Polymarket se guarda con 2 decimales (antes, de 0,1 en 0,1 punto), y el libro de victoria guarda hasta 80 contratos (antes, los 20 mayores).
- La lista que no pasa el cotejo queda en el archivo, marcada con el motivo.
- **Errata (v1.5.11, 01/12/2026):** dos listas que eran publicables hasta la v1.5.10 dejan de serlo; las filas y las cifras no cambian. La \`20260708_0709_cl_A\` (Cluster17/Le Point, ficha 10228) pregunta quién desea la persona que gane, a la población general. La \`20260201_0206_if_A\` (IFOP/Têtu, ficha 10141) mide a 742 electores inscritos LGBT+. La versión 1.0 en Harvard Dataverse todavía trae las dos como publicables.
- Encuestas de la base abierta de [Mieux Voter](https://github.com/MieuxVoter/presidentielle2027) (licencia MIT). Datos bajo CC BY 4.0. Nada aquí es una invitación a apostar.

## Files

- \`data/*.csv\` market series (Polymarket books and \`kalshi-*.csv\`) · \`data/fr-2027-case-summary.json\` counts of this build
- \`polls/\` voting intentions, notice checks, pending notices, MIT notice
- \`press/\` headline timeline and the outlet list
- \`raw/\` the records exactly as AFOS stored them (field names in Portuguese)
- \`reference/pollsters.json\` the pollster table of the live panel (field names in Portuguese)
- \`CHECKSUMS.txt\` SHA-256 of every file

## Reproducibility

The bundle is built from the daily backup of the AFOS database that is versioned in the public repository [AFOS-Analytics/afos-analitica-2026](https://github.com/AFOS-Analytics/afos-analitica-2026) (\`backup/neon/\`), with \`scripts/build-fr-2027-dataset.mjs\` and \`scripts/build-fr-2027-metadata.mjs\`. No live API is read at build time.

## Licenses

Data: **CC BY 4.0**. Poll figures: MIT, from Mieux Voter (see above). Code in the repository: Apache 2.0. Nothing here is an invitation to bet.

## Citation

See \`CITATION.cff\`. Harvard Dataverse DOI: **[${DOI}](https://doi.org/${DOI})**. Cite: *Felipe, Andre, 2026, "${TITULO_HARVARD}", https://doi.org/${DOI}, Harvard Dataverse.*

The citation names no version number on purpose: the DOI resolves to the latest release. Live mirror: https://huggingface.co/datasets/${REPO}
`
writeFileSync(join(OUT, 'README.md'), yaml + '\n' + corpo)

writeFileSync(join(OUT, 'DATASHEET.md'), `# Datasheet: AFOS France 2027 Presidential (v${VERSAO})

**Motivation.** To keep, side by side and on the record before the vote, what prediction markets and published polls said about the 2027 French presidential election. They are different quantities; the useful fact is where and when they disagree.

**Creator.** AFOS Analytics (afos-analytics.com).

**Composition.** ${totalMercado} Polymarket price observations in 4 books; ${K.rows} Kalshi price observations in the win book, with a log of ${K.captures} captures; ${P.lists} poll lists (${P.publishable_lists} publishable) from ${P.pollsters} pollsters; ${R.press.rows} press headlines from ${R.press.outlets_on_list} outlets. Election: first round 2027-04-18, runoff 2027-05-02. Official result: not yet available (status: ${R.status}).

**Collection.** Polymarket public prices read every 30 minutes by the AFOS server, stored on movement of 0.5 points or a 4-hour heartbeat. Kalshi public market data read every 30 minutes, same storage rule, every capture logged with its check. Polls collected twice a day from the Mieux Voter open dataset and checked list by list against the Commission des sondages notice listing. Press collected three times a day from RSS feeds of a fixed outlet list.

**Preprocessing.** Placeholder contracts removed; market series starts ${R.markets.series_starts_utc}. Poll lists failing the notice check are kept and flagged. Column names and check labels translated to English; raw records kept as stored.

**Uses.** Research on prediction markets, polling and political risk. Not betting advice.

**Distribution.** Hugging Face (live mirror) and Harvard Dataverse (DOI ${DOI}), CC BY 4.0 (poll figures MIT).

**Maintenance.** Updated by AFOS Analytics; the result version follows the official count.
`)

writeFileSync(join(OUT, 'CITATION.cff'), `cff-version: 1.2.0
title: "AFOS France 2027 Presidential: prediction markets and polls, side by side"
version: "${VERSAO}"
type: dataset
authors:
  - name: "AFOS Analytics"
doi: "${DOI}"
url: "https://huggingface.co/datasets/${REPO}"
license: CC-BY-4.0
`)

const lista = (dir, base = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? lista(join(dir, d.name), join(base, d.name)) : [join(base, d.name)])
const arquivos = lista(OUT).filter((f) => f !== 'CHECKSUMS.txt').sort()
writeFileSync(join(OUT, 'CHECKSUMS.txt'), arquivos.map((f) =>
  `${createHash('sha256').update(readFileSync(join(OUT, f))).digest('hex')}  ${f.replace(/\\/g, '/')}`).join('\n') + '\n')
console.log('metadados ok:', arquivos.length, 'arquivos com checksum; repo', REPO)
