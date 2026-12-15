# AFOS Analytics — Atualização Completa (EUA, midterms de 03/Nov/2026)

## 🧊⛔ PAINEL DOS EUA CONGELADO desde 15/Dez/2026: NÃO RODAR sem ordem nova do André

A cobertura das midterms 2026 terminou em 09/Nov com a Tradeoff №16 (publicada, sem disparo por decisão do André). Em 10/Nov o André decidiu congelar o painel só depois da última disputa projetada pela AP; ela veio em 12/Dez (2º turnos da Louisiana) e o congelamento foi em 15/Dez, por ordem dele: resultado no cartão de abertura (projeção da AP: Câmara 260 D x 175 R, Senado 56 D, com 2 independentes, x 44 R; a certificação dos estados não é a régua), aviso de cobertura encerrada, preço fixo da véspera 02/Nov 22:00Z (`public/us-congelado/`, montado por `scripts/build-us-congelado.ts`), os 9 mercados de 2026 fora da coleta de 30 min e os crons `refresh-us-polls` e `refresh-us-press` removidos.

⛔ Este comando **não roda** sobre o painel dos EUA e não publica peça nova dos EUA. Se for pedido, avisar que o painel está congelado e perguntar. O que ainda vem, só com ordem: dataset v2 padrão-ouro e relatório v1.1 depois da certificação. → `memory/project_painel_eua_congelado.md`

## 🌐 Rede externa: rodar ANTES, se não estiver na rede de casa (17/Set/2026)

```bash
npm run rede:afos        # 0 LIMPA · 2 DOMINIO_INTERCEPTADO (imprime o export) · 1 SEM_ACESSO
export AFOS_BASE=https://afos-analitica-2026.vercel.app   # só se o veredito for 2
```

🔴 Numa rede com inspeção de TLS (FortiGate), **só `www.afos-analytics.com` chega reassinado**: todo leitor local cai com `UNABLE_TO_VERIFY_LEAF_SIGNATURE` enquanto Vercel, GitHub, HF, Neon, Resend, TSE e Polymarket passam. O `AFOS_BASE` troca o **host de leitura** para o alias de produção (mesmo `dpl_`, conferido por `vercel inspect`), e os 13 leitores locais leem dele via `scripts/lib/base-afos.mjs`. ⛔ **Nunca desligar verificação de certificado.** ⛔ Links públicos (email, feed, sitemap, `llms.txt`) continuam no domínio canônico. Chamadas `curl` deste comando: trocar `https://www.afos-analytics.com` por `${AFOS_BASE:-https://www.afos-analytics.com}`. → `memory/reference_rede_com_inspecao_tls_fortigate.md`

Passada completa no painel `/dashboard/us`: ler o mercado, atualizar as pesquisas, atualizar a imprensa, conferir a tela nos três idiomas e publicar o que mudou.

## ⚠️ Leia isto antes: o painel dos EUA é quase todo AUTOMÁTICO

Esta é a diferença que muda tudo em relação ao `/atualizar-brz`. **No Brasil o comando ESCREVE a análise**, em três JSONs de prosa editorial. **Aqui não existe prosa editorial escrita por rodada.** O painel dos EUA lê dado medido e o desenha; o texto ao redor é fixo e vive nos componentes.

| Peça | Quem atualiza | Cadência |
|---|---|---|
| Mercado (8 contratos) | cron `refresh-elections` → Neon | a cada 30 min, automático |
| Generic ballot | cron `refresh-us-polls` → Neon | 07:10 UTC, automático |
| Imprensa | cron `refresh-us-press` → Neon | 07:20, 13:20 e 19:20 UTC, automático |
| `public/us-polls-data.json` | **este comando** | manual, é o piso de segurança |
| `public/us-press-archive/{data}.json` | **este comando**, ETAPA 3.1 | manual. É o ARQUIVO da imprensa e o piso do painel |

Ou seja: **na maioria dos dias não há nada a publicar, e isso é sucesso, não falha.** Este comando serve para conferir que os três automatismos estão vivos, atualizar o piso versionado e relatar o que se moveu. Se a conclusão honesta for "tudo em dia, nada a commitar", essa é a entrega.

⛔ **NÃO existe etapa de tradução aqui.** Os JSONs do Brasil têm pipeline de tradução porque carregam prosa; o arquivo dos EUA é dado medido e não tem variante por idioma, de propósito. Não procurar por `.en.json`/`.es.json` deste lado, não criar.

## 🚀 O atalho das etapas de MERCADO, criado em 09/Set/2026

```bash
npm run rodada:usa                          # etapas 1, 1.7 e 4, na ordem certa
node scripts/rodada-us.mjs --sem-trava      # pula os 8 minutos, e a série sai DEGRADADA
```

🔑 **A ordem é o ponto, e ela não é óbvia: a ETAPA 4 depende da 1.7, não o contrário.** A trava é quem **certifica** a leitura, e a série lê a certificada. **Medido em 09/Set:** rodei a série antes de a trava terminar e ela respondeu com a certificada da **véspera, 21,1h de idade**, avisando em toda linha que aquilo não era o preço de agora e imprimindo **+0,00pp em todo o par binário**. Veredito tecnicamente correto e inútil, do tipo que se lê como "nada se moveu" e vira frase falsa no relatório.

⛔ **Ele não roda a ETAPA 3 nem a 6**: não chama o cron da imprensa, que escreve em produção, não commita e não publica.

🖥️ **E ele NÃO roda o conferidor de tela: imprime o comando pronto**, com os 5 preços e a média já extraídos e formatados. O motivo é que a tela serve **cache** e a leitura sai com `fresh=1`, então as duas podem discordar por minutos sem nada estar errado. Rodar o portão automaticamente ali produziria reprovação de coisa certa, e isso gasta o crédito do portão.

## ETAPA 1: Ler o mercado ao vivo

🔴 **O LEITOR É ESTE, e não um `curl` lido à mão:**

```bash
node scripts/ler-mercado.mjs            # EUA; --pais=br para o Brasil; --json para encadear
```

⚠️ **Corrigido em 07/Set/2026: o script existia desde 04/Set e não era citado em comando NENHUM.** Ele nasceu porque a leitura vinha sendo redigitada a cada rodada a partir da régua abaixo, e redigitar é uma chance nova de supor errado. **Medido na própria rodada de 07/Set:** segui o `curl` desta etapa, escrevi o leitor à mão e ele quebrou na primeira execução, porque supus que `d.house` era array quando a resposta traz `{title, slug, markets: [...]}`. Script não citado é script que não roda.

📌 Ele já aplica as duas travas da rota, aceita as duas formas de `outcomePrices`, separa placeholder de mercado com preço, soma cada distribuição contra o portão de 95 a 105, e **se recusa a devolver silêncio**: zero preço em todos os grupos sai como defeito de leitura, com código 1.

A chamada que ele faz por baixo, para quando for preciso olhar o cru:

```bash
curl -s "https://www.afos-analytics.com/api/polymarket?country=us&fresh=1"
```

**OBRIGATÓRIO o parâmetro de país E o `fresh=1`.** São duas travas diferentes e as duas já falharam.

- Sem `?country=us` a rota devolve o **Brasil**, byte por byte, e a leitura passa despercebida porque vem bem-formada.
- 🔴 **Sem `&fresh=1` a rota devolve o CACHE**, com carimbo de tempo antigo, e a captura é de minutos atrás sem avisar.

⚠️ **O cache não é inofensivo.** Medido em 10/Ago/2026: a leitura sem `fresh=1` às 17:20 UTC voltou com `fetchedAt=17:11:04`, e uma segunda chamada às 17:29 voltou com o **mesmo** carimbo. Com `fresh=1` a Câmara estava em **D 86.50% x R 12.50%**, contra **D 85.50% x R 14.50%** do cache: o lado republicano estava errado em **2.00pp**. As faixas mudaram muito mais, com `houseSeats` indo de 205.55% para 151.65% na mesma chamada.

📌 **Conferir o `fetchedAt`, não o valor.** Duas chamadas com `fetchedAt` idêntico não são duas medições, são a mesma leitura comparada com ela mesma, e diferença zero ali é tautologia e não confirmação. Esta é a mesma defesa que a trava de captura já aplica: ela usa `fresh=1` nas duas leituras e **falha fechada quando os dois `fetchedAt` são iguais**.

Oito chaves, e a natureza delas não é a mesma:

| Chave | O que é | Natureza |
|---|---|---|
| `house` | probabilidade de cada partido controlar a Câmara | binário |
| `senate` | probabilidade de cada partido controlar o Senado | binário |
| `asScheduled` | a eleição acontece no prazo | binário |
| `houseSeats` | faixas de cadeiras republicanas na Câmara | **distribuição** |
| `senateSeats` | faixas de cadeiras republicanas no Senado | **distribuição** |
| `governors` | faixas de governos estaduais republicanos | **distribuição** |
| `turnout` | faixas de comparecimento | **distribuição** |
| `popularVoteMargin` | faixas de margem do voto popular | **distribuição** |


### 🔌 A FORMA dos campos, porque o silêncio aqui já custou uma leitura

**`outcomes` e `outcomePrices` chegam como ARRAY JÁ DESSERIALIZADO, não como string JSON.** Medido nos dois países em 04/Set/2026:

```
outcomes      : object -> ["Yes","No"]
outcomePrices : object -> ["0.895","0.105"]
```

⛔ **Não chamar `JSON.parse` neles.** O array vira a string `"0.895,0.105"` na coerção, o parse lança, e se a chamada estiver dentro de um `try/catch` que devolve valor neutro, o mercado é contado como **sem preço**. Foi o que aconteceu em 04/Set: a leitura imprimiu `house 9 mercados, 0 com preco` nos três binários, o que se lê como fonte degradada e era o leitor.

✅ **Aceitar as DUAS formas**, porque o `gamma-api` direto, que é o fallback manual, entrega string:

```js
const arr = (v) => {
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v.trim()) { try { const p = JSON.parse(v); return Array.isArray(p) ? p : [] } catch { return [] } }
  return []
}
```

🔍 **Os dois sinais que denunciam esse defeito, e são baratos:** zero em **todos** os grupos ao mesmo tempo acusa o leitor, não o mundo, porque apagão total é mais provável do meu lado; e a própria resposta se contradiz, com `degraded: false` e `failedCount: 0` ao lado de "nenhum preço". → `memory/feedback_o_cliente_devolve_desserializado_e_o_failopen_engoliu.md`

📌 **Esta seção existe porque a régua era SILENCIOSA quanto à forma**, não porque ela dizia o contrário. Silêncio sobre tipo é convite a supor, e a suposição custou uma rodada.

⚠️ **Os contratos `house` e `senate` trazem 9 mercados cada, mas só 2 têm preço.** Os outros sete são placeholders do Polymarket ("Party A" a "Party F" e "another party") e vêm com `outcomePrices` como **array VAZIO** (`[]`), medido em 04/Set. Isso é normal, não é degradação. Quem contar "9 mercados" e reportar isso como cobertura está contando fantasma.

### O portão das distribuições: 95% a 105%
Uma distribuição só sobe à tela se as faixas somarem entre 95% e 105%.

⚠️ **E não é só um que reprova.** Reprovação intermitente é o estado NORMAL de vários desses livros, não notícia. Quem decide é a série das últimas 24h, não o instante. → `memory/reference_portao_de_corte_duro_em_grandeza_ruidosa.md`

🔴 **E a taxa NÃO se decora, ela se mede. Régua de 11/Out/2026, por eu ter achado este número ERRADO aqui.** Esta linha dizia *"medido em 04/Set sobre 37 dias: `governors` e `turnout` passam 27 de 37 dias cada, ou seja reprovam cerca de um dia em quatro"*. Medido hoje, sobre a série inteira:

```bash
npx tsx scripts/estado-dos-portoes.ts --estatisticas
```

| livro | passa em | mediana da soma |
|---|---|---|
| `governors` | **82,06%** de 970 | 99,00% |
| `turnout` | **44,88%** de 938 | 102,80% |
| `houseSeats` | 40,76% de 817 | **105,80%**, acima do corte |
| `senateSeats` | 83,20% de 506 | 100,40% |
| `popularVoteMargin` | **0,00%** de 632 | 153,50% |

⛔ **Os dois nunca foram iguais, e a frase os tratava como par.** O `governors` passa em quatro de cada cinco capturas e o `turnout` em menos da metade: dizer "reprovam um dia em quatro" para os dois errava o `turnout` por quase o dobro. A mediana explica por quê, e ela é o número que importa: livro com mediana **acima** de 105 reprova por desenho, não por acidente.

📌 **A série cresce ~48 pontos por dia**, então qualquer taxa escrita aqui envelhece. O comando acima é a resposta, e o `--estatisticas` existe desde 11/Out exatamente porque este número estava decorado em DOIS lugares, aqui e no `/weekly-usa`, e os dois estavam velhos.

**O `popularVoteMargin` é outro caso: está REPROVADO SEMPRE** e é coletado todo dia mesmo assim, para guardar série. Ele é o mercado que um dia permitiria o cruzamento limpo, porque mede a mesma grandeza da pesquisa. Reportar a soma dele quando perguntarem, e **nunca publicá-lo como se valesse**.

🚦 **E desde 15/Set/2026 a pergunta "isto merece nota?" tem medidor, para as cinco de uma vez:**

```bash
npm run portoes:usa                                          # entra na rodada:usa como passo 4/4
npx tsx scripts/estado-dos-portoes.ts --soma=governors:94.20  # conferir uma soma específica
```

⚠️ **Corrigido em 15/Set/2026: a régua acima estava escrita e nada na rodada a media.** O passo 1 imprime `❌` e `✅` e para aí, e a decisão saía de cabeça ou de rodar o `check-distribuicao.ts` uma vez por mercado. Medido no dia, custou quatro comandos à mão: `governors` e `houseSeats` saíram os dois com `❌` na mesma leitura e são **coisas opostas**, porque `governors` fecha em **80,78%** das capturas e `houseSeats` fecha em **36,17%**.

| leitura | o que quer dizer |
|---|---|
| `ESTADO NORMAL` | hoje o book fez o que ele faz na maioria das capturas. Não é notícia |
| `EVENTO` | hoje ele fez o CONTRÁRIO do que faz sempre, e está confirmado. Merece nota |
| `TRAVESSIA NAO CONFIRMADA` | a leitura ao vivo está do outro lado do corte e **nenhuma** captura gravada da janela concorda. **RELER** |
| `OSCILANDO` | o portão virou 2x ou mais em 24h: o corte está dentro do ruído do livro |
| `NA BORDA` | a menos de 1pp do corte, com a série parada: a próxima leitura pode virar por sobrepreço |
| `INDETERMINADO` | menos de 4 capturas na janela, ou série com menos de 20. **Não é "em ordem"** |

🔑 **`TRAVESSIA NAO CONFIRMADA` é a régua da trava de captura aplicada às faixas, e ela nasceu de um caso real no mesmo dia.** Às 16:11Z o `governors` leu **94,20%** e reprovou, com as 14 capturas gravadas da janela **todas acima** do corte; meia hora depois a leitura ao vivo deu **95,50%** e passou. A travessia existiu num instante que a grade de 30 minutos nunca gravou. **Uma leitura não é um preço, e também não é um estado de portão.**

📐 **E a deriva vence a borda:** valor perto do corte com a série parada é `NA BORDA`, mas se o livro andou mais do que o dobro da faixa de borda em 24h **E andou numa direção só**, a travessia é movimento e não sobrepreço. O `governors` veio de 101,30% e caiu 7pp numa direção só. ⚠️ A distância do corte **não some** nesse caso: ela vira ressalva na frase, porque uma travessia que parou a 0,80pp do corte pode voltar amanhã.

🧭 **O "E andou numa direção só" é de 29/Set/2026, e antes dele a cláusula era o PADRÃO.** `derivaPp` é **última menos primeira**, então ela é **cega à troca de direção**: um livro que oscila o dia inteiro e por acaso termina mais alto tem a mesma deriva de um que desceu em linha reta. O comentário do código sempre falou em *"quase monótona"* e *"sete pontos numa direção só"*, e **nada media isso**.

🔴 **O caso.** O `turnout` saiu `EVENTO` com *"a serie andou 5.1pp em 24h, o que e movimento do livro e nao ruido de sobrepreco"*. Ele não atravessou nada (0 viradas, 18 de 18 reprovando, 13,4pp do corte) e percorreu **47,70pp de caminho** para uma deriva de 5,10pp: **direcionalidade 0,11**, que é a **mediana do próprio livro**. Quarenta minutos depois a leitura ao vivo caiu de 118,40% a 109,80%, confirmando o vaivém.

📊 **A calibração, sobre 2.747 janelas** (`npx tsx scripts/calibrar-direcionalidade.ts`):

| | houseSeats | senateSeats | governors | turnout | popularVote |
|---|---|---|---|---|---|
| só `\|deriva\| > 2pp` | 48,8% | 26,5% | 52,8% | **66,6%** | 15,6% |
| **+ direcionalidade ≥ 0,5** | 4,5% | 12,7% | 4,7% | **4,0%** | 4,0% |

⚠️ **Uma cláusula que dispara em dois terços dos dias não discrimina, ela é o padrão.** O limiar de 0,5 é o decil superior: entre janelas com deriva, a direcionalidade tem mediana 0,22 e p90 0,52, e o caso fundador está em **0,69**.

📌 **Como LER a saída agora:** quando a deriva for grande mas o caminho for vaivém, o portão diz *"a soma andou Xpp mas em VAIVEM (caminho de Ypp, direcionalidade Z), entao o nivel de sobrepreco mexeu e isso NAO diz que o livro se moveu"*. **Essa frase não é ressalva, é o achado:** o que mexeu foi o nível de sobrepreço, e nada sobre a disputa. → `memory/feedback_a_deriva_e_cega_a_troca_de_direcao_e_andar_nao_e_passear.md`

🧪 `npx tsx scripts/testar-estado-do-portao.ts`, 65 casos e no CI, com 12 de 12 mutações reprovadas. A regra mora em `lib/us-market/estado-do-portao.ts` e importa 95 e 105 do `portao.ts`, que é o dono da régua desde 10/Ago.

🔬 **Quando uma distribuição reprovar e for preciso saber POR QUÊ**, não olhar as faixas a olho:

```bash
npx tsx scripts/check-distribuicao.ts --lista        # os slugs disponíveis
npx tsx scripts/check-distribuicao.ts senate-seats
```

Ele separa as três causas, que pedem ações opostas: **faixa duplicada ou buraco na partição** é defeito de coleta e se conserta no coletor; **excesso uniforme** é viés de book e a FORMA ainda serve; **excesso na cauda** é favorite-longshot, o centro serve e a cauda não. A distinção sai do teste do excesso uniforme, em `memory/reference_teste_do_excesso_uniforme.md`.

## ETAPA 1.7: TRAVA DE CAPTURA (bloqueante)

```bash
npx tsx scripts/capture-guard.ts --pais=us
```

**Sem `--pais=us` a trava confere o BRASIL** e devolve exit 0 sem ter olhado um único número americano. O padrão continua sendo o Brasil de propósito, para não mudar o comportamento de quem já a chamava.

Ela faz duas leituras separadas por 8 minutos e só libera se concordarem dentro de 0,20pp. O Polymarket é arbitrado em minutos: duas leituras que concordam são um preço, que discordam são um book em trânsito. Vigia os **5 preços que o painel publica** (Democratas e Republicanos na Câmara, os mesmos no Senado, e o contrato de calendário).

**Mercado de distribuição fica de fora**, igual à `inflation` do Brasil: dezenas de faixas finas oscilam entre si sem que a eleição tenha mudado, e vigiá-las com 0,20pp bloquearia todo dia. Trava que bloqueia todo dia é trava que alguém aprende a pular. Quem segura a qualidade das faixas é o portão de coerência de 95-105%.

🔑 **LER A ÚLTIMA LINHA, não o código de saída.** A trava termina com `VEREDITO: APROVADO` ou `VEREDITO: BLOQUEADO`, e **essa linha é a fonte de verdade**. O exit code é confirmação e pode se perder no caminho: medido em 10/Ago/2026 num ambiente onde **todo** comando voltava com exit 1, inclusive um `true`, porque o Git Bash montava o `C:` em `/cygdrive/c` e o invólucro escrevia num `/c/...` inexistente. A trava aprovou e quase foi lida como bloqueio.

⚠️ **Desempate rápido, sem esperar outros 8 minutos:** rodar `true` no mesmo shell. Se `true` também "falha", o exit code do ambiente não vale nada e vale a linha `VEREDITO:`.

- **exit 0**: usar os valores da **segunda** leitura, que é a mais recente e sobreviveu à confirmação.
- 🏁 **`VEREDITO: RESOLVIDO`** (exit 0, desde 05/Nov/2026): os três livros vigiados têm todos os contratos fechados nas duas leituras. Nada a certificar e **nada instável a registrar**: o preço final é o de resolução. Antes dele a trava saía BLOQUEADO nesse caso e mandava registrar book instável, o que era falso. Regra em `lib/us-market/livros-da-trava.ts`, 🧪 `npx tsx scripts/testar-livros-da-trava.ts` (21 asserções, no CI, 7 de 7 mutações pegas). Leitura degradada ou com o mesmo `fetchedAt` segue BLOQUEADA mesmo com tudo resolvido.
- **exit 1**: NÃO publicar. Recapturar. Persistindo em duas rodadas, o correto é registrar que o book está instável, não publicar número.
- **Ela falha fechada:** se as duas leituras vierem com o mesmo `fetchedAt`, ou se nenhum preço for lido, ela bloqueia e avisa. Tratar como bloqueio de verdade.

**Por que ela existe:** em 24/Jul/2026 o `/atualizar-brz` capturou o book num momento de spread largo e publicou. Metade dos deltas estava errada e **dois tinham o sinal invertido**. O snapshot passou por todos os validadores, porque era internamente coerente. O erro estava na entrada, não na aritmética, e nenhuma checagem sobre o JSON pega isso.

## ETAPA 2: Pesquisas

Rodar o `/atualizar-pesquisas-usa`, ou direto:

```bash
node scripts/parse-us-generic-ballot.mjs
```

🔴 **Conferir antes de commitar, e são DOIS defeitos possíveis.** O script escreve o arquivo de qualquer jeito; quem tem portão contra leitura vazia é o cron, não ele.

⚠️ **Só um dos dois encolhe o arquivo.** Em 01/Ago/2026 a coleta CRESCEU de 278 para 282 linhas e publicou lixo mesmo assim: uma linha saiu como **"Big Data Poll · D 914 x R 3,2"**, com o 914 sendo a amostra e o 3,2 a margem de erro. Conferir só o tamanho não pega isso.

🔴 **O PORTÃO É ESTE, e ele é bloqueante:**

```bash
node scripts/conferir-us-polls.mjs
```

⚠️ **Corrigido em 07/Set/2026: esta etapa carregava uma cópia ENFRAQUECIDA da régua do `/atualizar-pesquisas-usa`.** O `conferir-us-polls.mjs` existe desde 04/Ago e não era citado aqui, e a conferência à mão que ficava no lugar dele olhava a **soma das 5 primeiras linhas**. As 5 primeiras são sempre as mais recentes e as mais bem formatadas: coluna deslizada aparece onde a origem mudou de formato, e isso costuma ser no meio ou no fim da tabela. Em 04/Ago varrer as 351 achou 2 fora da faixa que a amostra de 5 nunca mostraria.

📌 O script varre **todas** as linhas, compara contra o `git HEAD`, e ainda responde de onde veio a variação: `COMPOSICAO`, `PESQUISA_NOVA`, `CORRECAO`, `PARADO` ou `INCONSISTENTE`. Termina em `VEREDITO: APROVADO` ou `REPROVADO`. **A régua completa, com os medidores de janela, defasagem e recorte, está no `/atualizar-pesquisas-usa`.**

Se o script cair, o mínimo à mão:

```bash
node -e "const a=require('./public/us-polls-data.json');const q=a.qualidade,m=a.mediaAfos;console.log('publicadas',q.publicadas,'= indice',q.doIndice??q.linhasLidas,'+ curadas',q.curadas||0,'| descartadas',q.descartadas,'(forma',q.descartadasPorForma+', valor',q.descartadasPorValor+')','| media',m&&m.vantagemDem);const mau=a.polls.filter(p=>!(p.dem>=15&&p.dem<=70&&p.rep>=15&&p.rep<=70&&p.dem+p.rep<=100));console.log('fora da regua entre as PUBLICADAS:',mau.length);const somas=a.polls.map(p=>p.dem+p.rep+(p.outros||0));const fora=somas.filter(s=>s<97||s>102);console.log('soma D+R+outros FORA da faixa 97-102:',fora.length,'de',somas.length,'(TODAS as linhas, nunca uma amostra)')"
```

**Não commitar** se: `publicadas` foi a zero ou caiu pela metade; `mediaAfos` veio nulo; sobrou linha fora da régua entre as publicadas; ou a soma Dem+Rep+outros não fecha perto de 100. **Soma que não fecha é a assinatura de coluna deslizada na origem.**

📌 **`descartadasPorValor` é o sinal de alarme.** Ele deve ficar em 0. Se subir, a Wikipédia mudou o formato da tabela e o lugar de olhar é o `parseTabela` do `lib/us-polls/collect.mjs`, não a régua.

⚠️ **Conserto de leitor exige DEPLOY.** O cron das 07:10 UTC roda o código publicado, não o do disco. Corrigir e só commitar deixa o robô publicando errado no dia seguinte.

## ETAPA 3: Imprensa

🚀 **O atalho é este, e ele faz a ETAPA 3 inteira, coleta e 3.1:**

```bash
npm run imprensa:usa                               # chama o cron em PRODUÇÃO e arquiva
node scripts/rodada-us-imprensa.mjs --ensaio       # coleta e mostra o que arquivaria
node scripts/rodada-us-imprensa.mjs --sem-cron     # não chama produção, só arquiva
```

⚠️ **Corrigido em 13/Set/2026: o atalho existia desde 10/Set e não era citado aqui**, o mesmo defeito que deixou o `conferir-us-polls` um mês sem rodar. Ele lê o segredo do `.env.local` sem o CR do Windows, separa 401 de 502, avisa canônico em ZERO e roda o snapshot. As seções abaixo seguem valendo como descrição do que cada peça faz.

📌 **"DIFERE do banco, preservado" em data encerrada é o estado normal, não defeito:** o arquivo guarda a coleta do momento em que foi arquivado, e o cron do dia seguiu gravando depois. Data encerrada nunca é reescrita.

⏳ **E a DATA CORRENTE só nasce depois do último cron do dia**, desde 15/Set/2026. Antes disso o arquivador a ADIA e imprime `⏳ data corrente ADIADA`. Motivo medido: arquivo criado cedo vira data encerrada com a coleta parcial quando o dia UTC vira (em 05/Set, tirado às 02:28Z bateu 0 de 10 com o banco). Nada se perde: o Neon guarda o registro do dia e a próxima passada o arquiva completo. O horário sai do `vercel.json`, não de constante. Data corrente que JÁ tem arquivo continua sendo regerada. Forçar a criação cedo: `--dia-corrente`. Regra em `lib/us-press/data-corrente.mjs`, 20 casos no CI.

⚠️ **O `--ensaio` do `imprensa:usa` CHAMA o cron de produção** (a coleta), só não arquiva. Rodar duas vezes é gravar duas vezes o registro do dia no Neon. Para só olhar o arquivo, `npx tsx scripts/snapshot-us-press.ts` sem `--apply`.

A coleta vive na rota do cron:

🔑 **O `$CRON_SECRET` NÃO existe no shell.** Ele vive no `.env.local`, que não é carregado no ambiente, e chamar com a variável crua devolve **`{"error":"Unauthorized"}` com HTTP 401**, fácil de confundir com segredo errado ou rota quebrada. Ler do arquivo:

```bash
S=$(grep '^CRON_SECRET=' .env.local | head -1 | cut -d= -f2- | tr -d '"'"'"'\r')
curl -s https://www.afos-analytics.com/api/cron/refresh-us-press \
  -H "Authorization: Bearer $S" | jq .
```

O `tr -d '\r'` não é enfeite: arquivo `.env` gravado no Windows carrega CR no fim da linha, o CR entra no cabeçalho e derruba a autenticação com o mesmo 401. Medido em 04/Ago/2026.

⚠️ **401 e 502 querem coisas opostas.** O 401 é só o segredo não ter chegado: corrigir a chamada e repetir é o certo. O 502 com `motivo` é o portão funcionando, e ali repetir não resolve, é a origem que precisa ser olhada.

Grava no Neon sob a chave `us-press`. Resposta boa tem `ok: true`, `lastUpdate` e o bloco `qualidade`. Resposta com `motivo: "nenhum item na lista; nada foi gravado"` **é o portão funcionando**: nada foi apagado.

### 3.1 ARQUIVAR a coleta, obrigatório (03/Ago/2026)

```bash
npx tsx scripts/snapshot-us-press.ts            # ensaio, não escreve
npx tsx scripts/snapshot-us-press.ts --apply
```

🔴 **Isto NÃO é opcional e não é só backup.** Sem este passo a imprensa existe apenas como linha de banco, que o upsert do dia sobrescreve. O script grava cada coleta em `public/us-press-archive/{data}.json` e atualiza `public/us-press-data.json`, que é o **piso de leitura** do painel quando o banco não responde.

**Contrato, igual ao do dataset do Hugging Face:** a data **corrente** pode ser regerada no dia, porque o cron roda 3x; **data encerrada nunca é reescrita**. O script mostra `🔒 data encerrada` para as antigas e avisa se alguma divergir do banco, preservando o arquivo. Erro em data passada se corrige por **errata**, não por reescrita.

⚠️ **O cron NÃO escreve esses arquivos**: em serverless o disco é efêmero. Quem versiona é este comando, e por isso os arquivos entram no commit da ETAPA 6.

### O que conferir na resposta

Além de `publicados` e `veiculosRepresentados`, olhar os campos de **procedência**, que existem desde 03/Ago:

| campo | o que diz |
|---|---|
| `publicadosComLinkCanonico` | vieram do RSS do próprio veículo, com a URL da matéria |
| `publicadosViaGoogleNews` | vieram do agregador, com link de redirecionamento opaco |
| `lidosEmFeedProprio` | quantos os **16** feeds próprios entregaram antes do filtro (a lista fixa tem **23 veículos**; nem todo veículo tem RSS próprio) |

📌 **`publicadosComLinkCanonico` em ZERO é alarme, não resultado.** Significa que os 16 feeds próprios não entregaram nada e tudo veio do Google, e a causa costuma ser feed que mudou de endereço, não semana sem notícia. Medido em 03/Ago em produção: **6 canônicos de 10**.

**Regras da seção, que não se negociam por rodada:** lista fixa de veículos, escolhida em 30/Jul, com o **papel** de cada um declarado; no máximo 2 matérias por veículo; e o coletor **não resume, não interpreta e não escolhe manchete por relevância**. Escolher veículo já é juízo editorial, e uma lista torta faria o painel ter opinião sem declarar que tem.

⛔ **A lista NÃO carrega inclinação política**, e o campo foi removido em 01/Ago/2026 por decisão do André: o rótulo era nosso e sem fonte, e divergia do AllSides em 13 de 22, para os dois lados. Fica o `tipo`, que é fato sobre o que a organização é.

⛔ **Não forjar user-agent de navegador** para passar pelos veículos que devolvem 403 (Washington Examiner, Cook Political Report, Sabato's). É bloqueio deliberado deles, e eles seguem entrando pelo Google News, que é acesso que autorizaram ao agregador.

## ETAPA 4: Superlativo, e ele se confere no BACKUP

```bash
node scripts/serie-do-contrato.mjs --pais=us
```

Um comando, e ele responde a pergunta inteira: por contrato binário, quantos pontos a série tem, desde quando, qual a faixa, e se o preço de agora é `RECORDE`, `PISO` ou `DENTRO`. Fecha a cauda cega do backup com a leitura certificada da ETAPA 1.7, e **se recusa a chamar de "agora" um carimbo com mais de 2h**. Serve o Brasil também, com `--pais=br`.

### 📍 E ANTES DELE: em qual ÁRVORE a série se mede (13/Out/2026)

```bash
npm run rodada:usa          # ele entra automaticamente, logo antes do passo 3
node -e "import('./scripts/lib/onde-medir-a-serie.mjs').then(m=>console.log(m.linhaDoVeredito(m.decidir(m.coletar()))))"
```

🔴 **A ETAPA 4 lê o `backup/neon` da ÁRVORE EM QUE ELA RODA, e nada conferia se aquela é a árvore com o backup mais novo.** Medido em 13/Out/2026 nesta própria passada: a árvore principal tinha o backup de **09/Out** e a destacada tinha o de **12/Out**, e a ETAPA 4 rodou na principal sem uma palavra sobre isso. Saída: **cinco superlativos sobre série encurtada**, cauda cega de 120 a 123h, e o contrato de calendário saindo `RECORDE_SOBRE_SERIE_CURTA`.

📐 **E o ganho da remedição foi EXATO, não teórico.** Na árvore principal o topo anterior do contrato de calendário aparecia como **98,50 de 07/Out**; com o backup inteiro ele é **98,90 de 09/Out**. O recorde de hoje sobrevive (99,05 supera os dois), mas o ponto de comparação estava errado em **0,40pp** e o veredito saía provisório. Em 09/Out o mesmo padrão produziu um "recorde" **falso**, corrigido por errata depois.

🕳️ **O pior não era a falta de diagnóstico, era o diagnóstico ERRADO que já existia.** O portão de cauda cega mede QUANTO a série está curta e, por isso, manda *"Regerar o backup antes de escrever isto"*. Nesse caso não há **nada** a regerar: o backup está pronto e commitado a um diretório de distância. A frase manda trabalho que não serve e, pior, faz concluir que a coleta está quebrada quando ela está boa.

🔑 **A distinção, e ela é a razão de o módulo existir:** a cauda cega mede o TAMANHO da defasagem, não **SE existe lugar onde a série está inteira**. São perguntas diferentes e as ações são opostas, regerar contra trocar de árvore. **Medida de tamanho não decide ação.**

| estado | o que fazer |
|---|---|
| `AQUI` | medir aqui: nenhuma árvore e nem o remoto têm backup mais novo |
| `OUTRA_ARVORE` | medir no caminho que ele nomeia. ⛔ **Não é caso de regerar backup** |
| `SO_NO_REMOTO` | **depende de ONDE você está, corrigido em 14/Out/2026.** Na árvore COMPARTILHADA: criar ou recriar a destacada, porque `git pull` ali **ABORTA** pelo trabalho da outra faixa. Numa árvore DESCARTÁVEL: `git pull --no-rebase` nela mesma, que ali não há caminho sujo. Sem saber qual é, ele imprime as **duas** e declara que não sabe |
| `INDETERMINADO` | **não pronunciar** `RECORDE` nem `PISO`: o tamanho da série é desconhecido |

🔴 **Por que a linha do `SO_NO_REMOTO` mudou, e o caso é instrutivo.** O estado disparou de verdade pela primeira vez em 14/Out, quando o backup do dia chegou ao remoto e nenhuma árvore o tinha. Rodando **de dentro** da destacada, a prescrição antiga mandava *"criar a árvore destacada e medir lá"*, ou seja criar o que já existe e medir onde eu já estava. É a mesma forma do defeito que a mutação do filtro de caminho próprio pegou em 13/Out: **conselho que aponta para o próprio pé.**

🔑 **PRINCIPAL ou VINCULADA é MEDIDO, nunca suposto:** na principal o `--git-dir` e o `--git-common-dir` apontam para o mesmo lugar; numa vinculada o primeiro cai em `.git/worktrees/<nome>`. ⚠️ E quem **decide** é a flag `--path-format=absolute` no `--git-common-dir`: rodando de um subdiretório, sem ela o git devolve `../.git` ali e a principal seria lida como vinculada, invertendo a prescrição.

⚠️ **LIMITE CONHECIDO, e ele não tem conserto automático:** o medidor ordena as árvores por **frescor de backup** e não sabe nada sobre **dono**. Se a outra faixa tiver um worktree com o backup mais novo, ele aponta para lá, e a resposta é factualmente certa e **operacionalmente errada**: não se mede nem se publica de dentro da árvore de trabalho alheia. Nesse caso a ação é trazer o backup para a SUA árvore, não ir medir na dela.

⚠️ **Ele AVISA e não bloqueia**, porque `DENTRO` sobrevive a backup atrasado. Quem não sobrevive é `RECORDE` e `PISO`, e esses o próprio passo 3 já marca. E **empate resolve a favor de `AQUI`**, de propósito: mandar trocar de árvore para ver o MESMO backup é custo sem ganho, e conselho que não paga é conselho que alguém aprende a ignorar.

📌 A data de cada árvore é a do **COMMIT** que tocou `backup/neon`, nunca o mtime, que o OneDrive reescreve ao reidratar arquivo. Mesma régua do "quem decide é o COMMIT, nunca o relógio" da ETAPA 6.1.

🧪 `node scripts/testar-onde-medir-a-serie.mjs`, **51 asserções e no CI**, com **12 de 12 mutações reprovadas**, que é a união MEDIDA dos dois conjuntos: as 7 de 13/Out seguem reprovando contra o código de hoje, reconferido em 14/Out, e as 5 do ramo de `ehPrincipal` entraram junto com ele. ⚠️ E o arnês se pagou na estreia: uma mutação **sobreviveu** aos 35 casos iniciais (apagar o filtro de caminho próprio, que sem ele manda "medir em /a" estando em /a), e uma **âncora não foi encontrada**, então aquela mutação não testou nada e não podia contar como reprovada. → `memory/feedback_mutacao_que_nao_aplica_parece_mutacao_que_sobreviveu.md`

### ⚖️ E desde 07/Set/2026 ele fecha o PAR BINÁRIO, cru e normalizado

⚠️ **A régua é de 18/Ago e o painel já publicava os dois lado a lado, mas nenhuma ferramenta de linha calculava isso: a conta era refeita à mão toda passada, e é a conta do NÚMERO DA MANCHETE.** Regra decidida que ninguém mede é regra que não roda.

📐 **A soma do par se move sem o meio se mover.** Medido em 07/Set na Câmara: o preço democrata ficou **parado em 87,50%** e o republicano subiu **+1,00pp**, levando a soma do par de 100,00% para 101,00%. Normalizado, o lado democrata **cedeu 0,87pp** sem o preço dele ter mexido um tique. Escrever "os democratas não se moveram" seria descrever o livro e não a disputa.

🏷️ **Δ que sobrevive à normalização é informação; Δ que some é spread.** O bloco marca com `DISCORDAM` exatamente os livros em que as duas leituras divergem, que são os únicos em que a distinção muda a frase.

🚀 **E desde 15/Set/2026 ele faz o mesmo par contra a CERTIFICADA ANTERIOR**, que é o Δ do relatório. O bloco de cima compara com o último ponto GRAVADO (a cauda cega) e em 13 e 15/Set imprimiu +0,00pp em tudo enquanto a conta contra a passada anterior era outra, feita à mão. A escolha da certificada anterior (a mais recente com 1h ou mais antes, pelo `fetchedAt` de dentro do arquivo) mora em `escolherCapturaAnterior`, com casos no CI. Medido no dia: Senado D e R **+1,00pp cru**, soma 99% → 101%, normalizado **−0,06/+0,06**, marcado DISCORDAM. É spread do livro, não a disputa.

⛔ **Dois desfechos não são um par só por serem dois.** Ele exige soma perto de 100, porque o que faz um par ser par é a EXCLUSIVIDADE e não a contagem. Sem isso, dois partidos menores de um livro brasileiro somando 1,20% virariam 50/50, número redondo e inventado. Quando recusa, ele **diz que recusou e por quê**, em vez de sumir com a linha.

🔴 **NÃO usar a rota `/api/market/history` para isto, e o motivo foi medido em 04/Set/2026.** O filtro de slug funciona nos EUA, mas a JANELA não:

| série | API com `days=90` | backup |
|---|---|---|
| Câmara | começa 29/Jul | 29/Jul |
| **Senado** | começa **08/Jun** | **14/Abr** |

O `days` trava em 90 e a resposta devolve **`truncated: false`**, porque esse campo fala do teto de 1.000 pontos e não da janela. Ou seja, ela diz "não truncado" escondendo 55 dias e 94 pontos. E é na parte escondida que moram os extremos: o topo democrata do Senado é **57,50% em 16/Abr**; dentro da janela ele aparece como 52,50%. Escrever "perto do topo" com o valor de hoje erraria a distância por 5pp, com a frase soando plausível. **Superlativo falso não dá erro.**

✅ **O dia 28/Abr/2026 foi EXPURGADO da série em 04/Set, por decisão do André.** Naquele dia, a partir das 11h45 UTC, o coletor gravou valores perto de 50% para livros sem relação nenhuma no mesmo segundo, inclusive **os dois lados do Senado americano ao mesmo tempo**, e depois eles decaíam de volta ao longo de até 8 horas. Sem isso, o contrato do STF do Brasil aparecia com topo de série 50,00 numa faixa real de 2,10 a 19,30.

980 pontos saíram do Neon, o backup foi regerado e a trilha das linhas removidas está em `data/erratas/precos-2026-04-28.json`. O expurgo é `scripts/expurgar-precos-contaminados.ts`, que exige `--dia=`, faz ensaio por padrão, grava a trilha ANTES do DELETE e se recusa a tocar em dia com menos de 30 dias.

⚠️ **O detector continua ligado e hoje reporta zero.** Se o `serie-do-contrato.mjs` voltar a imprimir um bloco `QUARENTENA`, é contaminação NOVA e o lugar de olhar é a coleta. A calibração dele: sobre os 971 instantes com 20 pontos ou mais, a fração de pontos entre 49% e 51% tinha **mediana 0,0% e p99 8,7%**; nos instantes de 28/Abr ela chegava a **91,8% e 100%**.

### A régua de escrita, que continua valendo

⚠️ **Nenhum superlativo entra sem checagem contra a série completa.** Vale para "recorde", "o mais alto", "a maior queda", "primeira vez", "do ciclo".

📏 **Escrever sempre "da série", com a data de início, nunca "do ciclo".** O primeiro ponto gravado da Câmara é de 29/Jul/2026 e o do Senado é de 14/Abr/2026; superlativo se apoia no primeiro ponto que EXISTE, não no dia em que alguém ligou a coleta.

### Se ainda assim for consultar a API, a armadilha do nome

🔴 **A armadilha específica dos EUA:** os contratos da Câmara e do Senado guardam os desfechos com o **mesmo nome**, `Democratas` e `Republicanos`. Consultar sem filtrar o mercado **cola as duas séries numa só** e o resultado parece legítimo:

```bash
# ERRADO: mistura Câmara e Senado numa série só
curl -s "https://www.afos-analytics.com/api/market/history?candidate=Democratas&days=30"

# CERTO: o prefixo do slug separa as duas casas
curl -s "https://www.afos-analytics.com/api/market/history?candidate=Democratas&country=which-party-will-win-the-house&days=30"
curl -s "https://www.afos-analytics.com/api/market/history?candidate=Republicanos&country=which-party-will-win-the-senate&days=30"
```

Medido em 01/Ago: sem filtro, 67 pontos, sendo 62 do Senado e 5 da Câmara.

⚠️ **`scripts/check-superlativo.ts` NÃO serve aqui**: ele tem o mercado presidencial do Brasil fixo no código. Quem serve é o `serie-do-contrato.mjs` do começo desta etapa, e a rota fica para orientação rápida, nunca para afirmar extremo.


### 🕳️ E ANTES de escrever RECORDE ou PISO: fechar a cauda cega (16/Out/2026)

```bash
node scripts/cauda-do-contrato-us.mjs      # entra na rodada:usa como passo 3.5/4
```

🔴 **POR QUE ELE EXISTE, e são DOIS superlativos falsos publicados.** O backup é diário e a série viva cresce o dia inteiro, então entre o último ponto gravado e agora existe uma CAUDA CEGA. O `serie-do-contrato.mjs` já a fechava, mas com a leitura **CERTIFICADA**, que é **UM ponto**, e um ponto não cobre uma janela.

💥 **O caso de 13/Out é o retrato:** o topo da série era **99,10**, tocado às **18:30Z**, **57 minutos ANTES** da certificada das 19:27Z, que marcava 99,05. O backup não tinha e a certificada não viu, então saiu **RECORDE sobre o valor errado**.

⚠️ **E o limiar `CAUDA_CEGA_ESPERADA_H = 26` nunca disparou nos dois casos**, porque as caudas reais moram em ~22h. Ele avisa sobre o **TAMANHO** da cauda; ele **não a FECHA**. São coisas diferentes.

🔑 **Por que a rota de histórico, que a régua proíbe:** a proibição continua valendo e é sobre **outra coisa**, a janela travada em 90 dias que esconde o começo da série do Senado. Para uma cauda de horas esse defeito **não existe**, e a rota é a única fonte com os pontos daquele intervalo.

🧪 **E não é aposta: o CONTROLE POSITIVO roda por série**, comparando rota e backup nas últimas 24h do gravado. Medido em 16/Out na Câmara democrata: **15 pontos de cada lado, mesmos valores e mesmos carimbos**. Série cujo controle não fecha sai `INDETERMINADO`, nunca "fechada".

| saída | o que fazer |
|---|---|
| `0` CAUDA FECHADA | o extremo do backup é o extremo de agora. Superlativo liberado |
| `1` INDETERMINADO | ⛔ **não é "nada novo"**, é não ter enxergado. Não escrever superlativo |
| `2` EXTREMO NA CAUDA | 🔴 o superlativo tem de usar o **valor da cauda**, não o do backup |

🧪 `node scripts/testar-cauda-cega.mjs`, **39 asserções e no CI**, com **12 de 12 mutações reprovadas**. O caso de 13/Out está plantado como regressão.


## ETAPA 5: Conferir a tela

O painel serve das três, então conferir as três:

```bash
for l in pt-BR en es; do curl -s -o /dev/null -w "$l %{http_code}\n" "https://www.afos-analytics.com/$l/dashboard/us"; done
```

🔴 **Mas o `curl` só responde o código HTTP, e neste painel isso NÃO é conferir a tela.** O painel dos EUA serve cache e busca o preço no CLIENTE: o número não está no HTML entregue. Grep ali devolve ausência com a tela correta, e o pior é o erro simétrico, porque ele encontraria a cópia dentro do dicionário de tradução mesmo com o componente NÃO montado. Entrega visual se confere com navegador.

```bash
node scripts/conferir-tela.mjs --pais=us --esperado=87.50,12.50,51.50,49.50,97.15,5.14
```

Ele abre as três telas, espera o fetch do cliente pousar e procura cada valor no TEXTO RENDERIZADO. ⚠️ **Passar os valores na convenção do INGLÊS**, com ponto decimal: ele converte sozinho para vírgula no pt-BR e no ES.

⭐ **Ele nasceu em 06/Set/2026 com dois defeitos que ele mesmo denunciou na estreia**, e os dois estão plantados em `scripts/testar-conferir-tela.mjs`, 20 casos: comparar `87.50` contra tela que escreve `87,50` reprovou DUAS telas corretas, e `includes('51.50')` deu verdadeiro numa tela que nem usa ponto decimal, porque o pedaço estava dentro de outro número. **Falso positivo que manda consertar o que está bom gasta o crédito do portão**, e acerto por acaso é indistinguível de acerto de verdade no relatório.

🏷️ **E desde 19/Out/2026 ele confere a ETIQUETA também, que era o buraco declarado desta etapa.**

De 06/Set a 19/Out a linha aqui dizia *"ele confere NÚMERO, não etiqueta: valor certo com rótulo errado passa por aqui, e essa é a classe de defeito que segue sem portão"*. ⚠️ **E não era hipótese:** a ordem dos valores que o passo acima monta vem da ORDEM em que a API devolve as linhas de cada livro, então no dia em que ela devolver o republicano primeiro o `--esperado` inteiro desloca e o conferidor antigo daria **VERDE**, porque os seis números continuariam todos na tela.

📏 **A régua NÃO é proximidade, e a medição é que decidiu.** Na tela de 19/Out: o valor certo está a **1 char** do rótulo nos quatro preços de controle, o `no-prazo` legítimo está a **25**, e o valor **republicano está a 21 chars** do rótulo "Democratas". Ou seja 25 tem de passar e 21 tem de reprovar: **nenhuma janela de caracteres separa os dois**, e uma janela de 60 deixaria passar a troca entre os dois lados do MESMO cartão.

✅ **A régua é: o valor é o PRIMEIRO número depois do rótulo**, que é como um humano lê um par rótulo-valor. Medida nos **18 casos** (6 valores × 3 idiomas): acerta nos 18, sem constante arbitrária.

🧬 **A cadeia de âncoras é ordenada**, porque `Democratas` aparece nos DOIS cartões e também na linha do normalizado: só a âncora do cartão (`Câmara ↗`, `Senado ↗`) distingue um do outro. O registro é `scripts/lib/rotulos-do-painel-us.mjs`.

| saída | o que quer dizer |
|---|---|
| `etiqueta 6/6` | cada número está sob o rótulo dele |
| `sob o rótulo veio X, esperado Y` | o número está na tela e **no lugar errado**. É o defeito que esta etapa não pegava |
| `ÂNCORA AUSENTE` | veredito **próprio**: o rótulo mudou de texto. ⛔ Não manda conferir número, manda consertar o registro |

⛔ **E ele exige que a CONTAGEM bata com o registro**, porque o `--esperado` é POSICIONAL: um valor a mais ou a menos deslocaria todos os pares e o portão passaria a conferir o número certo contra o rótulo do vizinho, que é exatamente o defeito que ele existe para pegar. Quando não bate, ele imprime os seis na ordem.

📌 **Medido na estreia, com os dois lados da Câmara TROCADOS entre si:** o contador antigo deu **6/6** e a etiqueta deu **4/6**, nomeando os dois. Com Câmara e Senado trocados de cartão, **2/6** e os quatro nomeados.

🔑 **Por que os rótulos estão num registro e não importados do componente:** o `const T` de `UsMarketSection.tsx` não é exportado, e importar um componente React num script de linha arrastaria JSX e a árvore do Next. **A cópia é aceitável aqui por uma razão só: ela não pode envelhecer em silêncio.** Toda âncora é procurada na tela VIVA em cada passada, e âncora não encontrada REPROVA o idioma nomeando-a. Tradução editada derruba o portão na primeira execução, em vez de deixá-lo verde sobre um rótulo que ninguém mais usa.

🧪 `node scripts/testar-conferir-tela.mjs`, de 20 para **104 asserções**, com **14 de 14 mutações reprovadas** no portão da etiqueta e **12 de 12** no da folga. ⚠️ **Na primeira rodada da folga, DUAS não aplicaram** por escape de barra no meu arnês, e mutação não aplicada parece mutação morta: as âncoras passaram a ser recortadas do PRÓPRIO arquivo. 🔴 **E ele estava FORA do CI desde 06/Set**, com as 20 asserções originais nunca rodando lá: entrou junto. ⚠️ Uma mutação sobreviveu na primeira rodada e era lacuna real do teste: eu conferia o `motivo` e não o `ok`, então devolver `ok: true` com o motivo certo passava.

### 🎯 A FOLGA DE OSCILAÇÃO, régua de 20/Out/2026, e ela nasceu de uma REPROVAÇÃO FALSA

🔴 **A ETAPA 5 reprovou os três idiomas sem nada estar errado em lugar nenhum.** A trava da ETAPA 1.7 certificou o contrato de calendário em **98.85** às 22:45:16Z; a tela, lida minutos depois, trazia **98,80**, e o conferidor comparava `achado !== esperado`, byte a byte.

📏 **O diagnóstico, antes de chamar de defeito:** três leituras com `fresh=1` deram 98.85 com o `fetchedAt` andando, e a rota **sem** `fresh=1`, que é a que a tela consome, buscou **ao vivo** (`idade 0.0 min`) e devolveu 98.80. O livro oscilou 0.05pp entre as duas horas. **A tela estava certa e a certificada também.**

🕳️ **O defeito era de FORMA, e é de uma classe que a casa persegue:** a cadeia tinha **duas tolerâncias para a mesma grandeza**, e a apertada era a **última**. A trava declara 0.20pp e, dentro disso, chama duas leituras de *um preço*. O portão seguinte exigia igualdade de byte. Então a trava podia certificar um valor que o portão seguinte reprovaria sempre que o livro respirasse.

⛔ **E a folga NÃO se calibra na série.** A primeira tentativa foi medir o passo do livro no backup, e ela é cega **duas vezes**:

| | medido em 20/Out, série inteira |
|---|---|
| intervalo mediano entre capturas | **270 min**, não os 30 que se supõe |
| passos com até 35 min | **22 de 357**, e todos `0.00pp` |
| resolução do valor gravado | **0.10pp** (`99.1`, `99.0`, `98.9`) |
| passo dos 4 livros de partido | granularidade de **1.00pp** |
| passo do `no-prazo` | p90 **0.20pp**, o único dos 5 abaixo do ponto inteiro |

🔑 **A série não consegue nem REPRESENTAR o 98.85.** Perguntar a ela o que acontece em 15 minutos devolve `0.00pp` sobre 22 pontos, o que se lê como "o livro não oscila" e é **quantização**. É a mesma armadilha do limiar da cauda de 18/Out, que supunha grade de 30 min contra uma grade medida de 4,5h. ✅ **Quem calibrou foi a medição AO VIVO**, e a folga não é número novo: é a que a cadeia já declarava.

✅ **O conserto tem DONO único**, `scripts/lib/tolerancia-de-preco.mjs`, e a trava de captura passou a **importar** dele. Duas cópias da mesma regra é o defeito que esta casa vive evitando, e eu ia criar a segunda.

🔒 **A trava de desenho, que é o que torna isto seguro:** a folga vale **só onde a posição está presa pelo rótulo**. A busca em texto livre segue **EXATA**, de propósito, porque o painel imprime dezenas de números e *"existe algum número a 0.20pp disto em algum lugar da tela"* passa por acaso. A mutação que afrouxa a busca solta está plantada e reprova.

📌 **E passar por folga não passa CALADO:**

| saída | o que quer dizer |
|---|---|
| `etiqueta 6/6` sem linha extra | os seis bateram **exatos** |
| `🎯 tela 98,80 contra certificado, 0.05pp DENTRO da folga` | passou, e o desvio está **impresso**. Desvio que não aparece no relatório vira crença |
| `sob o rótulo veio X, esperado Y · 1.85pp fora, folga 0.2pp` | reprovou, e a linha diz o **tamanho** |

⚠️ **O `exato` mede a FORMA, não o valor:** `98,8` e `98,80` são o mesmo número escrito de dois jeitos, e a tela que perder a segunda decimal sai marcada. Essa asserção nasceu de uma **mutação sobrevivente**.

🇧🇷 **O `--pais=br` não tem registro e segue conferindo só o número**, declarando `etiqueta NÃO conferida` na saída em vez de dar a impressão de ter conferido.

🔴 **O 6º valor, a média do generic ballot, depende do DEPLOY.** O comando pronto tira a média do arquivo LOCAL; a tela escolhe entre o arquivo PUBLICADO e o registro do Neon, e o arquivo só vence se o `lastUpdate` dele for mais novo (`lib/dashboard/us-static-data.ts`). Medido em 15/Set/2026: com a CBS no disco e sem deploy, a tela servia D+5,09 do Neon e o comando pedia D+5,36. Conferir antes do deploy com o valor do Neon; depois do deploy, com o do arquivo. 🔴 **E a média tem FOLGA ZERO no conferidor desde 27/Out/2026** (`folgaPp: 0` em `scripts/lib/rotulos-do-painel-us.mjs`). A folga de 0.20pp é dos preços, que respiram; a média não respira, ou a tela serve o arquivo novo ou o registro velho. Naquele dia a tela trazia D+7,53 com o arquivo publicado em D+7,60 e o portão passou "0.07pp DENTRO da folga". Reprovar ali é o sinal para forçar o Neon (Passo 3 do `/atualizar-pesquisas-usa`), não para afrouxar.

Sete seções, nesta ordem, aprovada pelo André em 28/Jul: cartão de apresentação, mercado de previsão, pesquisas para a Câmara, grafo do cruzamento, contexto estrutural, imprensa, limitações declaradas.

⚠️ **A aresta mercado × pesquisa do grafo é MUDA, de propósito.** O mercado dá a probabilidade de controlar a casa; a pesquisa dá a vantagem em pontos de voto. **Não se exibe Δpp entre elas**, e a aresta diz "sem Δ: grandezas diferentes". Em 2012 os democratas tiveram mais votos e menos cadeiras: a diferença pode ser inteiramente geografia. Se alguma rodada produzir um número que subtrai uma da outra, o número está errado por construção.

🏷️ **Todo número diz DE QUE ele é.** "85,50%" não basta: é a probabilidade de os **democratas** controlarem a **Câmara**. Validador não pega esse defeito, porque o valor está certo e o que falta é a etiqueta.

## ETAPA 6: Publicar, só se algo mudou

Se `public/us-polls-data.json` **ou** os arquivos de imprensa da ETAPA 3.1 mudaram:

1. `rm -rf .next && npm run build`
2. `npx vercel --yes --prod`
3. `git add public/us-polls-data.json public/us-press-archive public/us-press-data.json`
4. `git commit` com resumo do que se moveu, com Co-Authored-By
5. `git push origin main`

Se nada mudou, **não commitar por commitar** e dizer isso no relatório.

### 6.1 Dataset aberto no Hugging Face, `usa-2026-midterms-divergence`

O dataset lê o **backup diário do Neon** e o arquivo da imprensa, então ele muda todo dia mesmo sem pesquisa nova. 🚀 **Um comando, criado em 13/Set/2026:**

```bash
npm run hf:usa -- --ensaio                          # monta e confere, NÃO sobe
npm run hf:usa -- "mensagem do commit no HF"        # monta, confere, sobe e reconfere
```

Ele roda `build-us-2026-dataset.mjs`, `build-us-2026-metadata.mjs`, o portão de encolhimento, a subida e a conferência **depois**, com `conferir --exato`: todo arquivo do staging publicado com as mesmas linhas. **É o passo 5 que responde se publicou**, não a barra do envio, que mostra 0 bytes para arquivo já conhecido.

🔴 **Dois defeitos do `hf-upload-us2026.py` consertados no mesmo dia, com 19 casos em `scripts/testar-hf-upload-us2026.py`:**
- **O portão aprovava sem enxergar.** Qualquer exceção na leitura do HF virava "arquivo NOVO": certificado recusado ou rede caída davam `VEREDITO: APROVADO` e o `subir` seguia sem comparar nada. Agora só o 404 é novo; o resto é `NAO LIDO` e bloqueia.
- **O certificado de 12/Set foi resolvido à mão e não ficou em lugar nenhum.** O `httpx` do `huggingface_hub` usa o `certifi` e não conhece a raiz local que intercepta TLS no Windows. O script agora monta `certifi` mais as raízes do sistema e aponta `SSL_CERT_FILE`, só no Windows e só se ele não estiver definido. ⛔ Nunca desligar a verificação.

🐍 **E o `python` do PATH pode ser o STUB da Microsoft Store**, medido em 09/Out/2026. Ele imprime *"Python não foi encontrado"* e o orquestrador **para no portão** com `saiu != 0`, o que se lê como defeito do dataset e é ambiente. O interpretador real vive em `AppData\Local\Python\pythoncore-3.14-64`, e o desbloqueio é uma linha antes do comando:

```bash
export PATH="/cygdrive/c/Users/afos3/AppData/Local/Python/pythoncore-3.14-64:$PATH"
```

📌 Conferir com `python --version` antes de culpar o portão: `Python 3.14.0` é o real, a mensagem da loja é o stub.

⚠️ **Linha não é conteúdo:** rotação da imprensa com o mesmo tamanho sai como +0. O +0 prova que chegou, não que é idêntico.

🔴 **E `conferir --exato` SOZINHO não responde "o dataset está em dia?". Régua de 02/Out/2026.**

Ele compara o HF contra o **staging que já está no disco**, e **não reconstrói nada**. A própria docstring diz para que ele serve: *"a conferência DEPOIS de subir"*. Usá-lo como medidor de defasagem responde outra pergunta.

**Medido no dia:** o arquivo local tinha 464 publicadas e o `conferir --exato` imprimiu `464 vs 464 · VEREDITO: PUBLICADO CONFERE`, porque o staging em `.cache/us2026-dataset/` era da véspera, das 21:26. Com `--ensaio`, que **reconstrói** antes de comparar, o mesmo arquivo saiu **`464 no HF contra 465 no staging, +1`**: o dataset estava um dia atrás.

📌 **A régua: para saber se o HF está defasado, rodar `npm run hf:usa -- --ensaio`.** O `conferir --exato` é a prova de que a subida chegou, e só isso.

⏰ **E a ORDEM importa, porque o dataset lê o BACKUP e não o banco vivo.**

| automatismo | horário | o que eu versiono depois |
|---|---|---|
| cron da imprensa | 07:20 · 13:20 · **19:20Z** | o arquivo nasce a partir de **19:30Z** (ETAPA 3.1) |
| backup do Neon | ~19:45 a **20:59Z** | o dataset sobe **DEPOIS** dele (ETAPA 6.1) |

⚠️ **Subir o dataset antes do backup do dia publica as séries de mercado um dia atrás**, e elas só se corrigem na passada seguinte. Em 01/Out a subida saiu às 22:1xZ, depois do backup das 20:02Z, e veio completa; em 02/Out o `--ensaio` das 19:0xZ mostrava **+0 em todas as dez séries de mercado** justamente porque o backup ainda não tinha rodado.

📌 **As duas esperas são a mesma ideia:** deixar o automatismo terminar e só então versionar o que ele produziu. Quem versiona antes congela uma coleta parcial.

🔗 **E a ORDEM entre as duas não é só de relógio, é de CONTEÚDO: a ETAPA 3.1 vem antes da 6.1 porque o dataset LÊ o arquivo da imprensa.** Pensei em adiantar o dataset em 04/Out, quando o backup chegou antes da janela da imprensa (em 03/Out ele caiu às 18:28Z, uma hora antes das 19:30Z), e seria um defeito: o `press/us-press-timeline.csv` subiria **sem as matérias do dia**, e elas só entrariam na passada seguinte. Em 03/Out esse arquivo subiu com **+10**, que são exatamente os 10 itens arquivados minutos antes.

⛔ **Então backup presente não autoriza subir: autoriza subir DEPOIS de a imprensa estar arquivada.** Se o backup chegar primeiro, a espera que sobra é a da imprensa, e não o contrário.

🚀 **E desde 03/Out/2026 as duas esperas são MEDIDAS, pelo `npm run estado:usa`:**

```
⏳ data corrente ADIADA por desenho, não é atraso: a janela abre 19:30Z
     (último cron 19:20Z + 10 min de folga), faltam 2h17
⏳ backup   o backup de hoje ainda não chegou · último: 2026-10-02 · faixa observada 18:12 a 20:59Z em 8 rodadas
     a ETAPA 6.1 sobe DEPOIS dele: subir antes publica as 10 séries de mercado um dia atrás
```

⚠️ **Por que isso faltava:** esta passada tem duas travas de horário e nada as media. Em 02 e 03/Out eu calculei o tempo que faltava **à mão**, e em 02/Out quase subi o dataset antes do backup. Conta de relógio refeita à mão toda passada é a mesma esteira de sempre, e aqui ela tinha um agravante: eu tenho defeito gravado de aritmética de hora em bash, com `$((19*60+09))` reprovando por octal.

🔑 **O horário da imprensa agora é DERIVADO do `vercel.json`**, pela regra de `lib/us-press/data-corrente.mjs` (20 casos no CI). 🔴 **Até 03/Out o `estado:usa` tinha a conta inline, `>= 19 * 60 + 30`, e o comentário ao lado APONTAVA para o módulo dono enquanto o código o reimplementava.** O que a cópia literal não tinha: `ultimoCronDoDia` devolve `null` para agenda ilegível e o dono trata null como ADIAR, a direção que não congela nada. O número escrito à mão seguiria afirmando 19:30Z depois de a agenda mudar, e erraria em silêncio.

🧷 **E o backup tem TRÊS estados, não dois**, porque ele chega como **commit** em `backup/neon`:

| estado | o que fazer |
|---|---|
| commit de hoje **aqui** | a ETAPA 6.1 pode subir |
| commit de hoje **no remoto** e não aqui | 🔴 `git pull` ANTES de subir, senão sobe a série de ontem |
| sem commit de hoje | esperar. ⏰ A faixa OBSERVADA é 18:12 a 20:59Z em 8 rodadas, de 26/Set a 03/Out, e ela é observação e não promessa: em 03/Out eu publiquei "19:43 a 20:59Z" a partir de 4 rodadas e naquela tarde o backup caiu às 18:28Z, FORA dela. Quem decide é o COMMIT, nunca o relógio |

⛔ O estado do meio é o que engana: o `--ensaio` leria o backup de ontem e diria `+0` com toda a confiança.

⚠️ **Uma árvore só, dois terminais.** O `vercel --prod` publica o **estado inteiro do diretório**, inclusive alteração de outro terminal. Rodar `git status` antes e commitar por NOME de arquivo, nunca `git add -A`.

## Relatório final

Tabela curta com: os dois contratos de controle e a variação em pp desde a leitura anterior; a média do generic ballot no formato D+X,XX ou R+X,XX e a variação dela; quantas pesquisas e institutos entraram; a soma das faixas de cada distribuição, dizendo quais passaram no portão; quantas matérias de imprensa e de quantos veículos; e se houve deploy.

⚖️ **E a SOMA DO PAR de cada contrato binário, com o Δ normalizado ao lado do cru.** A régua é de 18/Ago/2026 e faltava neste relatório até 07/Set: sem ela, um dia de spread vira manchete de movimento, e um lado com preço congelado passa por "não se moveu" quando a probabilidade implícita dele andou. Sai pronto do `serie-do-contrato.mjs` da ETAPA 4.

## ESTILO

- **Sem travessão (—).** Vírgula, ponto ou parênteses.
- Variação em pp (↑0,55pp / ↓1,00pp) é formato técnico e é bem-vinda.
- **Relatar o cruzamento, sem juízo de valor.** O AFOS não diz quem tem razão entre o mercado e a pesquisa, nem quem vai ganhar. Diz o que cada um mede e o que cada um fez.
- Sem superlativo que a série não prove, e sem frase de série reciclada de rodada anterior: frase que era verdadeira com o valor antigo vira mentira com o novo.
