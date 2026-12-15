# AFOS Analytics — Atualização do Generic Ballot (EUA, midterms 2026)

## 🧊⛔ PAINEL DOS EUA CONGELADO desde 15/Dez/2026: NÃO RODAR sem ordem nova do André

A cobertura das midterms 2026 terminou em 09/Nov com a Tradeoff №16 (publicada, sem disparo por decisão do André). Em 10/Nov o André decidiu congelar o painel só depois da última disputa projetada pela AP; ela veio em 12/Dez (2º turnos da Louisiana) e o congelamento foi em 15/Dez, por ordem dele: resultado no cartão de abertura (projeção da AP: Câmara 260 D x 175 R, Senado 56 D, com 2 independentes, x 44 R; a certificação dos estados não é a régua), aviso de cobertura encerrada, preço fixo da véspera 02/Nov 22:00Z (`public/us-congelado/`, montado por `scripts/build-us-congelado.ts`), os 9 mercados de 2026 fora da coleta de 30 min e os crons `refresh-us-polls` e `refresh-us-press` removidos.

⛔ Este comando **não roda** sobre o painel dos EUA e não publica peça nova dos EUA. Se for pedido, avisar que o painel está congelado e perguntar. O que ainda vem, só com ordem: dataset v2 padrão-ouro e relatório v1.1 depois da certificação. → `memory/project_painel_eua_congelado.md`

## 🌐 Rede externa: rodar ANTES, se não estiver na rede de casa (17/Set/2026)

```bash
npm run rede:afos        # 0 LIMPA · 2 DOMINIO_INTERCEPTADO (imprime o export) · 1 SEM_ACESSO
export AFOS_BASE=https://afos-analitica-2026.vercel.app   # só se o veredito for 2
```

🔴 Numa rede com inspeção de TLS (FortiGate), **só `www.afos-analytics.com` chega reassinado**: todo leitor local cai com `UNABLE_TO_VERIFY_LEAF_SIGNATURE` enquanto Vercel, GitHub, HF, Neon, Resend, TSE e Polymarket passam. O `AFOS_BASE` troca o **host de leitura** para o alias de produção (mesmo `dpl_`, conferido por `vercel inspect`), e os 13 leitores locais leem dele via `scripts/lib/base-afos.mjs`. ⛔ **Nunca desligar verificação de certificado.** ⛔ Links públicos (email, feed, sitemap, `llms.txt`) continuam no domínio canônico. Chamadas `curl` deste comando: trocar `https://www.afos-analytics.com` por `${AFOS_BASE:-https://www.afos-analytics.com}`. → `memory/reference_rede_com_inspecao_tls_fortigate.md`

## 🌳 Rodar numa árvore DESTACADA de `origin/main`, nunca na principal (21/Out/2026)

```bash
node scripts/arvore-completa.mjs     # monta C:/temp/afos-arvore-completa com origin/main, node_modules, .env.local e .vercel
```

🔴 O `main` local da árvore principal **não anda**, porque as duas faixas empurram de worktree. Em 21/Out ele estava **163 commits atrás** de `origin/main`, e a passada rodada ali usaria coletor, registros e base do git velhos. O atalho já existia e este comando não o citava: em 21/Out a árvore foi montada à mão, em seis chamadas. Commit, push e deploy saem de dentro dela. → `memory/feedback_a_rodada_roda_com_o_codigo_velho_da_arvore_principal.md`

Atualizar as pesquisas de intenção de voto para a Câmara dos Estados Unidos, que alimentam a seção "Pesquisas: voto para a Câmara" do `/dashboard/us`.

⚠️ **NÃO é o equivalente direto do `/atualizar-pesquisas-brz`.** No Brasil a fonte é a API do TSE, que é registro oficial obrigatório. Nos Estados Unidos **não existe registro obrigatório de pesquisa**, então a fonte é outra e a régua também.

## O que este comando NÃO faz

- **Não cobre Senado.** O generic ballot pergunta em quem o eleitor votaria para o Congresso no distrito dele. Não existe pergunta nacional equivalente para o Senado, porque só um terço das cadeiras está em disputa e cada uma é uma corrida estadual. Se aparecer pedido de "média do Senado", a resposta é que ela não existe, não que ainda não foi feita.
- **Não traduz nada.** O arquivo de saída é dado medido, e nome de instituto, data de campo, amostra e percentual não se traduzem. Ele **não tem variante por idioma, de propósito** (ver o cabeçalho de `lib/dashboard/us-static-data.ts`). O texto ao redor é que muda de idioma, e ele vive no componente. **Não procurar por uma etapa de tradução: ela não existe deste lado.**

## As duas fontes vivas, e por que são duas

| | Quem escreve | Quando | Para que serve |
|---|---|---|---|
| **Neon** (`analysisReport`, chave `us-generic-ballot`) | o cron `/api/cron/refresh-us-polls` | todo dia às **07:10 UTC** | é a **fonte viva**, o que o painel lê primeiro |
| **`public/us-polls-data.json`** | este comando, à mão | quando alguém roda | é o **piso de segurança**, lido quando o Neon não responde |

Em ambiente serverless não há repositório para gravar, então o cron **não escreve arquivo nenhum**. Por isso o arquivo do repositório envelhece entre deploys, e por isso rodar este comando de vez em quando não é redundante.

A lógica de leitura é **uma só**, em `lib/us-polls/collect.mjs`, usada pelos dois. Duas cópias da mesma regra foi o defeito que custou os rótulos de faixa do mercado em 29/Jul: convivem sem incidente até o dia em que uma é corrigida e a outra não.

## 🚀 O atalho, criado em 09/Set/2026

Os passos 1 a 4 são sempre a mesma sequência de sete comandos, na mesma ordem, e redigitá-los é a chance nova de esquecer um. Um comando roda a passada inteira:

```bash
npm run polls:usa                                   # a passada completa
node scripts/rodada-us-polls.mjs --sem-rede         # sem defasagem e índice x mundo, que saem à internet
node scripts/rodada-us-polls.mjs --sem-coleta       # só confere e mede o arquivo que já está no disco
```

Ele **PARA no portão do Passo 2** se o veredito for REPROVADO, porque os medidores dos passos seguintes leem o arquivo que a coleta acabou de escrever, e rodá-los sobre arquivo reprovado produz número que não se pode usar. Não desfaz o arquivo sozinho: desfazer apaga a prova de que a origem mudou.

⛔ **Ele não commita, não publica e não força o cron.** Orquestração apenas, sem regra própria: toda medição segue nos scripts chamados, e é assim que fica, para não nascer a segunda cópia de uma regra que já existe.

Os passos abaixo continuam valendo como a descrição do que cada peça faz e de como ler a saída.

## 🗺️ A TABELA MUDOU DE LUGAR, e ela pode mudar de novo (25/Set/2026)

🔴 **A Wikipédia tirou a tabela do generic ballot do corpo do artigo.** A seção `==Polling==` do `2026 United States elections` ficou com duas linhas:

```
==Polling==
{{2026 United States elections/polling}}
```

A tabela foi para `Template:2026 United States elections/polling`, e **`?action=raw` devolve wikitext NÃO EXPANDIDO**: a tabela simplesmente não vem mais. O artigo ficou com **zero wikitable**, a leitura caiu de **424 linhas para 0** e o portão do Passo 2 reprovou a passada.

✅ **O coletor agora MEDE onde a tabela mora**, em `localizarFonteDaTabela()`: tabela inline na seção vence sempre, e na falta dela ele segue a transclusão. O caminho usado sai declarado em `procedencia.fonteDaTabela`, com a página de onde a tabela veio e a data em que a mudança foi notada. **Conferir esse campo quando a contagem der salto estranho.**

| régua | por quê |
|---|---|
| a seção termina no **próximo cabeçalho de nível 2** | delimitar pelo primeiro `|}` é circular: a tabela é justamente o que pode faltar, e a tabela da seção SEGUINTE faria esta parecer inline |
| moldura e nota de rodapé **não são a fonte** | `{{Main}}`, `{{See also}}`, `{{sticky header}}` e afins estão numa lista de exclusão. Pegar o primeiro `{{...}}` escolheria o hatnote |
| sem tabela **e** sem transclusão, **LANÇA** | zero pesquisa é saída plausível num dia sem divulgação, e é por isso que aqui não se devolve vazio |
| a subpágina tem **DUAS** tabelas | `===2025–2026===` e `===2024–2025===`. Só a primeira está em cena, e é a que reproduz o escopo de sempre: 432 linhas contra as 424 da véspera |

🕳️ **E havia um defeito NOSSO no mesmo par de âncoras.** O início (`==Polling==`) era conferido e lançava; o **fim** (`\n|}`) não era. `slice(ini, -1)` é fatia **válida** em JS, então com `indexOf` devolvendo -1 o parser seguia lendo até o fim do artigo como se aquilo fosse a tabela. Naquele dia não produziu linha contaminada só porque o pedaço restante não tinha nenhum `|-`. **Assimetria de guarda entre duas âncoras do mesmo par é defeito silencioso, não estilo.**

🧪 `node scripts/testar-fonte-da-tabela-us.mjs`, **19 asserções e no CI**, com 6 de 6 mutações reprovadas. Metade é anti-silêncio e metade é anti-excesso.

## Passo 1: gerar o arquivo

```bash
node scripts/parse-us-generic-ballot.mjs
```

Opções: `--dias=30` (janela da média, padrão 30) e `--out=caminho` (padrão `public/us-polls-data.json`).

## Passo 2 (BLOQUEANTE): conferir que a leitura não colapsou NEM se contaminou

🔴 **O script NÃO tem portão de segurança, e o cron tem um portão que já mediu a coisa ERRADA.** A assimetria continua sendo a razão deste passo existir, e a frase antiga, que dizia só "o cron TEM", foi corrigida em 25/Set/2026 depois de a rota gravar leitura de índice vazio com `ok: true`.

A rota se recusa a gravar leitura vazia por cima de uma boa: Wikipédia fora do ar, mudança de estrutura da página ou parse quebrado chegam como zero pesquisas, e ela devolve 502 sem gravar. **O script escreve o arquivo de qualquer jeito.**

⚠️ **Mas o portão da rota media a SAÍDA, e o que colapsa é a ENTRADA.** O teste era `!polls.length || !mediaAfos`, e as rodadas **CURADAS** entram depois dos dois portões de linha: são lista declarada em `lib/us-polls/rodadas-curadas.mjs` e existem esteja a Wikipédia de pé ou não. Em 25/Set eram **29**, e 29 é mais que zero, então o portão que existe para recusar leitura vazia deixou passar leitura **nenhuma**: gravou `lidas 0 · pub 29 · n 12 · D+7.70 · campo mais recente 14/Set` por cima de `lidas 430 · pub 449 · n 38 · D+7.98 · campo 21/Set`, com **HTTP 200**.

✅ A regra saiu da rota e virou `lib/us-polls/portao-gravacao.mjs`, com `linhasLidas === 0` recusando a gravação, guarda de **tipo** e não de valor (`Number(true)` é 1 e `Number(null)` é 0, os dois finitos) e a curada declarada na resposta. 🧪 `node scripts/testar-portao-gravacao-us.mjs`, **25 asserções e no CI**, com **7 de 7 mutações reprovadas**, incluindo o conserto TENTADOR que estaria errado (recusar só quando não houver curada) e a anti-excesso que proíbe transformar isso em "recusa leitura pequena".

⛔ **A regra é ZERO, nunca "pouco".** Uma linha lida é leitura, por magra que seja, e quem julga queda parcial é o `conferir-us-polls.mjs`, que compara contra a base do git. Duas regras para a mesma pergunta é o defeito que este comando passa a vida evitando.

⚠️ **São DOIS defeitos possíveis, e só um deles encolhe o arquivo.** Em 01/Ago/2026 a coleta CRESCEU de 278 para 282 linhas e mesmo assim publicou lixo. Conferir só o tamanho não basta.

```bash
node scripts/conferir-us-polls.mjs
```

🔴 **Rodar ISTO, e não o `node -e` de cabeça.** O script existe desde 04/Ago/2026 e não estava citado em comando nenhum, então na prática eu redigitava a conferência toda sessão, e conferidor que se redigita é chance nova de errar. Medido em 04/Set/2026: por não estar aqui, ele não foi rodado, e a atribuição da variação daquele dia foi feita à mão.

Ele varre **todas** as linhas, compara contra a versão do `git HEAD`, aplica as duas réguas abaixo e termina em `VEREDITO: APROVADO` ou `REPROVADO`. Aceita `--base=<ref-git>`, `--arquivo=` e `--base-arquivo=`.

🧭 **Ele também responde a pergunta do Passo 4**, que é a única que a régua faz antes de qualquer verbo de movimento: **o que mudou foi a intenção de voto ou foi o conjunto?** Sai como `COMPOSICAO`, `PESQUISA_NOVA`, `CORRECAO`, `PARADO` ou `INCONSISTENTE`, nomeando rodada a rodada quem entrou e quem saiu, e confere que a subtração fecha.

🚀 **E, para cada rodada que ENTRA, imprime a FICHA dela**, desde 15/Set/2026: campo, amostra, recorte, margem, D/R/outros com a soma, origem e **o link da fonte primária**. É o ponto de partida da conferência na fonte, não a conferência. Medido no dia: a CBS News/YouGov entrou pelo índice com D 54 x R 46, 1.750 LV e ±2,9. No topline, D e R e o N ponderado de 1.750 bateram; **a margem de 2,9 não constava**, porque o instituto só declara ±2,3 para os 2.460 adultos. Rodada nova se confere no topline do instituto antes de ir ao relato.

🔑 **Isso só funciona porque o arquivo passou a gravar QUAIS pesquisas entraram na média, em `mediaAfos.incluidas`, e não só quantas.** Antes de 04/Set/2026 a comparação era por NOME de casa, e nome de casa não é rodada: uma onda nova de uma casa que já estava na lista passava invisível. Caso medido sobre o arquivo real daquele dia: uma onda da YouGov com campo 28/Ago levaria a média de D+5.69 a D+5.93, e a régua antiga imprimiria *"ZERO informação nova, escrever verbo de movimento aqui é falso"*. Falso negativo que produz frase falsa. A regra vive em `lib/us-polls/atribuicao.mjs`, com casos plantados em `scripts/testar-atribuicao-us.mjs`.

⚠️ **Comparando contra uma base anterior a 04/Set/2026 ele avisa `atribuição DEGRADADA`** e manda não usar aquela linha para afirmar "zero informação nova". Isso acontece uma única vez.

🔴 **E quando NÃO existe linha de base, o veredito sai como `APROVADO (DEGRADADO)`, régua de 09/Set/2026.** Sem base, metade das regras não pode disparar: "caiu para menos da METADE", "cresceu fora da faixa" e a atribuição inteira comparam contra a versão anterior, e sem ela ficam inertes. Sobram só as absolutas, `publicadas = 0` e `mediaAfos` nula. **Medido no dia: um arquivo que foi de 387 para 3 linhas passava com `VEREDITO: APROVADO` e um ✅ verde no colapso.** Acontece com `--arquivo=` apontado para caminho que não está no git, ou com `--base=` num ref onde o arquivo não existia. O veredito degradado não serve para publicar.

Para conferir uma peça isolada à mão, ou se o script cair:

```bash
git diff --stat public/us-polls-data.json
node -e "const a=require('./public/us-polls-data.json');const q=a.qualidade,m=a.mediaAfos;console.log('publicadas',q.publicadas,'= indice',q.doIndice??q.linhasLidas,'+ curadas',q.curadas||0,'| descartadas',q.descartadas,'(forma',q.descartadasPorForma+', valor',q.descartadasPorValor+')','| media',m&&m.vantagemDem,'| institutos',m&&m.nInstitutos);const mau=a.polls.filter(p=>!(p.dem>=15&&p.dem<=70&&p.rep>=15&&p.rep<=70&&p.dem+p.rep<=100));console.log('linhas fora da regua entre as PUBLICADAS:',mau.length);const somas=a.polls.map(p=>p.dem+p.rep+(p.outros||0));const fora=somas.filter(s=>s<97||s>102);console.log('soma D+R+outros FORA da faixa 97-102:',fora.length,'de',somas.length,fora.length?'-> valores '+[...new Set(fora)].slice(0,10).join(' '):'');console.log('semFontePrimaria (contador do ARQUIVO):',a.qualidade.semFontePrimaria)"
```

**Regra de colapso:** se `publicadas` foi a 0, ou caiu para menos da metade, ou `mediaAfos` veio nulo, não commitar.

**Regra de contaminação:** se sobrar linha fora da régua entre as publicadas, ou se a soma Dem+Rep+outros não fechar perto de 100, **não commitar**. Soma que não fecha é a assinatura de coluna deslizada.

Desfazer com `git checkout -- public/us-polls-data.json` e investigar a origem.

### 📐 A régua, e por que a soma é o melhor teste
O portão de valor exige percentual entre **15% e 70%** para os dois partidos, e soma dos dois até 100. É folgado de propósito: existe recorte legítimo de adultos com muito indeciso (D=33 x R=28).

Mas o teste mais forte não é a régua, é a **soma com os outros**: numa linha bem lida, Dem + Rep + outros fecha em 99 ou 100. Quando a coluna desliza, a soma desanda. É o jeito mais rápido de saber se a origem mudou de formato.

⚠️ **A soma se confere em TODAS as linhas, não numa amostra.** A versão antiga deste comando olhava as 5 primeiras, que são sempre as mais recentes e as mais bem formatadas. Coluna deslizada aparece onde a origem mudou de formato, e isso costuma ser no meio ou no fim da tabela. Em 04/Ago/2026, varrer as 351 achou 2 fora da faixa que a amostra de 5 nunca mostraria.

📌 **Soma fora da faixa NÃO é automaticamente defeito.** As 2 de 04/Ago eram RMG Research somando 94 e Reuters/Ipsos somando 92, as duas com o indeciso fora de "outros". Antes de desfazer, abrir a linha: se `dem` e `rep` são plausíveis e `amostra` e `margemErro` estão nos campos deles, é recorte do instituto, não coluna deslizada. **Coluna deslizada tem assinatura própria: a amostra ou a margem aparecem COMO intenção de voto.**

### 📒 E a conferência dessa linha se GRAVA, régua de 23/Set/2026

🔴 **O portão reprovava por CONTAGEM BRUTA, e ele já sabia a resposta.** Ele imprime "recorte do instituto" linha a linha, distinguindo do deslize, e depois **ignora a própria classificação** para decidir pelo `somaFora.length > somaForaBase`. Efeito: linha legítima já aberta na fonte reprova a passada **todo dia** enquanto estiver na janela de 30 dias, e trava que bloqueia todo dia é trava que alguém aprende a pular.

✅ **O registro é `lib/us-polls/soma-conferida.mjs`**, no mesmo padrão do `instrumento-medido.mjs`: dado declarado com **URL, data da conferência e a decomposição do topline**, para poder ser reconferido e desfeito. O contador passa a ser das linhas que **ninguém abriu ainda**.

| trava anti-silêncio | por quê |
|---|---|
| casa pelos **VALORES** (`dem`, `rep`, `outros`), não só por casa e campo | índice reescreveu o número? a conferência **CADUCA sozinha** e a linha volta a contar |
| `ERRO_DO_INDICE` sai do contador e **nunca da saída** | é dívida aberta contra a origem, impressa em toda passada com a decomposição |
| entrada sem `url` ou sem `conferidoEm` **reprova a carga** | conferência sem prova é opinião, e opinião não desarma portão |

⛔ **Ele não corrige valor nenhum.** A Wikipédia é o ÍNDICE, e mexer no número à mão muda a procedência.

🔴 **O caso que o criou, 23/Set/2026.** A Marquette de 2-9/Set foi ao ar com `outros = 8`, e o topline de **likely voters** do instituto diz D 315 (54%), R 242 (41%), **Neither 25 (4%)**. O 8 é o "Neither" do recorte de **ADULTOS**. E a própria Wikipédia se contradiz: a célula traz `8%` e anexa a nota chamada **`Neither4`**, cujo texto é *"Neither" with 4%*. **D e R estão corretos, então a média não é afetada**, e é por isso que o defeito sobrevive: ele mora no único campo que não entra em conta nenhuma, que é justamente o que faz o teste da soma funcionar.

🧪 `node scripts/testar-soma-conferida.mjs`, **32 asserções e no CI**, com **7 de 7 mutações reprovadas**. Metade é anti-silêncio, porque o erro simétrico deste conserto é um portão que nunca mais reprova.

🏷️ **O campo da fonte chama `fontePrimaria`, não `fonte`.** Contar com o nome errado devolve "351 de 351 sem fonte primária", que parece achado gravíssimo e é laço vazio. **Usar o contador que o próprio arquivo declara, `qualidade.semFontePrimaria`**, em vez de recalcular por conta própria. Campos reais de uma linha: `instituto`, `campoInicio`, `campoFim`, `amostra`, `amostraTipo`, `margemErro`, `dem`, `rep`, `outros`, `vantagemDem`, `fontePrimaria`.

### 🔴 O defeito de 01/Ago, para reconhecer se voltar
A coleta publicou **"Big Data Poll · D 914 x R 3,2"**. O 914 era o TAMANHO DA AMOSTRA e o 3,2 era a MARGEM DE ERRO.

**Causa:** o `rowspan` da Wikipédia não fica só no instituto e nas datas, fica **também na margem de erro** (`rowspan="3"|–`). Nas linhas seguintes do grupo a célula da margem não existe, tudo desliza uma coluna, e o leitor gravava o REPUBLICANO no lugar do democrata e o OUTROS no lugar do republicano. Assim "Focaldata/FT, Dem 51 x Rep 44, outros 5" virava "D=42 x R=9".

O leitor passou a resolver `rowspan` **por índice de coluna**, o que consertou a raiz: os descartes por valor caíram de 35 para 0 e a leitura subiu para 304 de 307. **Se `descartadasPorValor` voltar a subir, a origem mudou de formato de novo** e o lugar de olhar é o `parseTabela`.

### 🧬 E a média pode contar a MESMA casa DUAS vezes, porque a chave é o NOME (25/Set/2026)

🔴 **A regra é uma rodada por instituto por onda, e ela agrupa pelo campo `instituto`, que é o nome que o ÍNDICE escreveu.** O índice não garante nome estável, e naquele dia **três casas estavam na média duas vezes**:

| rodada | os dois nomes | valores |
|---|---|---|
| 11-14/Set, 1.211 RV | `Beacon Research (D)/ Shaw & Co. Research (R)` e `Fox News` | os dois D+7.00 |
| 02-09/Set, 581 LV | `Marquette University Law School` e `Marquette Law School` | os dois D+13.00 |
| 31/Ago-10/Set, 1.000 LV | `ActiVote` e `Activote` | D+4.00 e D+4.60 |

As duas primeiras são a MESMA rodada sob o nome de quem **executa** e o de quem **encomenda**. **Preço medido: D+7.98 com as duplicatas e D+7.89 sem as idênticas**, com os institutos caindo de 31 para 29.

⚠️ **E há um quarto caso, dormente:** a McLaughlin entrou em 25/Set como `McLaughlin & Associates` enquanto as 7 linhas anteriores são `McLaughlin & Associates (R)`. Hoje só uma cai na janela, então não duplica; no dia em que duas caírem, duplica.

```bash
node scripts/rodada-duplicada-us.mjs     # entra na rodada como passo 2.5/9
```

📐 A assinatura é **campo + amostra + recorte**, e nunca o nome, que é a coisa sob suspeita. `IDENTICA` é mesma rodada com D e R iguais; `DIVERGE` é mesma onda com valores diferentes e pede olho humano, porque pode ser segunda via declarada.

⛔ **Ele NÃO remove linha e NÃO muda a média.** Decidir qual nome fica é mudar a PROCEDÊNCIA, e segue decisão do André, par a par. O par decidido entra em `lib/us-polls/duplicata-de-rodada.mjs`, com data, motivo e **os valores**, para a conferência CADUCAR se o índice reescrever o número.

🧪 `node scripts/testar-duplicata-us.mjs`, **24 asserções e no CI**, com **7 de 7 mutações reprovadas**. Metade é anti-excesso: sem amostra declarada, duas casas diferentes na mesma janela colidiriam sozinhas, então ali o par só conta se o nome normalizado bater.

🔤 **E a mesma CASA em ondas DIFERENTES, que a assinatura não vê (27/Out/2026).** Em 26/Out o índice escreveu a onda de 21-23/Out como `CBS/YouGov`, e a de 02/Out segue `CBS News/YouGov`. Ondas diferentes, nenhuma assinatura em comum: o passo 2.5 ficou **verde** e a média publicou **21 institutos onde a regra dá 20**, achado lendo a lista à mão. Agora o mesmo script compara o **núcleo do nome** (sem maiúscula, pontuação, sufixo de partido e palavras neutras como `news` e `the`) de todos os institutos **publicados** na média, e roda **antes** da saída antecipada, porque o caso fundador era um dia sem duplicata de mesma onda.

| saída | o que fazer |
|---|---|
| `declarar a grafia em lib/us-polls/casas.mjs` | abrir o documento da onda; se for a mesma casa, declarar a variante (`papel: 'grafia'`) |
| `a tabela de casas JÁ junta os dois` | o arquivo é que está velho: regerar a coleta e republicar |

⚠️ Compara palavras inteiras, de propósito: não pega abreviação (`UMass` e `University of Massachusetts`) para não juntar casas que só dividem o executor (`The Economist/YouGov` e `CBS News/YouGov`). 🧪 Casos plantados em `testar-duplicata-us.mjs`; a mutação que tira `news` das neutras reprova o caso real.

## Passo 3: forçar o Neon, se não puder esperar as 07:10 UTC

🔑 **O `$CRON_SECRET` NÃO existe no shell.** Ele vive no `.env.local`, que não é carregado no ambiente. Chamar com `$CRON_SECRET` cru devolve **`{"error":"Unauthorized"}` com HTTP 401**, e o 401 é fácil de confundir com segredo errado ou rota quebrada. Ler do arquivo:

```bash
S=$(grep '^CRON_SECRET=' .env.local | head -1 | cut -d= -f2- | tr -d '"'"'"'\r')
curl -s https://www.afos-analytics.com/api/cron/refresh-us-polls \
  -H "Authorization: Bearer $S" | jq .
```

O `tr -d '\r'` não é enfeite: arquivo `.env` gravado no Windows carrega CR no fim da linha, e o CR entra no cabeçalho e derruba a autenticação com o mesmo 401. Medido em 04/Ago/2026.

Resposta boa traz `ok: true`, `lastUpdate`, `lidas`, `publicadas`, `descartadasPorForma`, `semFontePrimaria` e o bloco `media` com `dem`, `rep`, `vantagemDem`, `nPesquisas`, `nInstitutos`.

**Resposta 502 com `motivo: "leitura vazia ou sem média; nada foi gravado"` não é falha do comando: é o portão funcionando.** Nada foi sobrescrito. Investigar a origem, não repetir a chamada.

⚠️ **401 e 502 querem coisas opostas.** O 502 manda investigar a origem e NÃO repetir. O 401 é só o segredo não ter chegado: corrigir a chamada e repetir é o certo. Confundir os dois faz perder uma rodada.

🔴 **E `ok: true` NÃO é prova de leitura boa. Ler o campo `lidas` da resposta, sempre.** Em 25/Set/2026 esta chamada devolveu `{"ok":true,...,"lidas":0,"publicadas":29,...}` com HTTP 200 e **gravou**, porque as curadas seguravam o portão satisfeito. Depois do conserto a mesma situação sai com `motivo: "o ÍNDICE devolveu zero linha; as curadas não substituem o índice e nada foi gravado"`.

⛔ **E esta chamada roda CÓDIGO PUBLICADO, não o local.** Consertar o coletor no repositório não conserta a fonte viva: enquanto não houver `vercel --prod`, o cron das 07:10Z segue lendo com o código antigo. Isto inverte a regra do fim deste arquivo, que diz que o Neon não precisa de deploy: ela vale quando o conserto é do ARQUIVO, e não quando é da LÓGICA DE LEITURA, que os dois compartilham.

## Passo 4: relatar

Reportar sempre, com os números do arquivo e não de memória:

- média da casa (`vantagemDem`), no formato **D+X,XX** ou **R+X,XX**, e a variação contra a leitura anterior em pp

⚠️ **Dizer SEMPRE de onde veio a variação, porque a janela de 30 dias rola sozinha.** A média muda sem nenhuma pesquisa nova: basta uma antiga sair pela borda. Em 04/Ago/2026 a média foi de D+5,69 para D+5,75 com **zero pesquisa nova**, só porque `nPesquisas` caiu de 26 para 24. Reportar "a média subiu" ali seria falso: quem mudou foi o conjunto, não a intenção de voto.

✅ **Não fazer essa atribuição de cabeça: ela sai do `conferir-us-polls.mjs` do Passo 2**, no bloco `composição`, que nomeia a rodada que entrou e a que saiu e fecha a subtração. Em 04/Set/2026 a média foi de D+6.07 para D+5.69 com zero pesquisa nova, porque a John Zogby Strategies, campo 04-05/Ago e D+11.00, saiu pela borda quando o dia UTC virou: `(6.07 × 14 − 11.00) / 13 = 5.69`, exato.

### ⚖️ E QUANDO O VEREDITO ACENDE MAIS DE UMA CAUSA, ele agora diz o PESO de cada uma (03/Out/2026)

🔴 **O veredito dizia QUAIS causas acenderam e não dizia de qual delas veio o deslocamento.** `PESQUISA_NOVA + borda-rolou` se lê como "as duas", e a leitura natural de "as duas" é que pesam parecido.

📊 **Medido em 03/Out, e não pesavam:**

| causa | peso |
|---|---|
| borda da janela (2 saídas de 02/Set) | **−0,01pp** |
| pesquisa nova (AlphaROC, D+6.00) | **−0,05pp** |
| soma | −0,06pp, que é o total |

⚠️ **Cinco sextos do movimento eram a rodada nova**, e em 02/Set o veredito foi o MESMO par com a conta feita à mão na hora de escrever. Conta refeita à mão toda passada é a esteira que este arquivo passa a vida nomeando.

✅ O bloco sai do próprio portão, logo abaixo do veredito, como `⚖️ PESO DE CADA CAUSA`. A regra é `decompor` em `lib/us-polls/atribuicao.mjs`, no MESMO arquivo que já faz a diferença de conjuntos, para não nascer segunda cópia dela.

🔑 **Cada causa sai com DUAS medidas, porque atribuição depende da ORDEM:** `sozinha` é ela aplicada antes de todas, `porUltimo` é o final menos o final sem ela. Quando as duas coincidem, o portão imprime um número só; quando discordam, imprime a **faixa**.

| leitura | o que fazer |
|---|---|
| número único por causa | usar na frase |
| `⚠️ A ORDEM IMPORTA` | citar a **faixa**, nunca um número único. Pode acender **mesmo quando a conta fecha** |
| `INDETERMINADO` | o cenário sem aquela causa fica com ZERO rodada. Média de lista vazia não existe, e chamá-la de zero é inventar medida |
| sobra `INTERAÇÃO` | com três causas ou mais o meio é aproximação, e o que sobra é o que a decomposição NÃO explica |

📌 **Causa de peso 0,00pp NÃO sai da lista, e isso é anti-silêncio de propósito:** peso zero é achado, porque é justamente a causa que o relato ia citar e não devia.

🔢 **E o conserto trouxe outro, latente.** O `mediaDe` do `atribuicao.mjs` tinha a convenção de arredondamento **inline**, reescrita ali, o que é exatamente o que a régua de 29/Set proíbe ao dizer *"nenhum medidor recomputa a média"*. ✅ Passou a delegar a `vantagemDeProducao`, e a troca foi medida antes: as duas implementações concordavam em `dem`, `rep` e `vantagemDem` nos **597 subconjuntos** contíguos das rodadas do arquivo real, ou seja a troca não move número nenhum hoje. O que ela tira é a chance de divergirem amanhã.

🧪 `node scripts/testar-atribuicao-us.mjs`, de 45 para **73 asserções**, com **7 de 7 mutações reprovadas**. Metade dos casos novos é anti-silêncio (peso zero sobrevive, cenário vazio sai indeterminado, a ordem acende) e metade é anti-excesso (causa que não acendeu não aparece, entrada ruim devolve `null`).

⚠️ **E uma régua do ARNÊS de mutação, que me custou uma rodada falsa:** a mutação 4 foi reportada como **sobrevivente** e não era. O `sed` tinha `||` dentro de uma expressão delimitada por `|`, não aplicou nada, e o teste rodou contra o arquivo bom. **Mutação que não aplica é indistinguível de mutação que sobreviveu.** Conferir que o arquivo MUDOU antes de ler o resultado, com `diff -q` contra a cópia boa.

Comparar `nPesquisas` e `nInstitutos` com a leitura anterior antes de escrever qualquer verbo de movimento. Se caíram, a variação é de **composição** até prova em contrário. E citar a **data de campo mais recente da base**: se ela tem vários dias, a régua está parada e a média mexer é alerta, não sinal.
- quantas pesquisas e quantos institutos entraram na janela, e qual é a janela em dias

🔴 **E TRÊS MEDIDORES QUE JÁ EXISTEM E NÃO ESTAVAM CITADOS AQUI, que é o mesmo defeito do `conferir-us-polls` antes de 05/Set:** script não citado vira conta refeita à mão toda rodada. Medido em 06/Set/2026: refiz a projeção da janela de cabeça e **errei a borda em um dia**, porque a janela é INCLUSIVA (`campoFim >= corte`) e eu usei `campoFim + 30` em vez de `+ 31`. O `projetar-janela-us.mjs` já acertava isso desde sempre.

```bash
node scripts/rodada-duplicada-us.mjs     # a mesma RODADA sob dois nomes de casa
node scripts/projetar-janela-us.mjs      # o FUTURO da janela, se nada entrar
node scripts/historico-us-polls.mjs      # a SÉRIE no Neon, e se o registro de hoje é do cron
node scripts/check-us-polls-defasagem.mjs # o instituto publicou algo que o índice não tem?
node scripts/agregadores-us-polls.mjs    # o ÍNDICE parou, ou o MUNDO parou?
npm run instrumento:usa                  # a rodada fora do índice mede a MESMA pergunta?
```

🔬 **O `conferir-instrumento-us.mjs` responde a pergunta que vinha DEPOIS de todas e era respondida por suposição, criado em 15/Set/2026.** Quando o passo 1 acusa `RODADA_FORA_DO_INDICE`, ele imprimia *"o buraco é do ÍNDICE, não das casas"*. Essa frase afirmava mais do que a medição sustenta: aquele bloco compara **data e mais nada**.

🔴 **Medido em 15/Set/2026, e ela estava errada.** As duas rodadas da The Economist/YouGov fora do índice (campo 4-8/Set e 11-14/Set) **trocaram de instrumento**: a pergunta passou a trazer a nota *"Asked using the names of candidates running in the respondent's district of residence"*. Cédula **nominal** não é generic ballot, e o índice pode estar excluindo as duas com razão. A evidência circunstancial fecha: o índice recebeu a CBS News/YouGov de campo **8-11/Set**, mais nova que a Economist de 4-8/Set, então quem edita estava ativo.

⛔ **E o custo não era só de frase.** O `exposicao.mjs` projeta as rodadas devidas pela CADÊNCIA da casa, então cobrava da YouGov 07/Set e 14/Set e somava as duas na linha *"servida D+5.36 · com as que faltam D+4.66"*. Rodada de outro instrumento não é devida a esta média.

✅ **CONSERTADO em 22/Set/2026, e o atraso é o próprio caso.** A linha acima foi escrita em 15/Set como diagnóstico e ficou **sete dias** sem chegar ao código: em 22/Set a YouGov estava com **três** ondas seguidas medidas como NOMINAIS (campo 4-8, 11-14 e 18-21/Set) e a exposição ainda cobrava as três.

O registro é `lib/us-polls/instrumento-medido.mjs`, e ele é **dado declarado com prova e data**, nunca heurística: cada entrada guarda a onda, a ressalva literal, o PDF e a data da medição, para poder ser conferida e **desfeita**.

| régua | por quê |
|---|---|
| o corte é por **ONDA**, não por casa | a casa segue devendo o que é anterior à troca. Excluir a casa inteira apagaria buraco real do passado |
| `desde` é o **INÍCIO** do campo, não o fim | a cadência projeta SLOTS, e um slot cai DENTRO da onda que o preenche. Datando pelo fim (08/Set), o slot de 07/Set continuava cobrado, e quem o preenche é a onda 4-8/Set, que é nominal |
| a casa excluída **não some** do relatório | sai num bloco `🔬 rodada(s) NÃO cobrada(s)` com o motivo. Sumir com a linha esconde a decisão |
| não é permanente | casa que volta ao generic ballot volta a dever, e a entrada sai do registro. **Instrumento é propriedade da ONDA** |

📊 Medido no dia: exposição de **8 para 5 rodadas**, deslocamento de **−0,44pp para −0,34pp** e amplitude de **0,95pp para 0,59pp**.

🧪 `node scripts/testar-instrumento-medido.mjs`, **22 casos e no CI**, com 4 de 4 mutações reprovadas. Metade é anti-excesso, porque o erro simétrico deste conserto é calar buraco real.

| veredito | o que quer dizer |
|---|---|
| `GENERICO` | a pergunta está lá e sem ressalva colada. É a mesma medição da nossa média |
| `NOMINAL` | o eleitor viu os NOMES dos candidatos do distrito dele. **Outro instrumento** |
| `COM_RESSALVA` | a pergunta está lá com outra ressalva de quem foi perguntado. Precisa de olho humano |
| `AUSENTE` | documento legível, e a pergunta não está nele |
| `INDETERMINADO` | não deu para olhar. **Não é "nada novo"** |

🎯 **A lista de documentos vem da LISTAGEM da própria casa**, a mesma que o portão já consulta, e nunca de URL colada à mão. Ele marca cada documento com `JA NA BASE` ou `fora da base` casando a data de campo, então a saída diz de uma vez quais rodadas realmente faltam.

⚠️ **Depende do `pdftotext`**, que existe nesta máquina (MiKTeX) e **não existe no CI nem na Vercel**. Por isso ele é conferidor de rodada e nunca passo de cron. Sem o binário ele sai `INDETERMINADO` e código 1.

⛔ **Ele NÃO ingere e NÃO decide composição de média.** Ingerir muda a procedência e segue decisão do André.

🧪 `node scripts/testar-instrumento-us.mjs`, 75 casos e no CI, com 11 de 11 mutações reprovadas. Metade dos casos é anti-silêncio (documento ilegível não pode sair `AUSENTE`) e anti-alarme (a ressalva da pergunta SEGUINTE não pode virar ressalva desta).

### 🔴 09/Out/2026: a SEGUNDA casa a trocar, e desta vez é a PEW

A Pew Research Center entrou pelo índice com **D+8.00 sobre n=3.917 eleitores registrados**, campo 28/Set a 04/Out, e levaria a média de D+7.57 sobre 45 para D+7.59 sobre 46. **Aberto o relatório, ela não é generic ballot.**

A pergunta é a **`CONG`**, *"If the November elections for the U.S. House of Representatives were being held today, would you vote for..."*, e as opções são **"Rep/Lean Rep candidate in your district"** e **"Dem/Lean Dem candidate in your district"**. A nota de rodapé 12 fecha:

> *"In the October 2026 survey, **candidate names were inserted into the response options based on the respondent's congressional district**."*

⚠️ **A genérica sobrevive só como EXCEÇÃO declarada**, e exceção por distrito não faz a onda voltar a ser generic ballot: Alasca e partes da Louisiana, onde o distrito pode ter dois candidatos do mesmo partido; Missouri, por disputa judicial sobre o mapa; distritos em que um lado não tem adversário; e **1 (um) eleitor** cujo distrito não foi identificado.

🔑 **A onda de JULHO fica, e é por isso que o corte é por ONDA.** A nota diz *"in the October 2026 survey"*, então a troca é desta onda; a de 06 a 12/Jul (D 43 x R 37) é anterior a `desde` e segue na base. **Excluir a casa apagaria medição legítima.**

📊 **Resultado do dia:** D+7.57 sobre 45 de 32, veredito **`PARADO`**. A única rodada nova não é generic ballot, então a média não se moveu, e isso é a frase honesta.

⚠️ **E a exclusão exige DEPLOY**, porque `collect.mjs` importa o registro na linha 29: sem publicar, o cron das 07:10Z segue incluindo a onda e o Neon passa a discordar do arquivo. Medido no dia: o cron das 07:10Z tinha gravado **46 de 33, D+7.59**, e só voltou a bater depois do deploy mais o Passo 3.

### 🕳️ E a armadilha de leitura do PDF, que eu quase comprei

Procurando `44` e `36` no relatório, **o primeiro casamento não era o generic ballot**: era a linha de **"Artificial intelligence"** numa bateria de **importância de temas**, onde 44 é *"muito importante"* e 36 é *"mais ou menos"*. Os dois números batiam com o índice e o objeto era outro, e o `outros 20` que eu ia deduzir dali seriam as colunas de *não muito* e *nada importante*.

⛔ **Conferir o RÓTULO DA PERGUNTA, nunca o par de números.** Num relatório de 2.870 linhas, qualquer par de inteiros de dois dígitos aparece várias vezes, e o casamento que confirma o que você já espera é o mais fácil de achar.

📌 A âncora certa é o rótulo da Pew (`CONG`, `CONGA`), que fica no começo da linha em maiúsculas, e o bloco `BASED ON REGISTERED VOTERS [N=...]` logo abaixo. O `outros 20` do índice é a soma de **`Another/Lean to another candidate` 5** com **`Not sure` 15**.

🌍 **O `agregadores-us-polls.mjs` responde a pergunta que vem ANTES de todas as outras, criado em 13/Set/2026.** O coletor imprime "atraso da fonte: N dias" e não sabe dizer de quem é o atraso: ou ninguém mediu nada, e a base está completa, ou mediram e o índice não recebeu, e a base está incompleta. A defasagem responde casa por casa, deixa casas sem veredicto e não cobre quem não está no registro.

A resposta está no mesmo host que já lemos: a seção `GenericBallotAgg` do artigo da Câmara na Wikipédia, onde cada agregador declara o intervalo de campo da média dele. ⭐ **Medido no dia: seis de seis declaravam campo até 11/Set e a nossa base parava em 31/Ago, 11 dias.** Isso tinha sido lido UMA vez à mão, em 24/Ago, e nunca virou medidor.

| veredicto | o que quer dizer |
|---|---|
| `INDICE ATRASADO` | pelo menos 2 agregadores declaram campo mais de 3 dias depois da nossa base. Existem pesquisas que o índice não tem |
| `EM COMPASSO` | diferença de até 3 dias, com a tabela de agregadores atualizada há no máximo 7 |
| `BASE A FRENTE` | a nossa base tem campo mais novo que o dos agregadores, tabela viva |
| `INCONCLUSIVO` | seção sumida, rede caída, menos de 2 agregadores legíveis, ou tabela parada. **Não é "em compasso"** |

🔑 **A referência é a SEGUNDA maior data, não a maior**, para um erro de digitação isolado não fabricar atraso. E **tabela parada ainda prova atraso, mas não prova compasso**: data que já existiu não deixa de existir, mas dois parados concordarem entre si não diz nada.

📌 **O alcance dele é a PONTA, nunca a CONTAGEM.** Ele compara uma data só, a do campo mais recente, e todo veredito com referência sai com `alcance: 'PONTA'` e "NA PONTA" no motivo. Medido em 15/Set/2026: a CBS com campo até 11/Set igualou a data dos seis agregadores e o veredito saiu `EM COMPASSO`, enquanto o passo 1 contava 8 rodadas faltando dentro da janela e a listagem da Economist/YouGov declarava uma rodada de 4 a 8/Set fora do índice. **`EM COMPASSO` não quer dizer base completa**: quem responde pela contagem é o passo 1, nas listagens das casas e na exposição.

⛔ **Três coisas que ele NÃO faz:** não lê percentual de agregador (média de agregador não entra), não se publica (é fato da nossa coleta, não da eleição) e **não abre a ingestão**. Saber que o índice está atrasado não autoriza ler rodada no instituto: isso muda a procedência da média e segue decisão do André, por casa. Ver `memory/feedback_ingerir_so_quem_eu_notei_troca_amostra_por_escolha.md`.

🧪 `node scripts/testar-agregadores-us.mjs`, 51 casos e no CI. Conferido replantando 3 defeitos (referência pela maior data, sem checar tabela velha, sem tirar a `<ref>` da célula) e o teste reprovou os três.

📅 **O `projetar-janela-us.mjs` responde a pergunta que o Passo 4 faz e não tinha ferramenta**, que é de onde vem a variação, só que ANTES de ela acontecer. Ele reusa a `media()` de produção em vez de recopiá-la, conta por RODADA e não por linha, e nomeia quem sai em cada dia. ⭐ **O achado dele costuma ser o DEGRAU:** em 06/Set havia cinco rodadas com o mesmo fim de campo, 17/Ago, e todas saem no MESMO dia, 17/Set, levando o `n` de 8 para 3 e a média de D+5.00 para D+3.33. Queda de 1,67pp com zero informação nova, conhecida onze dias antes.

⛔ **Saída de USO INTERNO, como o efeito do recorte.** Ela descreve o que a NOSSA regra produz sobre a base que já está no arquivo, não o eleitorado. Publicar isso como leitura de intenção de voto seria atribuir ao mundo o que é da nossa coleta.

🧭 **O `check-us-polls-defasagem.mjs` tem CINCO vereditos, e o mais novo é o que evita alarme eterno:**

| veredicto | o que quer dizer |
|---|---|
| `POSSIVEL NOVIDADE` | o **item** mais novo da página fala do tema e é mais novo que a nossa base. Conferir o trecho impresso logo abaixo dele |
| `TEMA LONGE DA DATA` | há post mais novo que a nossa base, o tema aparece na página, mas a mais de 200 caracteres de qualquer data nova. Não é alarme nem "em dia": é o conferidor declarando que não amarra os dois |
| `INCONCLUSIVO` | menos de 3 datas lidas, ou o controle positivo não passou. **Não é "nada novo"**, é "não enxerguei a página" |
| `SEM ITEM DO TEMA` | a página foi lida e não fala de generic ballot |
| `EM DIA` | leu, fala do tema, e o item do tema não é mais novo que a nossa base |

⭐ **Ele imprime o TRECHO do item mais novo** nos dois primeiros casos, desde 07/Set/2026. Antes o veredicto mandava "abrir a página à mão", e naquele dia abrir custou quatro requisições para descobrir que o item mais recente da Big Data Poll era uma pesquisa local sobre TPS em Springfield, Ohio, e que o "Generic Ballot" era link permanente do catálogo de projetos dela. Com o trecho, a mesma decisão sai em cinco segundos.

🧪 **A regra do veredicto mora em `lib/us-polls/defasagem.mjs` e tem caso plantado:**

```bash
node scripts/testar-defasagem-us.mjs
```

Rodar depois de mexer no marcador do tema, na janela de proximidade ou na tolerância de dias. Metade dos 23 casos é de anti-silêncio: um conferidor que se aperta para calar falso positivo é a maneira mais fácil de transformar alarme barulhento em alarme mudo, e alarme mudo é indistinguível de alarme quebrado.

🔬 **O `historico-us-polls.mjs` também diz se o registro de hoje no Neon é do CRON ou de um forçamento**, e reaplica a regra de hoje aos dias já gravados como controle. Se ele disser que o cron gravou dentro da janela das 07:10Z e os números baterem com o arquivo, **o Passo 3 não é necessário**: forçar ali só troca o registro do cron por outro igual, com o risco já fichado de apagar o carimbo dele.

🔴 **E a base do controle é a do ARQUIVO, não a do registro mais recente**, desde 15/Set/2026. Naquele dia o índice recebeu a CBS antes do cron das 07:10Z: o arquivo em disco tinha 382/389 e o Neon 381/388. O controle ancorava no registro, recomputava 5 dias sobre o arquivo que já tinha a CBS e acusava 5 divergências e "projeção NÃO validada", com saída 1. Agora a regra mora em `diasComparaveis` (`lib/us-polls/historico.mjs`): arquivo **à frente** do Neon não tem dia comparável e o controle roda sobre o `git HEAD`, se ele tiver a base dos registros. No dia, as mesmas 5 datas reproduziram **5 de 5**. Mesma família do falso alarme de 12/Set, por outra porta: lá o critério olhava o campo errado, aqui o objeto errado.
- quantas linhas foram lidas e quantas foram descartadas por forma, com o motivo
- quantas ficaram **sem fonte primária**
- os institutos com campo mais recente, e a **dispersão entre eles**, que costuma ser o achado real

⚠️ **A dispersão importa mais que a média.** Em 31/Jul a Quinnipiac mediu D+7 e a Reuters/Ipsos D+2 com campo praticamente na mesma janela: cinco pontos entre duas casas de primeira linha. Reportar só a média esconde exatamente isso.

🎚️ **E parte da dispersão é ESCOLHA NOSSA, não medição das casas.** Quando o mesmo instituto publica LV, RV e A da mesma rodada, entra um só, pela hierarquia `LV > RV > A` do `collect.mjs`. A régua é certa e não se discute na rodada, mas ela TEM preço, e o preço se mede:

```bash
node scripts/efeito-do-recorte-us.mjs
```

Ele importa a hierarquia do coletor em vez de redigitá-la, e lê `mediaAfos.incluidas` em vez de reimplementar a janela. Sai o piso empírico do arquivo inteiro e, para a média servida, quanto UMA troca de recorte a moveria. 📌 Medido em 05/Set/2026: em 265 rodadas, 95 têm mais de um recorte, o |delta| mediano é 1,00pp, e a escolha **trocou o SINAL uma única vez**, na Harvard/Harris de 30/Ago, LV em R+2 contra RV em D+2 na mesma onda. Essa rodada sozinha levou a média de D+5.69 para D+5.14 e a amplitude de 4,00pp para 10,00pp. ⚠️ Saída de USO INTERNO: descreve a sensibilidade do MÉTODO, não é manchete nem ressalva plantada.


### ⚖️ E quando o recorte preferido NÃO está no índice: decisão permanente de 16/Out/2026

🔴 **A hierarquia `LV > RV > A` vale ENTRE as linhas que o índice tabula, NUNCA contra o índice.** Se o instituto publica um segundo recorte e o índice tabulou o outro, **serve-se o tabulado e não se troca**. Trocar muda a **procedência** do número servido, que é o produto da casa, e ainda torna sem sentido o `conferir-us-polls.mjs`, que compara o arquivo **contra o índice**.

⛔ **O tamanho do efeito não é o argumento.** No caso fundador ele era de **0.01pp**, e a decisão seria a mesma com 0.80pp. Usar "é pequeno" como razão é aceitar que um dia, sendo grande, valeria trocar.

✅ **E a outra metade da decisão, sem a qual ela seria esconder a escolha:** o `us-polls-data.json` publica **`recortesAlternativos`**, com o recorte servido, o alternativo, a prova, o link e a data da conferência. Antes disso a informação vivia só em `fonte-conferida.mjs` e era lida só pelo medidor acima: **a exposição era medida e invisível para quem lê o arquivo público**.

📌 **O que fazer ao achar um:** declarar `recorteAlternativo` em `lib/us-polls/fonte-conferida.mjs`, com `tipo`, `dem`, `rep` e `prova`, e **não tocar no valor servido**. O arquivo público e o medidor passam a carregar sozinhos, porque os dois reusam `fonteDa`, que casa por VALORES e **caduca sozinho** se o índice reescrever o número.

⛔ O bloco público **não calcula contrafactual**: essa conta é do `efeito-do-recorte-us.mjs`, e duas cópias da mesma regra divergem no dia em que uma é corrigida.

🔑 **Caso fundador, Weekly nº11:** Beacon/Shaw em D+9 RV e D+6 LV, RMG em D+8 RV e D+11 LV, em direções **opostas**. Medido: seguir o LV nas duas moveria a média em 0.01pp, porque quase se cancelam. → `memory/feedback_nao_se_ingere_a_linha_que_o_indice_nao_tabula.md`
## Regras que valem aqui

- **Wikipédia é ÍNDICE, o instituto é FONTE.** A página agrega e dá o caminho; o número citado é o do instituto, com link para a fonte primária. Pesquisa sem fonte primária entra na contagem de qualidade e é declarada, não some.
- **Agregador não entra.** Média de agregador não é pesquisa, e misturar as duas coisas produziria uma média de médias. Os ignorados estão declarados no próprio arquivo, em `procedencia.agregadoresIgnorados`.
- **A média da casa é simples, não ponderada**, e isso é declarado na tela. Não trocar o método sem decisão do André: mudar a régua no meio da série quebra a comparabilidade de tudo que já foi publicado.
- 🔢 **A convenção de arredondamento tem UMA casa, `vantagemDeProducao` em `lib/us-polls/collect.mjs`** (29/Set/2026). Ela arredonda `dem` e `rep` a duas casas e **só então subtrai**, para quem subtrair os dois números da tela chegar ao terceiro. ⛔ **Nenhum medidor recomputa a média: importa essa função.** Ela estava inline dentro de `media()`, o passo 9 reescreveu, e a cópia divergiu em **um centésimo**, que é o tamanho exato que não dispara portão nenhum: em 28/Set o cabeçalho dizia D+7.59 contra D+7.58 do arquivo, e em 29/Set, já com o cabeçalho lendo o arquivo, sobraram os 18 contrafactuais na conta bruta e a saída passou a dizer `D+7.59 (+0.00pp)` abaixo de `MÉDIA SERVIDA: D+7.58`. 🧪 `node scripts/testar-vantagem-de-producao.mjs`, 18 asserções e 10 de 10 mutações reprovadas, no CI.
- Se commitar o arquivo, **`/dashboard/us` precisa de deploy** para o piso novo valer. O Neon não precisa.

Ver também `/atualizar-usa`, que roda isto dentro de uma passada completa do painel.

## 🧬 O NOME DA CASA entra na média, e a tabela é `lib/us-polls/casas.mjs` (25/Set/2026)

🔴 **O defeito:** a média é uma rodada por instituto por onda, e agrupava pelo **nome que o índice escreveu**. Em 25/Set três casas estavam na média **duas vezes**: 41 rodadas onde a regra dá 38, e 31 institutos onde ela dá 28.

🔑 **E a origem não era o índice, era a nossa CURADORIA.** A curada é escrita à mão do documento do **instituto**, onde a casa se nomeia (Fox News, Marquette Law School, ActiVote); o índice a nomeia pelo **executor** ou com outra grafia (Beacon/Shaw, Marquette University Law School, ActiVote). A regra "o índice SEMPRE vence" aposenta a curada pela CHAVE, e a chave era o nome: rótulos diferentes, nenhuma aposentadoria. Eram **cinco** curadas nesse estado, três na janela.

⚖️ **Decisão do André:** "fica o nome de quem EXECUTA nos três pares".

| peça | o que faz |
|---|---|
| `lib/us-polls/casas.mjs` | a tabela ÚNICA. Existia desde 17/Set para os medidores por casa, e passou a valer na média, no desempate e na aposentadoria da curada |
| `media()` | chaveia por `serieDaCasa`, e grava `institutoNoIndice` ao lado quando houve colapso |
| `rodadas-curadas.mjs` | `chave()` e `suspeitas` pela série: uma letra não derrota mais o "índice vence" |
| passo **2.5/9** | `rodada-duplicada-us.mjs`, que sai RESOLVIDA para par já declarado |

⛔ `polls[]` não muda: é a transcrição do índice. ⛔ Casamento por string **EXATA**: grafia não declarada passa inteira e volta a ser cobrada.

⚠️ **Preço declarado:** ao se aposentar, a curada da ActiVote leva o **decimal** com ela (52,3 x 47,7 volta ao 52 x 48 do índice).

### 🧭 E o VEREDITO DA VARIAÇÃO ganhou três classes, porque ele mentiu

🔴 Na primeira passada com a tabela ligada, o portão leu 4 saídas e 1 entrada e devolveu **`PESQUISA_NOVA + borda-rolou`**. Nada entrou e nada rolou pela borda. A régua manda escrever a atribuição a partir desse bloco, então veredito falso vira **frase falsa**.

| classe | quando |
|---|---|
| `RENOMEACAO` | mesma casa, mesma onda, rótulo diferente. Par 1 para 1 |
| `DEDUPLICACAO` | saiu e a casa **continua** na média naquela onda |
| 🔴 `DUPLICOU` | o INVERSO, que não se cala por simetria: a casa passou a ser contada duas vezes |

🧪 `testar-casas-us.mjs` e `testar-atribuicao-us.mjs`, os dois no CI. ⚠️ **A contagem de asserções não é citada aqui de propósito**: ela envelhece a cada caso novo, e régua com número velho ensina a desconfiar da régua. O número vive na saída do teste.

## 🔗 A FONTE foi aberta, e o que ela sustenta: `lib/us-polls/fonte-conferida.mjs` (25/Set/2026)

🔴 **O buraco:** o arquivo declara `qualidade.semFontePrimaria`, que conta **AUSÊNCIA** de link. O caso oposto e mais comum não tem contador nenhum: **link PRESENTE que não sustenta a linha**. Para todo portão da casa aquela linha tem fonte, porque o campo está preenchido.

⛔ **E o custo não é de forma, é a conferência REFEITA toda rodada.** Sem registro, a próxima passada busca o mesmo documento, tropeça no mesmo 451 e chega à mesma conclusão gastando o mesmo tempo.

| resultado | o que quer dizer |
|---|---|
| `CONFIRMA` | o documento do instituto sustenta a linha inteira |
| `CONFIRMA_PARCIAL` | sustenta parte, e exige as **DUAS** listas: `confirmado` e `naoConfirmado` |
| `NAO_CONTEM_A_PERGUNTA` | o documento existe, foi lido, e não traz a pergunta |
| `NAO_ENCONTRADO` | nada do executor nem do patrocinador foi achado |
| 🔒 `FONTE_INACESSIVEL` | o documento foi **LOCALIZADO** e **não abriu**: o host recusa leitor automatizado, ou cobra. **Difere de `NAO_ENCONTRADO` no que a próxima passada deve FAZER:** aquele manda procurar de novo, este manda PARAR |

🔑 **Casa por casa (pela SÉRIE), campo e VALORES.** Se o índice reescrever D ou R, a conferência **CADUCA** e a linha volta a contar como não conferida. ⛔ Não é portão e não muda veredito: é ledger de dívida, impresso em toda passada pelo `conferir-us-polls`, e a ficha de quem ENTRA já diz se a fonte daquela rodada foi aberta antes.

### 📅 `campoNaFonte`: quando o ÍNDICE erra a DATA de campo (27/Out/2026)

🔴 **O caso:** a NPR/PBS/Marist entrou com campo de **19 a 26/Out**, e o PDF diz *"conducted October 19th through October 20th"* em todas as tabelas (o nome do arquivo ainda carrega 21/10). D, R, recorte e margem batiam. O efeito não era na média, era no **pareamento**: o passo 7.5 casa rodada por casa e data com 1 dia de folga, e acusou o Marist de 19-20/Out como **faltando**, nos dois recortes, e acusaria todo dia até a onda sair da janela.

✅ **O registro aceita `campoNaFonte: { inicio, fim }`**, e o `agregador-na-fonte-us.mjs` pareia também por essa data, via `campoFimNaFonte()`. ⛔ **O `campoFim` servido continua o do índice**: a casa não corrige o índice à mão. A carga reprova `campoNaFonte` em documento NÃO lido, com data malformada, com início depois do fim, e **igual** ao do índice (que não declara divergência nenhuma). E caduca junto com a conferência, se o índice reescrever D ou R.

📌 Medido no dia: lacunas do passo 7.5 de **8 para 6**. 🧪 Casos em `testar-fonte-conferida.mjs`, com duas mutações reprovadas.

### 🔒 `FONTE_INACESSIVEL`, criado em 08/Out/2026, e ele EXIGE CONTROLE POSITIVO

🔴 **Ele nasceu de uma condição que o registro IRMÃO declarou.** Em 05/Out a Impact Research entrou em `soma-conferida.mjs` com veredito de soma, e a nota dela dizia que aquilo esticava o `FONTE_NAO_SUSTENTA` de *"abri e não sustenta"* para *"não deu para abrir"*, e que **se o caso se repetisse valia veredito próprio**. Repetiu em 08/Out com a Cygnal, e com a soma **fechando em 101**, ou seja sem nenhum pretexto de soma para entrar no registro vizinho. O lugar sempre foi o `fonte-conferida.mjs`, e o que faltava era o nome.

| trava | por quê |
|---|---|
| exige `acesso` com **status numérico** e `medidoEm` | sem a medição, "inacessível" é opinião, e opinião não abre nem fecha dívida |
| exige **`controlePositivo`** | 🧪 **403 de host que bloqueia é indistinguível de 403 de leitor quebrado.** Numa rede com inspeção de TLS todo leitor local cai e o diagnóstico natural é "o host caiu". A forma barata de separar é outro host respondendo 200 no mesmo cliente e no mesmo minuto |
| exige `naoConfirmado` **não vazio** | tem de dizer o que fica sem confirmação |
| ⛔ `acesso` é **PROIBIDO** em `CONFIRMA`, `CONFIRMA_PARCIAL` e `NAO_CONTEM_A_PERGUNTA` | é o jeito silencioso de este veredito vazar: anexar status de acesso a entrada cujo documento **foi lido** faz o registro declarar bloqueio sobre página que abriu |
| 📌 `acesso` é **PERMITIDO** em `NAO_ENCONTRADO` | um 404 na URL procurada é medição legítima de busca que não achou. A fronteira é **escolha declarada**, com caso de teste próprio |
| `status: 0` **passa** | o `curl` devolve `000` quando o host não resolve, e a guarda é de **TIPO** e não de valor: escrita como `!acesso.status`, ela rejeitaria justamente o caso de DNS morto. Mesma família do `Number(true)` e `Number(null)` do `portao-gravacao` |

### 🔴 O caso fundador: a Cygnal de 02/Out, que FECHOU o buraco de cobertura e abriu o de prova

Em 07/Out a Cygnal de 02/Out era cobrada como **buraco real** numa casa que bloqueia a própria listagem. Em 08/Out ela **entrou pelo índice, sozinha**, levando a média de **D+7.54 sobre 44 para D+7.57 sobre 45**, veredito `PESQUISA_NOVA`. O buraco de **cobertura** fechou; o de **prova** não.

📏 **E o 403 não cega uma linha, cega a SÉRIE:** a Cygnal tem **13 rodadas** na base, tracker mensal de 1.500 prováveis votantes, e **DEZ** citam PDF em `cygn.al`.

🧪 **Medido com controle positivo, e o bloqueio é do HOST TODO:** raiz, listagem, PDF e **o próprio `robots.txt`** devolvem 403, enquanto `poll.qu.edu/robots.txt` e `harvardharrispoll.com` respondem 200 no mesmo cliente. **O arquivo que existe para declarar o que robô pode fazer é negado ao robô**, então a leitura honesta é "recusa automatizada" e nunca "proibido por política que eu li". ⛔ **Não forjar user-agent**, que é regra permanente.

⚠️ **E o `curl -o` GRAVA no 403.** O arquivo saiu com **6.059 bytes** começando em `<!DOCTYP`: é a página de erro. Conferir o download pelo tamanho, ou pela existência do arquivo, diria que deu certo. **Conferir os primeiros bytes.**

🛣️ **As rotas honestas ficam DECLARADAS na entrada, para a próxima passada não refazê-las:**

| rota | resultado |
|---|---|
| `data.ddhq.io`, host que o índice já usou para esta casa em Mai/2026 | **200**, e não tem a rodada de outubro. A raiz é 404, então não há listagem |
| Wayback, API de disponibilidade | 🔴 **429**, que é **`INDETERMINADO`** e **NÃO** "não existe cópia". 429 é limite de taxa, e bloqueio de host não se resolve insistindo. Ler isto como "o Wayback não tem" é afirmar o que ninguém mediu |
| matéria de veículo | **não serve**, pelo precedente da Morning Consult neste mesmo registro: a matéria descreve a direção em palavras e não publica percentual |

⛔ **O número não se mexe e a linha não sai.** Ela segue valendo pelo índice, com a procedência declarada.

✅ **Custo zero em produção:** o registro é **ledger local**, lido pelo `conferir-us-polls.mjs`. O `collect.mjs` **não o importa** (o `casas.mjs` apenas o CITA em comentário), então **não há deploy a fazer** e nenhum número muda. Isto é diferente da ingestão curada, que é código compartilhado com o cron.

🧪 `node scripts/testar-fonte-conferida.mjs`, de 29 para **44 asserções**, no CI, com **8 de 8 mutações reprovadas** e controle positivo nas duas pontas: a suíte conferida verde no arquivo bom antes de tudo, e cada mutação conferida como **APLICADA** antes de ler o resultado. A trava que mais importa é a que prova que **dívida inacessível continua ABERTA**: a mutação que a faz contar como fechada reprova.

### As duas primeiras entradas, de 25/Set/2026

- **CNN/SSRS, 16-17/Set, `CONFIRMA_PARCIAL`.** A **SSRS é quem vai a campo** e publica no próprio site, alcançável: ela declara campo, amostra total de 1.206, margem de ±3,5 no total e a **vantagem de 8 pontos**, que é o que entra na média. A decomposição 49 x 41 x 10 e o subgrupo de 867 RV com ±4,1 seguem valendo pelo índice, porque a CNN devolve **451** para leitor automatizado. 🔑 **A régua que sai daí: para pesquisa de veículo, procurar o site de quem EXECUTA antes do site de quem publica.**
- **Emerson College/RealClear, 12-15/Set, `NAO_CONTEM_A_PERGUNTA`.** O link do índice é matéria sobre **primárias**, sem generic ballot. A Emerson publica a onda de 21-22/Set (53 x 42, 1.000 LV) e **nenhuma** de 12-15/Set; nada achado na RealClear. A metodologia declarada bate, mas metodologia não é topline.

📌 **As duas valem 0,00pp na média de hoje**, porque as duas estão praticamente na média. Isso é propriedade do dia e não motivo para parar de cobrar.

🧪 `node scripts/testar-fonte-conferida.mjs`, **29 asserções e no CI**, com **9 de 9 mutações reprovadas**. A mais importante é a que cala o ledger: `dividasAbertas` devolvendo vazio tem de reprovar.

## 🎯 A MÉDIA MEDE O QUE ELA DIZ MEDIR: onda de outro instrumento fica FORA (26/Set/2026)

⚖️ **Decisão do André**, delegada com "resolva da melhor forma técnica possível".

🔴 **O que havia:** o registro `instrumento-medido.mjs` nasceu em 22/Set para a **cadência** parar de cobrar da casa ondas que ela publicou com cédula **nominal**. A **média** seguiu incluindo essas mesmas ondas. Ou seja, a casa declarava, com prova e data, que três ondas não são generic ballot, e publicava-as dentro de uma média chamada generic ballot. **Dois medidores da mesma pergunta discordando dentro de casa.**

📊 **Preço:** as três ondas nominais eram as **três maiores margens da janela** (D+14, D+12 e D+11) e puxavam a média para cima. **D+7,97 sobre 38 rodadas virou D+7,59 sobre 34** (a diferença inclui a borda que rolou no dia).

| régua | por quê |
|---|---|
| o corte é por **ONDA** e pelo **INÍCIO** do campo | a casa segue na média com tudo que é anterior à troca, e segue mesmo, pela onda de 31/Ago |
| a exclusão **não some** | sai em `mediaAfos.excluidasPorInstrumento`, uma entrada por **rodada**, com `desde`, `medidoEm`, a ressalva literal e a **prova** |
| `media()` aceita `registroInstrumento` | para o medidor mostrar o preço **desligando** a regra, sem escrever uma segunda cópia dela |
| o `metodo` publicado diz isso | promessa que a página faz sobre si mesma não pode ficar falsa em silêncio |

⛔ **E a atribuição ganhou `EXCLUIDA_POR_INSTRUMENTO`**, porque sem ela o portão diria `COMPOSICAO`, cuja leitura prescrita é "saiu gente pela borda". Falso: a rodada **continua na janela** e deixou de ser elegível. Quem mexeu foi a **régua**, não o eleitorado nem a borda.

### 🎯 E o CONFERIDOR DE COBERTURA contava como buraco NOSSO o que essa régua recusa (29/Set/2026)

🔴 O passo 7.5 imprimiu **3 rodadas faltando** e **6 dias de atraso na ponta**. Abertas na fonte primária, **duas não eram buraco**:

| rodada | o agregador publicou | o documento diz |
|---|---|---|
| **The Economist/YouGov** 25-28/Set | `1003 LV`, D 53 x R 38 | é a **pergunta 46** do tab report, com a nota *"Asked using the names of candidates running in the respondent's district of residence"*. **Cédula com NOMES**, que é justamente o que esta seção recusa desde 04/Set |
| **Angus Reid** 19-25/Set | `1041 RV`, D 56 x R 40 | é o recorte **"Registered AND decided"**, **n=919** e não 1.041. O mesmo documento traz **D 42 x R 32** na base cheia e **D 45 x R 34** com leaners |
| **Clarity Campaign** 11-16/Set | `1046 LV`, D 50 x R 43 | **buraco de verdade**, e o único |

📊 **O PREÇO:** ingerir as três levaria a média de **D+7.58 a D+8.00**; só a Clarity leva a **D+7.57**. Todo o movimento vinha de **instrumento** e nenhum do eleitorado.

🔑 **A `deveRodada` já existia, já era chamada pela cadência, e o conferidor de cobertura não a chamava.** É o 13º caso de ferramenta pronta que nenhum comando chama.

| conserto | por quê |
|---|---|
| `lerRotulo` devolve **`campoInicio`** | a régua data a onda pelo **INÍCIO**; sem o campo a chamada cairia no fim **em silêncio** e repetiria o defeito que esta seção declara ter corrigido em 22/Set |
| a lista se parte em **buraco** e **rodada que a régua recusa** | com o motivo impresso, para ninguém sair caçando no instituto o que não devemos ter |
| a ponta ganha a leitura **ALCANÇÁVEL** | sem o que sai por desenho e sem o que a régua recusa: **3 dias**, não 6 |

⚠️ **A primeira versão da linha da ponta estava errada** e devolveu 26/Set com 4 dias: a rodada de 26/Set era a **Morning Consult**, tracker pago que sai por desenho. **Ponta que inclui o que nunca ingerimos é atraso que não fecha nem com a base perfeita.**

📌 **A régua para ler o passo 7.5 daqui em diante:** margem muito acima da janela é assinatura de **outro instrumento**, não de eleitorado que se moveu. Antes de chamar de buraco, **abrir o documento**. → `memory/feedback_o_conferidor_de_cobertura_conta_buraco_do_que_a_propria_regua_recusa.md`


### 🔎 E o buraco que já foi investigado NÃO se reinvestiga: `lib/us-polls/buraco-conhecido.mjs` (17/Out/2026)

```bash
node scripts/agregador-na-fonte-us.mjs    # o diagnóstico sai embaixo de cada buraco
```

🔴 **O defeito:** o passo 7.5 imprime "N rodadas que o agregador tem e a nossa base NÃO" **em branco, todo dia**. Em 16/Out isso custou a conferência inteira da AP-NORC e em 17/Out a da Change Research, e as duas voltariam amanhã sem uma palavra do que já se sabe. É o mesmo defeito que criou o `fonte-conferida.mjs`.

⛔ **E ele NÃO é o `instrumento-medido`.** Aquele **remove** a rodada da contagem, porque ela mede outra coisa e nunca foi nossa para ter. Este **não remove nada**: o buraco segue contado como buraco e passa a sair com o diagnóstico ao lado. 🔑 **Anotar não é silenciar**, e um buraco que some porque alguém o explicou uma vez é pior que um buraco barulhento.

| situação | o que ela manda a próxima passada fazer |
|---|---|
| `FONTE_INACESSIVEL` | **não** procurar de novo no mesmo caminho até a revisão: bloqueio não se resolve insistindo. Exige `acesso` com status numérico e **controle positivo** |
| `FONTE_NAO_LOCALIZADA` | procurar de novo na revisão, **por outro caminho** que não o já tentado |
| 🔎 `FONTE_SEM_A_PERGUNTA` | **não** procurar de novo: o caminho já foi LIDO e a pergunta não está nele. O buraco segue contado **contra o agregador**, cujo número não tem publicação atrás. Exige `leitura` com status **2xx** e `oQueTem` |
| `AGUARDANDO_INDICE` | nada a fazer: esperar, ou levar a ingestão curada ao André |

⏳ **`revisarApos` é OBRIGATÓRIO, e é a trava mais importante.** Um 429 é temporário por natureza, e fonte não localizada hoje pode ser publicada amanhã. Passada a data, o diagnóstico sai como **VENCIDO** e manda reconferir, em vez de ser acreditado para sempre. **Diagnóstico sem prazo vira crença.**

📌 **E a caducidade pela ENTRADA vem de graça:** o registro só é consultado para rodada que está FALTANDO. No dia em que o índice a receber, ninguém pergunta mais por ela.

#### 🔎 `FONTE_SEM_A_PERGUNTA`, criada em 19/Out/2026, e o que ela separa

🔴 **"Não localizada" e "achada e sem a pergunta" pedem ações OPOSTAS**, e é só por isso que valem duas situações. A primeira manda procurar de novo; a segunda manda PARAR de procurar neste caminho. É a mesma fronteira que separa `NAO_ENCONTRADO` de `FONTE_INACESSIVEL` no `fonte-conferida.mjs`, por outra porta. 🧪 O teste cobra isso: a ação da nova **não pode** conter "procurar de novo na data", e há mutação que a transforma na ação antiga e reprova.

| trava | por quê |
|---|---|
| exige `leitura.oQueTem` | 🧪 **É o CONTROLE POSITIVO desta situação.** "Abri e a pergunta não está lá" sem dizer o que **está** lá é indistinguível de não ter aberto. Mesma lógica do `controlePositivo` do bloqueio |
| exige `leitura.urls` não vazia | tem de dizer O QUE foi lido, ou a próxima passada relê tudo |
| 🔴 exige `leitura.status` **entre 200 e 299** | aqui a guarda **É de valor, e de propósito**: `curl -o` **GRAVA** no 403 e no 429, então página de erro lida inteira passaria por documento. Declarar que a pergunta não está no documento exige que o que se leu TENHA sido o documento. ⚠️ É o **oposto** do caso do `status: 0` do bloqueio, onde o valor era a própria medição, e por isso `status: 0` **reprova** aqui |
| ⛔ `leitura` é **PROIBIDA** nas outras três | simétrico ao `acesso`: anexá-la a situação que não é de documento lido faz o registro declarar leitura que não houve. A pior combinação, `FONTE_INACESSIVEL` **com** `leitura`, tem caso próprio |

🧪 `node scripts/testar-buraco-conhecido.mjs`, **no CI**, com **11 de 11 mutações reprovadas** e controle positivo nas duas pontas: suíte verde no arquivo bom antes de tudo, e cada mutação conferida como **APLICADA** antes de ler o resultado. ⚠️ **A contagem de asserções não se cita aqui**: ela envelhece a cada caso novo, e este arquivo já carregou "55 asserções" e "exatamente oito chaves" depois de os dois números mudarem. O número vive na saída do teste. 📌 O que se cita é a FORMA da asserção estrutural: o teste compara o **conjunto exato** de chaves do diagnóstico, não a contagem delas, e nenhuma pode conter `remover`, `ignorar`, `silenciar` ou `excluir`. A mutação que acrescenta `remover: true` reprova.

**As duas primeiras entradas, de 16 e 17/Out:**

- **Change Research**, 15-24/Set, 2.021 RV, `FONTE_INACESSIVEL`. 🔴 A casa está em **ZERO linhas de 495**, então não é uma onda que faltou, é a casa inteira que o índice não carrega, e ela **publica generic ballot**. 🧪 Medido com controle positivo: artigo e raiz em **429**, enquanto emersoncollegepolling.com e poll.qu.edu respondem 200 no mesmo cliente e no mesmo minuto. ⚠️ E o `curl -o` **gravou 34.218 bytes** da página de erro: conferir o download pelo tamanho diria que deu certo, então **conferir os primeiros bytes**.
- **Noble Predictive**, 05-07/Out, 2.527 RV. Entrou em 16/Out como `FONTE_NAO_LOCALIZADA`, porque o blog da casa lista só as estaduais, e a ficha mandou tentar a listagem de **imprensa** em vez do blog.

  ✅ **19/Out: o caminho estava nas NOSSAS PRÓPRIAS LINHAS.** As duas ondas da casa que já servimos citam `thecentersquare.com` em `fontePrimaria`, e é lá que a parceria publica, como *The Center Square Voters' Voice Poll*. A fonte não estava escondida: estava num campo do nosso arquivo. 📌 **A régua que fica: antes de procurar fonte fora, ler a `fontePrimaria` das linhas que a casa JÁ tem na base.**

  🔴 **E a onda de outubro existe: o que não existe é a pergunta.** Campo "Oct. 5-7", n=2.527, publicada em 5 matérias de 14 a 19/Out, nenhuma sobre voto para o Congresso. A série de generic ballot da parceria é um gráfico Datawrapper no painel, `EahTR`, titulado **"Congressional Race"**, e o dado dele termina em **Ago/2026 com R 42% x D 47%**, que é exatamente a onda de 12-16/Ago **que já está na nossa base**. Não há ponto de outubro. Virou `FONTE_SEM_A_PERGUNTA`, revisão em 27/Out.

  ⚠️ **O achado que fecha o caso:** o D 47 x R 42 que circula para a onda de **outubro** é idêntico ao da onda de **agosto** que já servimos. O `n` difere (2.527 contra 2.533), então o agregador tem registro de onda própria e o número dela não tem publicação atrás. ⛔ Isso **não prova** arrasto de valor, e dizer que prova seria inventar medição: prova que o valor é **indistinguível** do que já temos.

  🕳️ **E um defeito MEU no caminho, da família já fichada.** A primeira varredura do painel listou 7 títulos e **não** trouxe o "Congressional Race", porque o meu regex exigia 20 caracteres e ele tem 18. **O filtro que eu escrevi para ACHAR escondeu justamente o que eu procurava**, e por um minuto eu quase escrevi que a pergunta não estava publicada em lugar nenhum. → `memory/feedback_o_grep_que_tira_o_ruido_tira_o_sinal_junto.md`

## 🧬 O índice renomeou DUAS casas em 24 horas (26/Set/2026)

⭐ **Prova independente da tese da tabela de casas**, e ela veio sozinha:

| casa | o que mudou |
|---|---|
| McLaughlin & Associates | entrou em 25/Set **sem** o sufixo `(R)` e em 26/Set apareceu **com** ele, que é a forma das 7 rodadas anteriores |
| Emerson College/RealClear | o índice passou a escrever um **ESPAÇO** depois da barra |

Sem declaração, as duas saem como rodada que **saiu** e rodada que **entrou**, ou seja "pesquisa nova" onde nada é novo. Declaradas, saem como `RENOMEADA`.

🔎 **E a renomeação passou a dizer se o VALOR mudou na mesma troca.** Correção da origem escondida dentro de uma troca de rótulo passaria como "só renomeou". 📌 **Neste caso não mudou:** D 48 x R 43 nos dois rótulos, conferido contra o `git HEAD`. ⚠️ **E aqui eu tinha errado:** em 25/Set relatei essa rodada como D 47 x R 42, e o arquivo daquele dia registra 48 x 43. A margem, D+5, estava certa; a decomposição no meu relato não. A errata está na ficha da rodada.

### ⏳ E o que ficou declarado como não decidido durou POUCAS HORAS

A junção da Emerson foi listada aqui como pergunta aberta e o André a decidiu no mesmo dia. **A régua envelhece dentro do dia**, e a seção que descrevia a pendência foi substituída pela decisão, logo abaixo, em vez de conviver com ela: duas seções da mesma régua dizendo o contrário uma da outra é pior que nenhuma das duas.

🧪 `node scripts/testar-casas-us.mjs`, no CI, com **8 de 8 mutações reprovadas** só na parte do instrumento. Metade dos casos é anti-excesso: onda anterior à troca continua, campo que **começa** antes continua, casa fora do registro não é tocada.

### ⚖️ E a junção da Emerson foi DECIDIDA em 26/Set/2026

O André decidiu juntar: `Emerson College/RealClear Opinion Research` e a grafia com o espaço colapsam em **`Emerson College`**, porque quem vai a campo nas duas é a Emerson.

📊 **Medido antes de aplicar:** nenhum `campoFim` se repete entre os rótulos, então **nenhuma rodada colide**. A junção custa **um instituto** (27 para 26) e **zero rodada**, e a média fica em D+7,59.

⚠️ **E tem uma consequência que não é de contagem:** a **cadência** da casa passa a incluir a onda de 12-15/Set, então a Emerson deixa de parecer mensal em setembro. Isso é o que de fato aconteceu, e a cadência medindo isso é correto.

📌 **A prova da variante `veiculo` sustenta a AUTORIA, não o número:** a matéria estabelece instituto, n, recorte, margem e datas, e **não traz a pergunta**. O topline daquela rodada segue como dívida aberta em `fonte-conferida.mjs`.

⛔ **A advertência do arquivo segue valendo para quem não foi declarado:** `Morning Consult/Cato Institute` **não** colapsa em `Morning Consult`, e há asserção cobrando isso.

## 📏 A PROJEÇÃO nomeava saída que não causava queda (26/Set/2026)

🔴 **Defeito criado pela exclusão por instrumento, no mesmo dia.** A coluna "quem SAI da janela nesse dia" existe para **explicar** a queda do `n`, e ela passou a nomear a onda de 08/Set da The Economist/YouGov saindo em 09/Out com o `n` **parado**, porque aquela onda nunca esteve na conta. É o mesmo raciocínio que o comentário do próprio arquivo já fazia para não listar três recortes de uma rodada só.

✅ Rodada excluída sai da coluna, e a omissão é **contada e declarada**: `+N fora da média (outro instrumento), sem efeito no n`. Sumir com a linha esconderia que ela deixa a janela de verdade.

🕳️ **E o teste achou coisa maior que a exibição.** A asserção *"nenhum dia perde n sem nomear quem saiu"* reprovou: o `n` da projeção vinha da `media()` com o registro **padrão** e a coluna de saída usava o registro que o chamador passou. **Duas colunas da mesma tabela falando de médias diferentes.** Em produção os dois são o mesmo objeto, então o defeito era **invisível ali**. Os registros passaram a atravessar o `mediaEm()`.

📌 **A régua que fica:** quando uma função de leitura ganha um registro como parâmetro, todo caminho que recomputa a mesma conta tem de receber o mesmo registro, ou a segunda cópia nasce sem ninguém escrever uma linha de regra nova.

### 🔴 A TABELA É A AUTORIDADE DA BORDA. Não recalcular à mão (11/Out/2026)

⚠️ **Medido contra mim mesmo em dois dias seguidos.** Em 10 e 11/Out eu escrevi um `node -e` para responder *"quem sai da janela hoje e em quanto fica a média"*, projetei, e só depois rodei a passada. As duas vezes bateram, e as duas vezes foram **segunda cópia de uma regra que o passo 3/9 já implementa**.

🔑 **O passo `projetar` já entrega a tabela dia a dia até a janela esvaziar**, com três colunas que a conta de cabeça não tem: o `n`, o número de **institutos** e a lista nomeada de quem sai, com os recortes agrupados e as ondas excluídas por instrumento declaradas à parte.

```bash
node scripts/rodada-us-polls.mjs --sem-coleta --sem-rede   # a tabela, sem ir à rede
```

📊 **E ela responde o que a projeção à mão NUNCA responderia**, porque não é sobre amanhã: em 11/Out a tabela mostrou o `n` caindo de **41 para 16 até 22/Out** e a média **deixando de existir em 05/Nov** se nada entrar. O risco da base parada não é o nível da média, é o `n`.

⛔ **Projetar à mão não é só redundante, é pior:** a conta de cabeça usa a média simples sobre `incluidas` e **ignora** a hierarquia de recorte, a tabela de nomes de casa e as exclusões por instrumento, que são exatamente as três regras que fazem o número da casa ser o que é. Ela acerta enquanto o dia for simples, e erra calada no dia em que não for.

📐 **A régua, então:** a borda da janela se LÊ na tabela do passo 3. Se a tabela não responder o que se precisa, o conserto é nela.

## 📡 A ActiVote saiu do ponto cego, e o formato novo é SLUG DE RELEASE (26/Set/2026)

⚖️ **Decisão do André.** A casa entrou na cadência quando as curadas dela se aposentaram, e saía como *"nao esta no registro"* em toda passada: **5 de 13 casas sem listagem utilizável**. Agora são **4 de 13**.

🔴 **E o caminho óbvio não servia.** A raiz `activote.net/polls/generic-ballot/` responde, mas a frase do campo (*"in the field between ..."*) é **quebrada por tags**, então nenhum intervalo contíguo é legível pelo `formato: 'intervalo'`. E registrar como `'meta'` só devolveria `INDETERMINADO` para sempre, porque `dateModified` é quando a página mexeu e não quando o campo encerrou: isso **renomeia** o ponto cego em vez de fechá-lo.

✅ **O que a página tem de forte é o SLUG:** cada release vive numa URL datada (`/polls/generic-ballot/2026-09-22/`), e **a nossa própria base cita essa URL em `fontePrimaria`**. Então a comparação é release contra release, sem converter nada.

| régua | por quê |
|---|---|
| compara pelo **MÁXIMO**, nunca por diferença de conjuntos | a página lista o release de 29/Jun, que a nossa base TEM, citado por uma URL de outra forma, de antes de a casa adotar o padrão datado. Diferença de conjuntos inventaria um buraco de junho **a cada passada** |
| base sem release conhecido sai **`INDETERMINADO`** | zero comparação não é "nada novo" |
| release com data no **futuro** é ignorado | página pode anunciar o próximo |
| página sem slug sai `INDETERMINADO` | formato mudou, e isso não é "em dia" |
| o padrão usa **classe de caractere**, nunca barra invertida | ele vive numa **string**, e barra invertida em string dentro de heredoc é a armadilha que já morde esta casa duas vezes hoje |

🔗 **O chamador monta o outro lado sozinho**, lendo os slugs da `fontePrimaria` de cada linha da casa: quem chama não precisa saber que existe slug.

📌 **Conferido contra a página VIVA:** `SEM_RODADA_NOVA`, release mais novo 2026-09-22, que é o que a nossa base já cita, e **nenhum buraco falso em junho**.

⛔ **NÃO registrei a ActiVote na lista do `check-us-polls-defasagem.mjs`.** Seriam dois leitores diferentes na mesma página, e o segundo só produziria `INCONCLUSIVO`. Quem cobre a casa agora é o `fora-do-indice`.

🧪 Casos plantados em `scripts/testar-casas-us.mjs`, com **6 de 6 mutações reprovadas**, e metade é anti-excesso. 📌 **E o fixture do caso positivo estava errado primeiro:** usei 06/Out como "mais novo" e o próprio filtro de futuro o removeu. O guarda funcionando foi o que apontou o erro do teste.

## 🧺 INGESTÃO CURADA: o que a de 27/Set/2026 ensina

⚖️ **Decisão do André:** "ingere a BGSU/YouGov antes que ela saia da janela". A rodada nacional de campo 25/Ago-01/Set sairia da janela por volta de 01/Out e era o **único** buraco que o `agregador-na-fonte` cobrava. Depois da ingestão ele foi de **1 para ZERO**.

📊 D+7,59 sobre 34 rodadas de 26 institutos virou **D+7,57 sobre 35 de 27**, veredito `PESQUISA_NOVA`.

### 🔴 DOIS números errados quase entraram no lugar do documento

| origem | o que dizia | o que a casa declara |
|---|---|---|
| o **agregador** | `566 LV` | **1.200** prováveis votantes. O 566 é o N não ponderado do subgrupo **MASCULINO** nas crosstabs |
| um resumo de **busca** | "Democrats 48%, Republicans 47%" | **D 51 x R 44 x Neither 5**, ou seja D+7 e não D+1 |

⛔ **O 566 é N de recorte lido como tamanho do estudo**, a mesma classe do defeito de 01/Ago/2026, quando a amostra foi lida como intenção de voto. E o D+1 da busca teria puxado a média para baixo com número que a fonte não sustenta.

🔑 **A régua que isso confirma, e ela é a mais antiga deste arquivo:** a Wikipédia e o agregador são **ÍNDICE**, o instituto é **FONTE**, e resumo de busca **não é nem índice**. Ingestão curada se escreve do documento, com a pergunta lida.

### 🔗 E a trava do link do documento ganhou exceção NOMEADA com medidor

O ScholarWorks da universidade **entrega o PDF por um endpoint sem extensão** (`viewcontent.cgi?article=...`), medido em HTTP 200 com `content-type: application/pdf`. A regra do arquivo é *"aponta para o DOCUMENTO"*, nunca *"aponta para um `.pdf`"*, então entrou como exceção nomeada, com o padrão exigindo o `article=` com id **e** a coleção `context=depo`.

⛔ **E o reconhecedor saiu de dentro do laço, para cópia única, e ganhou 15 asserções: 5 aceitas e 10 RECUSADAS.** O comentário afirmava que "a home do instituto continua reprovando" e essa afirmação **não tinha teste nenhum**. Exceção sem caso negativo é exceção que ninguém mede.

📌 **E o padrão usa classe de caractere, nunca barra invertida**, porque ele vive numa `new RegExp('...')`: a primeira versão virou `article=d+`, com `d` literal, pela mesma armadilha que já mordeu o slug da ActiVote.

⚠️ **Ingestão curada exige DEPLOY.** A lista é código compartilhado com o cron das 07:10Z: sem publicar, a fonte viva segue calculando a média **sem** a rodada, e o registro do Neon passa a discordar do arquivo.
