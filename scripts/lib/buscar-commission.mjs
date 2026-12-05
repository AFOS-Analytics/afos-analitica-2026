/**
 * Pedido ao site da Commission des sondages, com nova tentativa em erro 5xx ou de rede (05/Dez/2026).
 *
 * O servidor responde HTTP 500 de vez em quando quando recebe pedidos em paralelo.
 * Medido em 05/12: 2 de 24 pedidos com 6 ao mesmo tempo. Em duas rodadas seguidas do
 * `pesquisas-fra.ts` ficaram "não lidas" 13 e 6 fichas, e eram fichas DIFERENTES de uma
 * rodada para a outra. Daqui a pouco o mesmo endereço responde 302 normalmente.
 * Sem nova tentativa, a conferência perdia ficha por acaso. Na varredura, um envio novo
 * que caísse num 500 sairia como "nenhum envio".
 *
 * Esgotadas as tentativas, devolve a última resposta, ou lança o último erro.
 * A falha continua aparecendo como falha; o que muda é que ela não aparece mais por acaso.
 * `contagem.retentativas` diz quantas vezes foi preciso tentar de novo, para o atalho imprimir.
 */
export const contagem = { retentativas: 0 }

/**
 * @param {string} url
 * @param {{ redirect?: RequestRedirect, method?: string, timeoutMs?: number, userAgent?: string, tentativas?: number, esperaMs?: number }} [opcoes]
 * @returns {Promise<Response>}
 */
export async function buscarCommission(url, { redirect = 'follow', method = 'GET', timeoutMs = 20_000, userAgent, tentativas = 3, esperaMs = 1500 } = {}) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { method, redirect, headers: userAgent ? { 'User-Agent': userAgent } : {}, signal: AbortSignal.timeout(timeoutMs) })
      if (r.status < 500 || i >= tentativas) return r
      await r.body?.cancel()
    } catch (e) {
      if (i >= tentativas) throw e
    }
    contagem.retentativas++
    await new Promise((ok) => setTimeout(ok, esperaMs * i))
  }
}
