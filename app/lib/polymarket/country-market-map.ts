/**
 * Country ↔ Market Mapping Engine
 *
 * Maps Polymarket event slugs to ISO 3166-1 Alpha-3 country codes.
 * SLUGS VERIFIED against gamma-api.polymarket.com on 2026-04-13.
 */

// ─── Types ──────────────────────────────────────────────────────────

export interface ElectionRegistryEntry {
  slug: string;
  iso3: string;
  countryName: string;
  flag: string;
  electionDate: string;
  electionType: string;
  isPrimary: boolean;
  enabled: boolean;
  /**
   * O resultado é uma DISTRIBUIÇÃO: contratos mutuamente exclusivos cuja soma
   * fecha perto de 100%. Nasceu para mercado de FAIXAS (margem do voto popular,
   * número de cadeiras, comparecimento).
   *
   * Muda dois comportamentos, e os dois importam:
   *  1. O teto de outcomes gravados sobe de 10 para 20, porque cortar faixa
   *     impede somar a distribuição depois.
   *  2. O piso de ruído cai de 0,5% para 0,05%, porque numa distribuição a
   *     cauda fina É parte do dado. Descartá-la faz a soma mentir para baixo,
   *     e a soma é justamente o critério de maturidade do mercado de margem.
   *
   * ⭐ NÃO É SÓ PARA FAIXAS, e isso ficou claro em 03/Set/2026. Mercado de
   * CANDIDATO também é distribuição quando os contratos são mutuamente
   * exclusivos, e aí vale a mesma regra. O presidencial do Brasil ficou sem o
   * flag e a consequência apareceu quando fui conferir a soma no backup: a
   * série guardava 4 dos 19 contratos, porque 15 estavam abaixo de 0,5%, e a
   * soma do que estava gravado NUNCA poderia fechar. Os 15 cortados somavam
   * 1,25pp, exatamente a diferença entre os 100,10% guardados e os 101,35% reais.
   *
   * 🔑 O critério para ligar o flag não é "tem faixas", é: OS CONTRATOS SÃO
   * MUTUAMENTE EXCLUSIVOS E A SOMA DELES É UMA MEDIDA QUE A CASA USA?
   *
   * ⚠️ Ligar o flag num mercado PRIMÁRIO alarga a lista que a agregação devolve,
   * e quem desenha lista de candidato tem de cortar. Ver o `.slice` no
   * GlobalCountryDrawer, que só passou a existir por causa desta mudança.
   */
  isDistribution?: boolean;
  /**
   * Teto de desfechos gravados na série por execução (persist.ts). Ausente,
   * vale o padrão: 10, ou 20 em mercado `isDistribution`. Só se declara onde o
   * livro inteiro não cabe no padrão.
   */
  maxOutcomes?: number;
}

// ─── Static Registry ────────────────────────────────────────────────
// Manually curated — single source of truth for slug → country mapping.
// isPrimary = true means this is the main "winner" market shown on the map.
// VERIFIED: each slug returns data from gamma-api.polymarket.com/events?slug=XXX

// ISO3 → ISO2 for SVG flag paths (/flags/{iso2}.svg)
const ISO3_TO_ISO2: Record<string, string> = {
  BRA: 'br', COL: 'co', USA: 'us', HUN: 'hu', RUS: 'ru',
  AUS: 'au', FRA: 'fr', GBR: 'gb', CHL: 'cl',
};

export function getFlagPath(iso3: string): string {
  return `/flags/${ISO3_TO_ISO2[iso3] || iso3.toLowerCase().slice(0, 2)}.svg`;
}

export const ELECTION_REGISTRY: ElectionRegistryEntry[] = [
  // ── Brazil (6 markets) ────────────────
  // 🧊 DESLIGADOS em 02/Nov/2026: cobertura do Brasil encerrada em 01/Nov, painel
  // congelado e dataset fechado (v2.0.0). Os seis saem da coleta de 30 min, o STF
  // junto, por decisão do André. Religar só com nova cobertura.
  // isDistribution desde 03/Set/2026: 19 contratos mutuamente exclusivos que
  // somam ~100%, e a soma é grandeza que a casa publica. Sem o flag a série
  // guardava só os 4 acima de 0,5%.
  { slug: 'brazil-presidential-election', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2026-10-04', electionType: 'Presidential', isPrimary: true, enabled: false, isDistribution: true },
  { slug: 'brazil-presidential-election-first-round-2nd-place', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2026-10-04', electionType: 'Presidential 1T — 2nd Place', isPrimary: false, enabled: false },
  { slug: 'brazil-presidential-election-first-round-3rd-place', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2026-10-04', electionType: 'Presidential 1T — 3rd Place', isPrimary: false, enabled: false },
  { slug: 'any-brazil-stf-justice-removed-by-impeachment-before-2027', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2027-01-01', electionType: 'STF Impeachment', isPrimary: false, enabled: false },
  { slug: 'next-brazil-senate-election-most-seats-won', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2026-10-04', electionType: 'Senate', isPrimary: false, enabled: false },
  { slug: 'brazil-annual-inflation-2026', iso3: 'BRA', countryName: 'Brazil', flag: 'br', electionDate: '2026-12-31', electionType: 'Inflation 2026', isPrimary: false, enabled: false },

  // ── Colombia (2 markets) ──────────────
  { slug: 'colombia-presidential-election', iso3: 'COL', countryName: 'Colombia', flag: 'co', electionDate: '2026-06-21', electionType: 'Presidential', isPrimary: true, enabled: true },
  { slug: 'colombia-presidential-election-1st-round-winner', iso3: 'COL', countryName: 'Colombia', flag: 'co', electionDate: '2026-05-31', electionType: 'Presidential 1st Round', isPrimary: false, enabled: true },

  // ── Peru (1 market) ──────────────
  { slug: 'peru-presidential-election-winner', iso3: 'PER', countryName: 'Peru', flag: 'pe', electionDate: '2026-06-07', electionType: 'Presidential', isPrimary: true, enabled: true },

  // ── United States (3 markets) ─────────
  { slug: 'presidential-election-winner-2028', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2028-11-03', electionType: 'Presidential', isPrimary: true, enabled: true },
  { slug: 'republican-presidential-nominee-2028', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2028-11-03', electionType: 'Republican Nominee', isPrimary: false, enabled: true },
  { slug: 'democratic-presidential-nominee-2028', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2028-11-03', electionType: 'Democratic Nominee', isPrimary: false, enabled: true },

  // ── Hungary ───────────────────────────
  { slug: 'next-prime-minister-of-hungary', iso3: 'HUN', countryName: 'Hungary', flag: 'hu', electionDate: '2026-04-01', electionType: 'Prime Minister', isPrimary: true, enabled: true },

  // ── Russia ────────────────────────────
  { slug: 'russia-parliamentary-election-winner', iso3: 'RUS', countryName: 'Russia', flag: 'ru', electionDate: '2026-09-20', electionType: 'Parliamentary', isPrimary: true, enabled: true },

  // ── Australia ──────────────────────────
  { slug: 'farrer-by-election-winner', iso3: 'AUS', countryName: 'Australia', flag: 'au', electionDate: '2026-05-09', electionType: 'By-Election Farrer', isPrimary: true, enabled: true },

  // ── France ────────────────────────────
  { slug: 'french-election-called-by', iso3: 'FRA', countryName: 'France', flag: 'fr', electionDate: '2027-04-10', electionType: 'Election Timeline', isPrimary: true, enabled: true },
  // 🇫🇷 Presidencial 2027 — COLETA ligada em 08/Nov/2026, para a série do painel
  // da França começar já (decisão do André: coletar já, mostrar depois). Todos
  // `isPrimary: false`: o mapa global segue mostrando o contrato acima.
  // `isDistribution` só onde os contratos são mutuamente exclusivos e a SOMA é
  // medida (vencedor e mais votado no 1º turno). No "quem vai ao 2º turno" a
  // soma dá ~200 e na "cédula" os contratos não se excluem: sem o flag.
  // maxOutcomes 80 desde 12/Nov/2026: o livro de vitória tinha 46 contratos
  // reais acima do piso e o teto de 20 da distribuição descartava 26 (1,30pp
  // da soma). 80 dá folga para contrato novo sem mexer no padrão dos outros.
  { slug: 'next-french-presidential-election', iso3: 'FRA', countryName: 'France', flag: 'fr', electionDate: '2027-04-25', electionType: 'Presidential', isPrimary: false, enabled: true, isDistribution: true, maxOutcomes: 80 },
  { slug: 'french-presidential-election-first-round-winner', iso3: 'FRA', countryName: 'France', flag: 'fr', electionDate: '2027-04-11', electionType: 'Presidential 1st Round Winner', isPrimary: false, enabled: true, isDistribution: true },
  { slug: 'next-french-presidential-election-who-will-advance-to-the-2nd-round', iso3: 'FRA', countryName: 'France', flag: 'fr', electionDate: '2027-04-11', electionType: 'Presidential 2nd Round Qualifiers', isPrimary: false, enabled: true },
  { slug: '2027-french-presidential-election-who-will-be-on-the-ballot', iso3: 'FRA', countryName: 'France', flag: 'fr', electionDate: '2027-04-11', electionType: 'Presidential Ballot', isPrimary: false, enabled: true },

  // ── United Kingdom ────────────────────
  { slug: 'uk-election-called-by', iso3: 'GBR', countryName: 'United Kingdom', flag: 'gb', electionDate: '2029-01-01', electionType: 'Election Timeline', isPrimary: true, enabled: true },

  // ── US Senate 2026 ────────────────────
  // 🧊 Congelado em 15/Dez/2026 (decidido em 10/Nov, à espera da última projeção da AP, que veio em 12/Dez): cobertura das midterms encerrada em 09/Nov, painel EUA
  // congelado na leitura da véspera (public/us-congelado/). Os 9 mercados de
  // 2026 saem da coleta de 30 min por ordem do André; os 3 de 2028 continuam
  // (outra eleição, e mantêm os EUA no mapa global). Religar só com nova cobertura.
  { slug: 'which-party-will-win-the-senate-in-2026', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'Senate 2026', isPrimary: false, enabled: false },
  { slug: 'texas-republican-senate-primary-winner', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-03-03', electionType: 'Texas Senate Primary', isPrimary: false, enabled: false },

  // ── US midterms 03/Nov/2026 — COLETA ligada em 28/Jul/2026 ──────────
  // Slugs conferidos um a um pelo proxy /api/polymarket/lookup em 28/Jul.
  // A coleta começa AGORA, antes de existir tela, porque histórico de mercado
  // não se recupera: o que não for gravado hoje não existe em outubro.
  { slug: 'which-party-will-win-the-house-in-2026', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'House 2026', isPrimary: false, enabled: false },
  { slug: 'republican-senate-seats-after-the-2026-midterm-elections-927', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'Senate Seats 2026', isPrimary: false, enabled: false, isDistribution: true },
  { slug: 'republican-house-seats-after-the-2026-midterm-elections', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'House Seats 2026', isPrimary: false, enabled: false, isDistribution: true },
  { slug: 'how-many-republican-governors-after-the-2026-midterm-elections', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'Governors 2026', isPrimary: false, enabled: false, isDistribution: true },
  // ⭐ O mercado que decide o cruzamento limpo (saída D): mede a MESMA grandeza
  // do generic ballot. Hoje NÃO serve, e isso está medido: as faixas somam 1,4610
  // em 28/Jul (1,4975 em 27/Jul) contra ~1,00 de um mercado coerente, com só
  // USD 112 mil de volume. Entra para GUARDAR SÉRIE, não para publicar. O portão
  // para subir à tela é soma entre 0,95 e 1,05 E volume acima de um piso.
  { slug: '2026-midterms-house-popular-vote-margin-of-victory-224', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'House Popular Vote Margin', isPrimary: false, enabled: false, isDistribution: true },
  { slug: '2026-midterms-house-turnout', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'House Turnout 2026', isPrimary: false, enabled: false, isDistribution: true },
  { slug: 'will-the-2026-midterm-elections-happen-as-scheduled', iso3: 'USA', countryName: 'United States', flag: 'us', electionDate: '2026-11-03', electionType: 'Midterms As Scheduled', isPrimary: false, enabled: false },

  // ── Chile ─────────────────────────────
  { slug: 'chile-presidential-election', iso3: 'CHL', countryName: 'Chile', flag: 'cl', electionDate: '2025-11-16', electionType: 'Presidential', isPrimary: true, enabled: true },
];

// ─── Lookup Functions ───────────────────────────────────────────────

export function getEntriesByCountry(iso3: string): ElectionRegistryEntry[] {
  return ELECTION_REGISTRY.filter(e => e.iso3 === iso3);
}

export function getPrimaryEntry(iso3: string): ElectionRegistryEntry | undefined {
  return ELECTION_REGISTRY.find(e => e.iso3 === iso3 && e.isPrimary);
}

export function getTrackedCountries(): string[] {
  return Array.from(new Set(ELECTION_REGISTRY.map(e => e.iso3)));
}
