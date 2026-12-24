# AFOS Analytics — Atualização Completa (FRANÇA 2027)

Atualiza o **painel da França** (`/[idioma]/dashboard/fr`): confere o mercado nos dois livros, confere as coletas automáticas de pesquisa e de imprensa, reescreve o texto do painel nos 3 idiomas, e publica.

Criado em 08/Nov/2026. Molde: `/atualizar-brz` (painel com texto) e `/atualizar-usa` (trava, imprensa). Onde este arquivo não fala, valem as regras daqueles dois.

## ⛔ Antes de tudo

- **Comando que GRAVA só roda quando o André pede NA HORA.** Plano combinado antes não autoriza.
- 🔇 **Silêncio eleitoral** (lei de 1977, art. 11): de sexta 22:00 UTC a domingo 18:00 UTC antes de **11/Abr/2027** e de **25/Abr/2027** (datas antecipadas pelo Élysée em 23/12/2026; eram 18/04 e 02/05), NÃO rodar este comando. Nada de texto, preço ou comentário de pesquisa. A tela já se congela sozinha (`lib/fr/silencio-eleitoral.ts`); o comando não pode furar.
- 🌍 **País SEMPRE explícito:** `--pais=fra` nos scripts, `country=fra` nas rotas. Conferir o país impresso na 1ª linha da saída.
- 🌳 **Trabalhar e publicar de um worktree de `origin/main`**, nunca da árvore principal.

## ETAPA 1: Mercado, dois livros

```bash
npx tsx scripts/capture-guard.ts --pais=fra          # ler a ÚLTIMA linha: VEREDITO: APROVADO | BLOQUEADO
npx tsx scripts/kalshi-prontidao.ts --pais=fra       # VEREDITO: PRONTO PARA A TELA | AINDA NÃO
curl -s "https://www.afos-analytics.com/api/polymarket?country=fra&fresh=1"
curl -s "https://www.afos-analytics.com/api/kalshi?country=fra&fresh=1"   # entra se avaliacao.ok
```

- 🎯 **Certificação (decisão do André, 08/Nov/2026):** vencer e 1º colocado são livros de resultado exclusivo e se certificam **por livro** (`CERTIFICAÇÃO POR LIVRO`). Vai ao 2º turno e estará na cédula são contratos independentes e se certificam **por contrato** (`CERTIFICAÇÃO POR CONTRATO`): com o livro bloqueado, publica-se só o contrato listado como certificado, com o valor da 2ª leitura (`.cache/capture-guard/ultima-fra.json`, campo `contratosOk`). Nada que não esteja em uma das duas listas entra no texto.
- 🔁 **Regra desde 08/Nov/2026 (decisão do André):** a Kalshi entra com o PREÇO DA HORA sempre que a leitura passa na avaliação (`avaliacao.ok` na resposta da rota: soma 85 a 120, líder com oferta de compra e de venda). A prontidão de 14 dias (`npx tsx scripts/kalshi-prontidao.ts --pais=fra`) passou a valer só para a SÉRIE: antes de `PRONTO`, nada de variação semanal nem superlativo da Kalshi, e qualquer "desde" diz "desde 08/11/2026".
- 💰 **Volume (desde 24/Nov/2026, decisão do André):** os dois livros em **USD nocional**, contratos negociados x US$ 1, a convenção que as duas plataformas mostram (o `volumeNum` da Polymarket é contrato do lado tomador, não dinheiro; a Kalshi informa contratos, x US$ 1 de face). Lado a lado, nunca somados, nunca "dinheiro em jogo" nem "dinheiro que mudou de mão". A tela mostra a faixa "Volume acumulado" sozinha; números e conferência com as fontes: `node scripts/volume-acumulado-fra.mjs [--de= --ate=]`.
- Kalshi: frescor é `ultimaNegociacaoEm`, não `cadastroAtualizadoEm`.
- ⛔ Contratos de enchimento ("Candidate A") não são preço. A coleta já os descarta (`app/lib/polymarket/bootstrap.ts`).

**Série da semana:** `node scripts/semana-do-contrato.mjs --pais=fr --de=... --ate=...` (lê o backup do Neon). Com `--neon` (desde 23/Nov/2026) ele lê as mesmas tabelas DIRETO NO NEON, sem a cauda cega do backup: é o que vale para o dia de hoje e para superlativo "desde" (controle: na semana de 15 a 21/11 os dois modos dão saída idêntica; série cortada dá 140 linhas diferentes). A série da Polymarket da França começa em **08/Nov/2026, 19:30 UTC** (a captura das 18:30 foi descartada pela quarentena por causa dos contratos de enchimento); a da Kalshi em **08/Nov/2026, 18:25 UTC**. Superlativo é "desde" essas datas. A semana da **Kalshi** (desde 22/Nov/2026, quando a prontidão passou a PRONTO): `npx tsx scripts/semana-kalshi.ts --pais=fra --de=... --ate=...`, que lê o Neon direto (sem a cauda cega do backup), com fechamento por dia, piso e topo contra a série, contratos negociados e controle positivo contra a rota ao vivo (`semana-do-contrato.mjs` só lê a Polymarket).

## ETAPA 2: Pesquisas e imprensa (coletas automáticas)

Coletadas pelos crons (`refresh-fr-polls` às 07:40 e 19:40 UTC; `refresh-fr-press` às 06:25, 12:25 e 18:25 UTC). Aqui só se CONFERE:

- **Pesquisas:** rodar `/atualizar-pesquisas-fra` se houver ficha nova pendente ou se o atalho `scripts/pesquisas-fra.ts` disser `MUDOU`. A idade do registro `fr-polls` não diz se o cron rodou (ele só grava quando algo muda): quem diz é a seção `CRON` do atalho (06/Dez/2026).
- **Imprensa:** a seção mostra o último registro `fr-press`. Se ele tiver mais de 8h, disparar a rota do cron (ver `/atualizar-pesquisas-fra`, mesmo método) com `refresh-fr-press`.
- A lista de 24 veículos foi aprovada pelo André em 08/Nov/2026. Mudar a lista exige ordem dele.

## ETAPA 3: Texto do painel (3 idiomas), FORA DA TELA desde 23/Nov/2026

⛔ **Esta etapa não roda mais** (decisão do André, 23/Nov/2026). O painel segue o padrão dos painéis do Brasil e dos EUA quando estavam ao vivo: no topo, o cartão do Tradeoff França (aparece sozinho a partir da №1, `soComEdicao`), o da AFOS Weekly França e o cartão fixo de apresentação `app/components/fr/FrIntroCard.tsx`, sem número, que não envelhece. O texto diário envelhecia sozinho à meia-noite UTC, e a leitura cruzada da semana é das edições. Os `analise.*.json` ficam no repositório; voltar é recolocar `FrAnaliseSection` no `FrDashboardClient.tsx`. O `medidas-fra.ts` continua sendo o atalho da rodada: ele mede o que vai para os PERFIS (ETAPA 4) e para a Weekly e o Tradeoff. O registro abaixo fica como histórico das regras.

Arquivos: `public/fr/analise.pt-BR.json` (ORIGEM, como no painel do Brasil), `.en.json`, `.es.json`. Formato: `{ updatedAt, titulo, paragrafos[] }`, negrito com `**...**` no início de cada parágrafo.

🧮 **ATALHO, rodar ANTES de escrever** (criado 08/Nov/2026): `npx tsx scripts/medidas-fra.ts` (só leitura; precisa do `.env.local` no worktree). Numa chamada só: idade das coletas de pesquisa e imprensa, fichas pendentes, manchetes do dia, os dois livros, e por candidato a média (30 dias), listas, 1º lugar, top-2 e duelos (45 dias), com as MESMAS funções da tela. Termina com a **CONFERÊNCIA DO TEXTO**: os números do `analise.pt-BR.json` publicado que não aparecem na medição de agora. Data, ano e lei aparecem ali por natureza; preço ou contagem ali é número velho no texto. ⚠️ As contagens mudam SEM pesquisa nova: a janela de 45 dias anda um dia por dia. Em que dia o texto publicado envelhece, e o que a janela já tirou desde ele, está na seção `A JANELA ANDA` do `scripts/pesquisas-fra.ts` (21/Nov/2026).
   Depois vem a **CONFERÊNCIA DO PREÇO POR ETIQUETA** (desde 10/Nov/2026): cada preço do texto (2 casas) com o livro, o contrato e o candidato a quem ele pertence agora; `⚠️` quando não é de ninguém que o parágrafo cita. Existe porque a conferência por número deixa passar preço velho que coincide com o de OUTRO contrato: em 10/Nov, "Kalshi 49,00" de Le Pen (já a 50,00) passou porque 49,00 era o preço de Jean Lassalle na cédula, e mais três preços velhos passaram do mesmo jeito.
   ⏱️ A Kalshi anda entre a medição e o commit (10/Nov: Mélenchon de 13,00 para 12,00 num negócio às 20:16:57). Rodar o atalho de novo logo antes do commit, e não escrever empate ou ordem da Kalshi que dependa de um único negócio.

- **Descrever a medição, não defender tese.** Mercado e pesquisa lado a lado, nunca subtraídos (o mercado paga VENCER; a pesquisa mede intenção de voto no 1º turno).
- 🔢 **Todo número do texto sai de uma medição desta rodada e é conferido antes de gravar.** "Todas as listas", "todos os duelos", "sempre" são superlativos: contar no dado (ex.: em 08/Nov, Le Pen em 1º em 60 de 60 listas dos últimos 45 dias e à frente em 28 de 28 duelos em que aparece). Superlativo sem contagem não entra.
- 🏷️ Todo número diz de qual contrato e de qual livro é; toda média diz quantas listas e institutos.
- ⛔ Sem travessão. Sem rótulo de inclinação política para candidato ou veículo. A falha da nossa máquina nunca é assunto do texto.
- Traduzir NA SESSÃO (nunca por API), ler as três versões INTEIRAS. Decimal do painel: vírgula em PT-BR e ES, ponto em EN (`lib/i18n/numero.ts`); no texto, seguir a mesma regra.

## ETAPA 4: Perfil dos candidatos

Quando a seção de perfis existir, os textos dela também moram em JSON nos 3 idiomas e seguem as regras da ETAPA 3. São os **8 candidatos com mais de 5 pontos no mercado ou na média das pesquisas** (decisão do André, 08/Nov/2026). 🔢 **A média só conta com 3 listas ou mais** (decisão do André, 18/Dez/2026; `MIN_LISTAS_MEDIA_PERFIL` em `lib/fr/candidatos.ts`): com 1 ou 2 listas, só o mercado leva o candidato aos perfis. Caso que motivou: Hollande, 8,0 em 1 lista e 2,10 no contrato de vencer, saiu dos perfis. O texto dele fica no JSON e volta sozinho se ele passar. Candidato que cair abaixo dos dois limites sai na rodada seguinte; quem passar entra.

## ETAPA 5: Cartão social (NÃO se regera)

Desde 08/Nov/2026 (decisão do André) o cartão do painel é **permanente e sem número**: descreve o que o painel mede, nos 3 idiomas (`public/brand/og-fr-panel-{en,pt,es}-1200x627.png`). O link do painel circula por semanas e WhatsApp, LinkedIn e X guardam a imagem do primeiro compartilhamento, então número no cartão envelheceria sem conserto. **Esta rodada não mexe no cartão.** Regerar (`node scripts/build-og-card-fr-panel.mjs`) só quando o TEXTO do cartão mudar. Número em cartão é das edições (Weekly, Tradeoff), que têm endereço próprio.

## ETAPA 6: Conferir, publicar, conferir de novo

```bash
npx tsc --noEmit -p .                           # o build type-checa scripts/
npx tsx scripts/check-hardcoded-ptbr.ts
npx tsx scripts/check-locale-json.ts              # EN/ES da França: mesmo updatedAt, perfis, parágrafos e números do pt-BR
git add <arquivos por NOME>                      # nunca add -A
git commit ...; git push origin HEAD:main
npx vercel --prod --yes --cwd <worktree>         # conferir depois com vercel inspect: target production
```

**Depois do deploy, com navegador (playwright), nos 3 idiomas** (atalho desde 22/Nov/2026: `node scripts/conferir-tela-fra.mjs --velho=<commit anterior>`, que confere os itens abaixo pelo texto renderizado e diz se a Kalshi está NA TABELA ou em espera; mutação conferida: `--esperar=<commit velho>` reprova): a página responde 200; no topo, os cartões das edições (desde 27/Nov/2026 cada um tem de apontar para a ÚLTIMA edição publicada da Weekly e do Tradeoff França, lida do disco; antes bastava "AFOS WEEKLY" e um "№" na página e o cartão do Tradeoff não se conferia; mutação conferida: edição publicada falsa de 03/12 no disco reprova os 3 idiomas) e o de apresentação, e o texto diário FORA da tela (desde 23/Nov/2026), sem nenhum travessão; nenhuma palavra em português em EN/ES; o mercado carrega; a Kalshi segue oculta ou aparece conforme a prontidão; os links "fonte ↗" aparecem fora da França; desde 23/Nov/2026, também os PERFIS (quantos com o texto atual; com --velho, perfil que mudou não pode mostrar o texto velho) e a IMPRENSA (nenhuma manchete repetida com e sem rubrica, com controle positivo da regra). Entrega visual se confere com navegador, não com grep.

📅 **Datas: MÊS/DIA em inglês, DIA/MÊS em pt-BR e espanhol** (decisão do André, 24/Nov/2026). A tela EN já formata mês/dia (componentes en-US), e o texto dos perfis EN segue a mesma ordem. O `check-locale-json` confere por idioma: no EN acusa `[data dia/mês no EN]` (data igual à do pt-BR sem inverter, ou dia acima de 12 na 1ª posição); no ES acusa `[data invertida]` e `[data mês/dia]`. Mutação conferida em 24/Nov. Histórico: até 22/11 o perfil EN escrevia mês/dia e o texto EN dia/mês, e a mesma data da Lagarde saía de dois jeitos na tela.

🕰️ **E o mercado da TELA é o de agora?** (atalho criado 10/Nov/2026) `node scripts/frescor-tela-fra.mjs`, só leitura: lê a rota como a tela lê, furando a borda e fresca, compara preço e VOLUME por candidato e data o dado da tela pela série do backup. `VEREDITO: TELA ATRASADA` = a tabela mostra outro momento que o texto. Em 10/Nov o texto saiu com a leitura das 20:16 e a tabela mostrou a das 12:30 por mais de 2h: dois caches com stale-while-revalidate empilhados, e o `fetchedAt` da rota é a hora do PEDIDO, não a do dado.

## ✅ A tela é PÚBLICA desde 08/Nov/2026

O André decidiu publicar duas semanas antes da Weekly №1 (opção B). As 5 chaves foram viradas no mesmo commit; despublicar é desvirar as mesmas 5:
1. `robots` em `app/[locale]/dashboard/fr/page.tsx` (indexável);
2. `app/sitemap.ts` (o painel entrou em 08/Nov; as edições de Weekly e Tradeoff da França e os índices `/weekly/fr` e `/tradeoff/fr` entram sozinhos desde 12/Nov, pelo laço sobre `PAISES_WEEKLY` e `PAISES_TRADEOFF`, quando houver a primeira edição publicada);
3. `lib/llms/llms-txt.ts`;
4. `scripts/indexnow-ping.mjs` depois do deploy;
5. `CountrySelector`: `fr` com `ready: true`.

Depois de cada deploy que mexe na tela, `node scripts/indexnow-ping.mjs` (a lista sai de `lib/paineis.mjs`: só os painéis ao vivo, hoje `/dashboard/fr` nos 3 idiomas; a Daily só entra quando há Daily nova). `--dry-run` lista sem enviar.

## Memórias relacionadas

`project_franca_2027_estudo_painel` · `feedback_pais_nao_se_mistura_e_fallback_silencioso_entrega_o_outro` · `feedback_o_superlativo_erra_o_universo_nao_so_a_janela` · `feedback_comando_so_quando_o_andre_pede`
