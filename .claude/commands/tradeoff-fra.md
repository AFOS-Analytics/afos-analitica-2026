# AFOS Tradeoff — França 2027 (semanal, QUINTAS)

Gerar a edição semanal do **AFOS Tradeoff da França**: leitura técnica para research, buy-side e tesouraria sobre a eleição presidencial francesa (1º turno 11/Abr/2027, 2º turno 25/Abr/2027, antecipados pelo Élysée em 23/12/2026; eram 18/04 e 02/05).

Criado em 08/Nov/2026. Molde: `/tradeoff-usa`, cujas regras valem aqui inteiras (frontmatter na forma do loader, portão de blocos, numeração, cauda cega, a ressalva se resolve no NÚMERO, sem travessão, volume sim e liquidez não no texto). Este arquivo diz **o que muda na França**; onde ele não fala, vale o `/tradeoff-usa`.

## 🔴 O que muda em relação aos EUA

| | Tradeoff EUA | **Tradeoff França** |
|---|---|---|
| Dia | segunda | **QUINTA** (decisão do André, 08/Nov/2026) |
| Origem | português | 🔴 **INGLÊS** (decisão do André, 08/Nov/2026, só para a França) |
| Pasta | `public/afos-tradeoff/us/` | **`public/afos-tradeoff/fr/`** |
| Idiomas | EN, PT-BR, ES | **EN, PT-BR, ES. Sem francês** |
| Mercado | 1 livro | **2 livros, Polymarket e Kalshi, lado a lado, nunca em média** |

## 🔴 A ORIGEM É O INGLÊS, mas a PASTA segue o formato do Tradeoff

O loader do Tradeoff lê `{data}.md` como **pt-BR** e `{data}.en.md` como inglês. Isso não muda. O que muda é a ORDEM de escrita:

```
public/afos-tradeoff/fr/AAAA-MM-DD.en.md     ← ESCRITO PRIMEIRO (origem)
public/afos-tradeoff/fr/AAAA-MM-DD.md        ← tradução pt-BR
public/afos-tradeoff/fr/AAAA-MM-DD.es.md     ← tradução es
```

⚠️ **Consequência conhecida:** o `persist-afos-tradeoff.ts` arquiva no Neon o arquivo `{data}.md`, que na França é a TRADUÇÃO pt-BR, e não a origem. Funciona (um registro por edição), mas o registro é a versão traduzida. Se isso importar, ensinar o script a escolher a origem por país; não contornar à mão.

⚠️ **A revisão passa a ser em português e espanhol**, a segunda língua, como na Weekly dos EUA. Ler as três versões INTEIRAS (30 erros de tradução já passaram verdes: `feedback_afos_daily_translation_review`).

## 🌍 País: SEMPRE `fr`, em todo comando

Sem `--pais=fr`, publish, persist e broadcast do Tradeoff caem no **Brasil** (pasta raiz), bem-formados e calados. Conferir na saída.

## Pré-requisitos

1. **Mercado fresco:** `curl -s "https://www.afos-analytics.com/api/polymarket?country=fra&fresh=1"` e `curl -s "https://www.afos-analytics.com/api/kalshi?country=fra&fresh=1"`.
2. **Trava aprovada:** `npx tsx scripts/capture-guard.ts --pais=fra` → `VEREDITO: APROVADO` na última linha, ou, se BLOQUEADO, só o que a certificação por livro e por contrato liberar.

   🎯 **Certificação (decisão do André, 08/Nov/2026):** vencer e 1º colocado são livros de resultado exclusivo e se certificam **por livro** (`CERTIFICAÇÃO POR LIVRO`). Vai ao 2º turno e estará na cédula são contratos independentes e se certificam **por contrato** (`CERTIFICAÇÃO POR CONTRATO`): com o livro bloqueado, publica-se só o contrato listado como certificado, com o valor da 2ª leitura (`.cache/capture-guard/ultima-fra.json`, campo `contratosOk`). Nada que não esteja em uma das duas listas entra no texto.
3. **Kalshi:** 🔁 **Regra desde 08/Nov/2026 (decisão do André):** a Kalshi entra com o PREÇO DA HORA sempre que a leitura passa na avaliação (`avaliacao.ok` na resposta da rota: soma 85 a 120, líder com oferta de compra e de venda). A prontidão de 14 dias (`npx tsx scripts/kalshi-prontidao.ts --pais=fra`) passou a valer só para a SÉRIE: antes de `PRONTO`, nada de variação semanal nem superlativo da Kalshi, e qualquer "desde" diz "desde 08/11/2026".
4. **Pesquisas:** registro `fr-polls` do Neon, só `publicavel: true`.
5. **Δ da semana:** `node scripts/semana-do-contrato.mjs --pais=fr --de=... --ate=...` (lê o backup; série desde 08/Nov/2026; `--neon` lê o Neon direto, sem a cauda cega, para o dia de hoje). Kalshi: `npx tsx scripts/semana-kalshi.ts --pais=fra --de=AAAA-MM-DD --ate=AAAA-MM-DD` (Neon direto; série vale desde 22/Nov/2026, superlativo "desde 08/11/2026"). 🚦 **Desde 16/Dez/2026 a 1ª linha do `semana-kalshi.ts` diz a PRONTIDÃO da série** (mesma função da tela, agora e no fechamento de `--ate`), com cada captura com defeito e cada buraco acima de 75 min. Com `AINDA NÃO`, nada de variação semanal nem superlativo da Kalshi, só o preço da hora. Nasceu de 16/Dez: uma leitura que falhou em 13/12 13:45 UTC (nada gravado, a seguinte 30 min depois) zerou o relógio até 27/12, e a Weekly №4 (14/12) saiu com variação e superlativo da Kalshi porque nenhum comando da edição lia a prontidão. Se uma falha de leitura sem buraco deve zerar o relógio é decisão do André.
   📐 **Convenção do Δ (fixada na №1, 26/Nov/2026):** do ÚLTIMO ponto gravado na quinta anterior até a leitura CERTIFICADA da trava na quinta da edição, nos dois livros; a metodologia da edição declara isso. É o desenho da Weekly França, de quinta a quinta.
6. **Pesquisas da semana:** `npx tsx scripts/semana-pesquisas-fra.ts --de=AAAA-MM-DD [--ate=AAAA-MM-DD]` (só leitura, criado 26/Nov/2026). Cada ponta é a TELA daquele momento (último `fr-polls` com publicação até 23:59:59Z do dia, ou agora), com as funções da tela: médias de 30 dias com listas e institutos, listas que entraram e saíram da janela de 45 dias e a lista principal por instituto (⟳ = rodada nova). Controle: `--de=2026-11-16 --ate=2026-11-23` reproduz a Weekly №1 exata. Frente a frente: `scripts/frente-a-frente-fra.ts` (ver `/atualizar-pesquisas-fra`).

## As 4 trocas em relação ao template do Brasil

Usar `sectionTitles` no frontmatter para os títulos não contradizerem o texto.

1. **A anti-média vira o bloco dos DOIS LIVROS.** A seção 2 explica por que a peça não junta Polymarket e Kalshi num número só, e por que não tira o mercado da pesquisa. A **distância entre livros** é o número que só este produto tem.
   ```yaml
   sectionTitles:
     2: "Why this brief keeps the two books apart"
   ```
2. **Calendário de prints vira calendário de FICHAS e de marcos.** A França tem ficha oficial de cada pesquisa (Commission des sondages), então dá para listar o que saiu e o que ainda não foi estruturado, mais os marcos: decreto (~07/Fev), 500 assinaturas (12/Mar), decisão da Cour de cassation sobre Le Pen (até início de abril), turnos.
3. **Histórico de acertos:** omitido, como nos EUA. Exceção possível: o caso validado **França 2024** (legislativas, DOI 10.7910/DVN/N51NQF), citado como caso medido, nunca como desempenho.
4. **Cenários saem dos contratos que o mercado já precifica:** vai ao 2º turno, estará na cédula, vence. Ler, não inventar.

## Travas legais (só da França)

1. 🔒 **ANJ, art. 57:** sem link para página de negociação. `contractLink` e `totalLink` apontam para o painel do AFOS (`/[idioma]/dashboard/fr`) ou ficam vazios; **nunca** para polymarket.com ou kalshi.com. Preço sempre como medição.
2. 🔇 **Silêncio eleitoral (lei de 1977):** nenhum envio e nenhum comentário de pesquisa no sábado e no domingo dos turnos. A quinta 08/Abr e a quinta 22/Abr saem normalmente, antes da janela.
3. **Aviso financeiro obrigatório**, como em todo Tradeoff.

## Específicas de escrita

- 🏷️ Todo número diz **de qual contrato e de qual livro** ele é.
- 🏷️ Toda média de pesquisa diz **quantas listas e quantos institutos**.
- Volume dos dois livros em **USD nocional** (contratos x US$ 1, a convenção das plataformas), nunca "dinheiro em jogo": o contrato do vencedor somava US$ 168 mi em 08/Nov, inflado por candidatos a 0.05, cujo contrato conta US$ 1 mesmo comprado a 0.05.
- 💰 **VOLUME ACUMULADO DOS DOIS LIVROS, EM DÓLARES, OBRIGATÓRIO** (decisão do André, 23/Nov/2026, refeita em 24/Nov: "a Kalshi também em dólares; número de contrato não significa nada para os usuários"; vale da edição de 24/11/2026 em diante; a Weekly №1 fica como foi publicada). Uma frase com o volume acumulado do contrato de vitória na Polymarket e na Kalshi, **os dois em USD**, LADO A LADO e **nunca somados**, e quanto andou na semana. Convenção: a das duas plataformas, volume NOCIONAL, contratos negociados x US$ 1 (medido em 24/Nov: o `volumeNum` da Polymarket é a soma dos contratos do lado tomador, não dinheiro; Sylvain Durif tinha 88.386 de volume e USD 88 pagos). A frase diz "a USD 1 por contrato negociado". **ATALHO:** `node scripts/volume-acumulado-fra.mjs --de=AAAA-MM-DD --ate=AAAA-MM-DD` dá os dois acumulados (rotas do AFOS na Vercel), o que andou na semana (Neon), a conferência com as duas fontes e a frase pronta em EN/PT/ES. A frase gasta cerca de 28 palavras do teto. O portão reprova a edição sem a frase em qualquer idioma (`scripts/lib/volume-acumulado-fr.mjs`: "acumulado/cumulative", os dois livros e pelo menos dois valores em USD; controle positivo e negativo; mutação conferida em 24/Nov, inclusive a forma antiga com a Kalshi em contratos).
- ⛔ Contrato de enchimento ("Candidate A") não é preço.

## Portão e publicação

```bash
npx tsx scripts/check-tradeoff-blocos.ts AAAA-MM-DD fr            # bloqueante, conta pelo loader; desde 26/Nov/2026 reprova com ZERO edições conferidas (antes dava verde sobre nada quando só havia o .en.md)
node scripts/gate-traducao-tradeoff.mjs AAAA-MM-DD --pais=fr      # números idênticos nos 3 idiomas + volume acumulado dos dois livros em USD (desde 23/Nov/2026)
npx vercel --yes                                                  # preview, AGUARDAR aprovação
npx tsx scripts/publish-afos-tradeoff.ts AAAA-MM-DD --pais=fr --all-locales
npx tsx scripts/persist-afos-tradeoff.ts AAAA-MM-DD --pais=fr
npx tsx scripts/broadcast-afos-tradeoff.ts AAAA-MM-DD --pais=fr --dry-run   # OBRIGATÓRIO antes
npx tsx scripts/broadcast-afos-tradeoff.ts AAAA-MM-DD --pais=fr
node scripts/indexnow-ping.mjs --edicao=tradeoff/fr/AAAA-MM-DD --dry-run   # conferir, depois sem --dry-run
```

Deploy de produção **de um worktree de `origin/main`**, nunca da árvore principal. Antes do envio, `curl` nos 3 links conferindo o **`og:title`** e o assunto "AFOS Tradeoff France".

## Edição ATRASADA, com a data da quinta (12/Dez/2026, №3)

A №3 era de quinta 10/12 e foi escrita no sábado 12/12, por pedido do André ("publica com a data original e deixa registrado", sem broadcast). Regras que valeram e valem para a próxima:
- **O fim da semana é o FECHAMENTO da quinta** (último ponto gravado no dia UTC), não uma hora escolhida. É a mesma âncora que a edição seguinte usa ("último ponto da quinta anterior"), e escolher a hora "estável" seria escolher a manchete: em 10/12 a ordem Lisnard x Le Pen virou às 19:00 UTC na Polymarket e às 20:45 na Kalshi.
- **Nada depois do corte entra**: nem fato de imprensa (o debate de 12/01 aceito por Philippe, Attal e Retailleau saiu na AFP de 12/12 e ficou fora), nem ficha depositada depois (10424), nem pesquisa publicada depois (Elabe de 12/12).
- **A trava não se roda no passado.** O atalho `npx tsx scripts/fechamento-certificado-fra.ts --dia=AAAA-MM-DD [--de=AAAA-MM-DD --ordem="A>B"]` aplica a régua dela (0,20pp, piso 0,5, enchimento fora, por livro e por contrato) aos dois últimos instantes GRAVADOS do dia, nos dois livros, e dá a soma da Kalshi na última captura ok, se o líder tinha compra e venda, e a ordem entre dois nomes na semana (1ª vez, quantos pontos, trocas). Em 10/12 os livros andavam à noite e a régua não passou nos principais contratos: a edição cita pontos da série, como toda edição já cita topos e pisos, e a metodologia diz que nenhum preço é "leitura certificada" e que a edição não usa leitura ao vivo. 🧪 Defeito pego na 1ª versão: multiplicava por 100 preço <= 1 (a Polymarket grava em PONTOS no Neon) e deu "Lagarde 50.00".
- **Âncoras e séries**: `semana-do-contrato.mjs --neon --de=<sexta seguinte à quinta anterior>` (com `--de` = quinta, os topos e pisos incluem leituras da própria quinta ANTES do fechamento-âncora; a linha "véspera" dá o fechamento da quinta anterior); `semana-kalshi.ts --de=<quinta anterior>` (lá o `--de` já é a âncora). Pesquisas: `semana-pesquisas-fra.ts --de=<quinta anterior> --ate=<quinta>` e as funções da tela com o registro `fr-polls` daquela quinta; fichas pendentes = as do registro daquela quinta.
- 🆕 **Pesquisas como a tela estava no dia** (desde 15/Dez/2026): `npx tsx scripts/tela-pesquisas-fra-no-dia.ts --dia=AAAA-MM-DD [--par="A|B"]`, com o último registro `fr-polls` gravado até aquele dia; `frente-a-frente-fra.ts --em=` usa o registro de agora.
- **Volume no corte**, sem tocar no site: soma do último `volume` gravado de cada contrato até o corte (Polymarket, `market_prices`) e do último `volume_contratos` (Kalshi). Controle: no instante da leitura certificada da №2 (03/12 19:31:41) o Neon dá USD 192.67M e 10.68M contra 192.71M e 10.69M publicados.
- 🔤 **Portão numérico e palavra que começa com M maiúscula com acento**: os valores do frontmatter são lidos colados ("...del 03/12" + "Máximo..." vira "12 M", USD 12 milhões), e "93. Mélenchon" vira "93.M". Reescrever a frase, não mexer no portão.

## Numeração e calendário

Numeração própria da França, a partir da **№1 na quinta 26/Nov/2026** (confirmada pelo André em 25/Nov/2026, no horário de Brasília; **PUBLICADA e ENVIADA 31/31 em 26/Nov/2026**, commit 030bdd17, Neon `afos-tradeoff-fr-26-11-2026`). O template já tem o que é da França: rótulo "France-2027 presidential Political Risk Weekly", "Publicada às quintas" e o aviso que cita os dois livros e o art. 57 (`PAIS_EYEBROW`, `PUBLICADA_POR_PAIS`, `DISCLAIMER_EXTRA_POR_PAIS` em `app/components/AfosTradeoffTemplate.tsx`); país novo precisa das três entradas, ou cai no texto do Brasil calado. ⏰ O dia é o do André (BRT): às 02:00 UTC ainda é quarta para ele, e a edição de quinta se escreve na quinta dele. Quintas até **22/Abr/2027**; a edição seguinte ao 2º turno é decisão a tomar.

## Ainda não construído

- Cartão social próprio do Tradeoff França (`scripts/build-og-card-us-tradeoff.mjs` é o molde).
- Entrada da França no `sitemap.ts`: já feita (12/Nov). A edição e o índice `/tradeoff/fr` entram sozinhos a partir da primeira edição publicada, pelo laço sobre `PAISES_TRADEOFF`.
- 💵 **Dinheiro de fato pago, nos dois livros** (anotado em 23/Nov/2026, sem prazo): o volume publicado é o nocional (contratos x US$ 1). O dinheiro que mudou de mão sai negócio a negócio (preço pago pelo lado tomador x contratos): medido em 24/Nov na Kalshi, USD 3,72 mi contra 7,46 mi nocionais, com `/markets/trades` + `/historical/trades` (antes do corte de 24/09/2026), soma dos contratos igual ao `volume_fp` em 31 de 31. Na Polymarket, `data-api.polymarket.com/v2/trades?condition_id=` (a v1 foi aposentada). Só se o André pedir.

## Memórias relacionadas

`project_franca_2027_estudo_painel` · `project_tradeoff_multipais_arquitetura` · `feedback_script_de_pais_unico_entrega_a_peca_errada_calado` · `reference_esma_contratos_de_evento_europa`
