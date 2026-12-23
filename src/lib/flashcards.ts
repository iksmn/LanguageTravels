/**
 * Catálogo de flashcards de TODOS os 10 idiomas no padrão Language Odyssey:
 * - Pares bilíngues oficiais do Drive (IDs globais FR-001..600, DE-001..600, etc.)
 * - Vocabulário desbloqueado nas 15 Ilhas × 6 dias
 * - Verbos do conjugador desbloqueados no Dia 6 (Immersion) de cada ilha
 * - Exportação Anki CSV UTF-8 oficial com delimitador `;` (#separator:Semicolon)
 */

import type { Store } from "../hooks/useProgress";
import type { LangCode, Week } from "../data/curriculum";
import { WEEKS, WEEK_VERBS } from "../data/curriculum";
import { WEEKS_IT, WEEK_VERBS_IT } from "../data/curriculum-it";
import { WEEKS_DE, WEEK_VERBS_DE } from "../data/curriculum-de";
import { WEEKS_ES, WEEK_VERBS_ES } from "../data/curriculum-es";
import { WEEKS_EN, WEEK_VERBS_EN } from "../data/curriculum-en";
import { WEEKS_ZH, WEEK_VERBS_ZH } from "../data/curriculum-zh";
import { WEEKS_JA, WEEK_VERBS_JA } from "../data/curriculum-ja";
import { WEEKS_RU, WEEK_VERBS_RU } from "../data/curriculum-ru";
import { WEEKS_FA, WEEK_VERBS_FA } from "../data/curriculum-fa";
import { WEEKS_AR, WEEK_VERBS_AR } from "../data/curriculum-ar";
import { WEEKS_EL, WEEK_VERBS_EL } from "../data/curriculum-el";
import { VERB_LIST } from "../data/verbs";
import { VERB_LIST_IT } from "../data/verbs-it";
import { VERBS_DE } from "../data/verbs-de";
import { VERBS_ES } from "../data/verbs-es";
import { VERBS_EN } from "../data/verbs-en";
import { VERBS_ZH } from "../data/verbs-zh";
import { VERBS_JA } from "../data/verbs-ja";
import { VERBS_RU } from "../data/verbs-ru";
import { VERBS_FA } from "../data/verbs-fa";
import { VERBS_AR } from "../data/verbs-ar";
import { VERBS_EL } from "../data/verbs-el";
import {
  DAYS_PER_ISLAND,
  ISLAND_BLUEPRINTS,
  ODYSSEY_PROJECTS,
  formatCardId,
} from "../data/odyssey";
import { OFFICIAL_PAIRS } from "../data/officialPairs";

export interface LangMeta {
  code: LangCode;
  name: string;
  flag: string;
  speech: string;
  readingLabel: string;
  hideReadingFrontDefault: boolean;
}

export const FC_LANGS: LangMeta[] = (
  ["fr", "de", "en", "es", "it", "zh", "ru", "ja", "fa", "ar", "el"] as LangCode[]
).map((code) => {
  const p = ODYSSEY_PROJECTS[code];
  return {
    code,
    name: p.name,
    flag: p.flag,
    speech: p.iso,
    readingLabel: p.readingLabel,
    hideReadingFrontDefault: Boolean(p.hideReadingOnFrontByDefault),
  };
});

const langMetaMap: Record<string, LangMeta> = Object.fromEntries(
  FC_LANGS.map((l) => [l.code, l]),
);

const WEEKS_MAP: Record<string, Week[]> = {
  fr: WEEKS,
  it: WEEKS_IT,
  de: WEEKS_DE,
  es: WEEKS_ES,
  en: WEEKS_EN,
  zh: WEEKS_ZH,
  ja: WEEKS_JA,
  ru: WEEKS_RU,
  fa: WEEKS_FA,
  ar: WEEKS_AR,
  el: WEEKS_EL,
};
const WEEKVERBS_MAP: Record<string, Record<string, string[]>> = {
  fr: WEEK_VERBS,
  it: WEEK_VERBS_IT,
  de: WEEK_VERBS_DE,
  es: WEEK_VERBS_ES,
  en: WEEK_VERBS_EN,
  zh: WEEK_VERBS_ZH,
  ja: WEEK_VERBS_JA,
  ru: WEEK_VERBS_RU,
  fa: WEEK_VERBS_FA,
  ar: WEEK_VERBS_AR,
  el: WEEK_VERBS_EL,
};
const VERBS_MAP: Record<string, { inf: string; pt: string; py?: string }[]> = {
  fr: VERB_LIST,
  it: VERB_LIST_IT,
  de: VERBS_DE,
  es: VERBS_ES,
  en: VERBS_EN,
  zh: VERBS_ZH,
  ja: VERBS_JA,
  ru: VERBS_RU,
  fa: VERBS_FA,
  ar: VERBS_AR,
  el: VERBS_EL,
};

export interface FlashCard {
  id: string;
  officialId?: string; // Ex.: FR-001, DE-009
  lang: LangCode;
  kind: "official" | "vocab" | "verb";
  word: string;
  reading?: string;
  pt: string;
  cefr: string;
  note?: string;
  island: number; // 1..15
  day: number; // 1..90
  /** Alias legado */
  week: number;
  unlocked: boolean;
}

export interface CardState {
  b: number;
  t: number;
}

const DAY_MS = 86400000;
const INTERVALS = [0, DAY_MS, 3 * DAY_MS, 7 * DAY_MS];

export function isDue(state: CardState | undefined): boolean {
  if (!state) return true;
  return Date.now() - state.t >= INTERVALS[Math.min(state.b, 3)];
}

export const INTERVAL_LABELS = ["<10 min", "1 dia", "3 dias", "7 dias"];

export interface Catalog {
  cards: FlashCard[];
  unlockedByLang: Record<string, number>;
  totalByLang: Record<string, number>;
}

export function buildCatalog(store: Store): Catalog {
  const cards: FlashCard[] = [];
  const unlockedByLang: Record<string, number> = {};
  const totalByLang: Record<string, number> = {};

  for (const lang of FC_LANGS) {
    const project = ODYSSEY_PROJECTS[lang.code];
    const langWeeks = WEEKS_MAP[lang.code];
    const verbs = VERBS_MAP[lang.code];
    const weekVerbs = WEEKVERBS_MAP[lang.code];
    const p = store.langs[lang.code];
    const days = p?.days ?? {};

    // 1. Pares bilíngues oficiais do Drive (sempre disponíveis para a aula atual ou concluída; Dia 1 já aberto para prática imediata)
    const officialList = OFFICIAL_PAIRS[lang.code] ?? [];
    for (const pair of officialList) {
      const unlocked = pair.day <= 2 || Boolean(days[pair.day] || days[pair.day - 1]);
      cards.push({
        id: `${lang.code}:off:${pair.idNum}`,
        officialId: formatCardId(lang.code, pair.idNum),
        lang: lang.code,
        kind: "official",
        word: pair.target,
        reading: pair.reading,
        pt: pair.pt,
        cefr: pair.cefr,
        note: pair.note,
        island: pair.island,
        day: pair.day,
        week: pair.island,
        unlocked,
      });
    }

    // 2. Vocabulário das 15 Ilhas
    const verbIslands = new Map<string, number>();
    for (const bp of ISLAND_BLUEPRINTS) {
      const wk = langWeeks[Math.min(bp.legacyWeekIdx, langWeeks.length - 1)] ?? langWeeks[0];
      const islandStartDay = (bp.num - 1) * DAYS_PER_ISLAND + 1;
      const islandStamp = bp.num * DAYS_PER_ISLAND;
      const vocabUnlocked = Boolean(days[islandStartDay]) || (bp.num === 1 && officialList.length === 0);

      wk.vocab.forEach((v, i) => {
        cards.push({
          id: `${lang.code}:i${bp.num}:${i}`,
          lang: lang.code,
          kind: "vocab",
          word: v.fr,
          reading: v.ipa || undefined,
          pt: v.pt,
          cefr: project.cefrStart,
          island: bp.num,
          day: islandStartDay,
          week: bp.num,
          unlocked: vocabUnlocked,
        });
      });

      const verbsUnlocked = Boolean(days[islandStamp] || days[islandStartDay + 2]);
      for (const inf of weekVerbs[wk.id] ?? []) {
        if (verbsUnlocked && !verbIslands.has(inf)) verbIslands.set(inf, bp.num);
      }
    }

    // 3. Verbos do conjugador
    const extraVerbsUnlocked = Boolean(days[85]);
    for (const v of verbs) {
      const isl = verbIslands.get(v.inf);
      cards.push({
        id: `${lang.code}:v:${v.inf}`,
        lang: lang.code,
        kind: "verb",
        word: v.inf,
        reading: v.py || undefined,
        pt: v.pt,
        cefr: project.cefrStart,
        island: isl ?? 15,
        day: (isl ?? 15) * DAYS_PER_ISLAND,
        week: isl ?? 15,
        unlocked: isl !== undefined || extraVerbsUnlocked,
      });
    }

    totalByLang[lang.code] = cards.filter((c) => c.lang === lang.code).length;
    unlockedByLang[lang.code] = cards.filter((c) => c.lang === lang.code && c.unlocked).length;
  }

  return { cards, unlockedByLang, totalByLang };
}

/* ------------------------- exportações ------------------------- */

function escSemi(s: string): string {
  if (s.includes(";") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escCsv(s: string): string {
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Exportação oficial Anki CSV UTF-8 com delimitador `;` (metodologia_idiomas.md Seção 4.2):
 * #separator:Semicolon
 * #columns:<Idioma>;Português;Tags (ou Hanzi;Pinyin;Português;Tags para Mandarim)
 * #tags column:3 (ou 4 para Mandarim)
 */
export function buildOfficialAnkiCsv(cards: FlashCard[], filterLang: string): string {
  const code = (filterLang === "all" ? cards[0]?.lang ?? "fr" : filterLang) as LangCode;
  const project = ODYSSEY_PROJECTS[code] ?? ODYSSEY_PROJECTS.fr;
  const isZhOnly = filterLang === "zh";

  const headerLines = isZhOnly
    ? [
        "#separator:Semicolon",
        "#columns:Hanzi;Pinyin;Português;Tags",
        "#tags column:4",
      ]
    : [
        "#separator:Semicolon",
        `#columns:${filterLang === "all" ? "IdiomaAlvo" : project.ankiColumn};Português;Tags`,
        "#tags column:3",
      ];

  const rows = cards.map((c) => {
    const p = ODYSSEY_PROJECTS[c.lang];
    const bp = ISLAND_BLUEPRINTS[Math.min(Math.max(c.island, 1), 15) - 1];
    const dayStr = String(c.day).padStart(3, "0");
    const tags = [
      `${p.ankiLevelKey}::${c.cefr}`,
      `${p.ankiIslandKey}::${bp.slug}`,
      `${p.ankiDayKey}::${dayStr}`,
      c.officialId ? `id::${c.officialId}` : `tipo::${c.kind}`,
    ].join(" ");

    if (isZhOnly) {
      return [c.word, c.reading ?? "", c.pt, tags].map(escSemi).join(";");
    }
    return [c.word, c.pt, tags].map(escSemi).join(";");
  });

  return [...headerLines, ...rows].join("\n") + "\n";
}

/** Arquivo legado Anki (.txt tab-separated). */
export function buildAnkiExport(cards: FlashCard[]): string {
  const rows = cards.map((c) => {
    const meta = langMetaMap[c.lang];
    const hasReading = Boolean(c.reading && ["zh", "ja", "fa", "ar", "el"].includes(c.lang));
    const front = hasReading
      ? `${c.word}<br><span style="font-size:14px">${c.reading}</span>`
      : c.word;
    const back = `${c.pt}<br><i>${meta.name}</i>`;
    const read = c.reading ?? "";
    return [front, back, read, `odyssey::${c.lang}::${c.kind}`].join("\t");
  });
  return ["#separator:tab", "#html:true", "#tags column:4", ...rows].join("\n");
}

/** CSV genérico (Excel / Sheets). */
export function buildCsvExport(cards: FlashCard[]): string {
  const header = ["ID", "Idioma", "Nível", "Ilha", "Dia", "Frente", "Leitura", "Verso"];
  const rows = cards.map((c) =>
    [
      c.officialId ?? c.id,
      langMetaMap[c.lang].name,
      c.cefr,
      String(c.island),
      String(c.day),
      c.word,
      c.reading ?? "",
      c.pt,
    ]
      .map(escCsv)
      .join(","),
  );
  return [header.map(escCsv).join(","), ...rows].join("\n");
}
