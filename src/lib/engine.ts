import type { LangCode, Week } from "../data/curriculum";
import {
  activeLang,
  conjugateLang,
  dicteeLines,
  langMeta,
  verbList,
  weeks,
  weekVerbs,
  withPronounLang,
} from "../data/content";
import {
  DAYS_PER_ISLAND,
  DAY_STAGES,
  ISLANDS_TOTAL,
  PAIRS_PER_CONTENT_DAY,
  STAGE_ORDER,
  TOTAL_DAYS,
  formatCardId,
  getIslandBlueprint,
  getOdysseyProject,
  officialCardIdRange,
  type DayStageKey,
  type DayStageMeta,
  type IslandBlueprint,
} from "../data/odyssey";
import { OFFICIAL_PAIRS } from "../data/officialPairs";
import type { IconName } from "../components/Icons";

export { DAYS_PER_ISLAND, ISLANDS_TOTAL, TOTAL_DAYS };
export const WEEKS_TOTAL = ISLANDS_TOTAL; // alias de compatibilidade para mapas/componentes

export const SESSION_ICONS: Record<DayStageKey, IconName> = {
  exploration: "book",
  construction: "pen",
  interaction: "chat",
  expansion: "ear",
  connexion: "trophy",
  immersion: "cap",
};

export type SessionType = DayStageKey;

export interface DayCardPair {
  id: string; // Ex.: FR-001
  idNum: number; // 1..600
  island: number; // 1..15
  day: number; // 1..90
  target: string;
  pt: string;
  reading?: string;
  cefr: "A1" | "A2" | "B1" | "B2";
  note?: string;
  officialFromDrive: boolean;
}

export interface DayInfo {
  day: number; // 1..90
  island: number; // 1..15
  /** Alias para compatibilidade com componentes legados. */
  week: number;
  dayInIsland: 1 | 2 | 3 | 4 | 5 | 6;
  stage: DayStageMeta;
  type: DayStageKey;
  blueprint: IslandBlueprint;
  weekData: Week;
  cardRange: { start: number; end: number; prefix: string; label: string } | null;
  isFinalExam: boolean;
}

export const SESSION_META = DAY_STAGES;

export function getIslandWeekData(islandNum: number, langWeeks: Week[] = weeks()): Week {
  const bp = getIslandBlueprint(islandNum);
  const base = langWeeks[Math.min(bp.legacyWeekIdx, langWeeks.length - 1)] ?? langWeeks[0];
  return {
    ...base,
    num: islandNum,
    theme: bp.themePt,
    color: bp.color,
  };
}

export function getDayInfo(day: number, lang: LangCode = activeLang()): DayInfo {
  const d = Math.min(Math.max(Math.round(day), 1), TOTAL_DAYS);
  const island = Math.ceil(d / DAYS_PER_ISLAND); // 1..15
  const dayInIsland = (((d - 1) % DAYS_PER_ISLAND) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  const type = STAGE_ORDER[dayInIsland - 1];
  const stage = DAY_STAGES[type];
  const blueprint = getIslandBlueprint(island);
  const weekData = getIslandWeekData(island);
  const cardRange = officialCardIdRange(lang, island, dayInIsland);
  return {
    day: d,
    island,
    week: island,
    dayInIsland,
    stage,
    type,
    blueprint,
    weekData,
    cardRange,
    isFinalExam: d === TOTAL_DAYS,
  };
}

/**
 * Retorna os 8 pares oficiais do dia (dias 1..5 de cada ilha; 0 no dia 6 Immersion).
 * Prioriza integralmente os pares oficiais publicados no Drive (OFFICIAL_PAIRS).
 */
export function getDayPairs(day: number, lang: LangCode = activeLang()): DayCardPair[] {
  const info = getDayInfo(day, lang);
  if (!info.cardRange) return []; // Dia 6 (Immersion): 0 novos pares

  const published = (OFFICIAL_PAIRS[lang] ?? []).filter((p) => p.day === info.day);
  if (published.length > 0) {
    return published.map((p) => ({
      id: formatCardId(lang, p.idNum),
      idNum: p.idNum,
      island: info.island,
      day: info.day,
      target: p.target,
      pt: p.pt,
      reading: p.reading,
      cefr: p.cefr,
      note: p.note,
      officialFromDrive: true,
    }));
  }

  // Fallback estruturado usando vocabulário, diálogos e ditados do currículo do idioma
  const wk = info.weekData;
  const project = getOdysseyProject(lang);
  const defaultCefr = (project.cefrStart === "B1" ? "B1" : info.island >= 11 ? "A2" : "A1") as
    | "A1"
    | "A2"
    | "B1";

  const rawPool: { target: string; pt: string; reading?: string; note?: string }[] = [];
  for (const v of wk.vocab) {
    rawPool.push({ target: v.fr, pt: v.pt, reading: v.ipa || undefined });
  }
  for (const dl of wk.dialogue) {
    rawPool.push({ target: dl.fr, pt: dl.pt, reading: dl.py || undefined });
  }
  for (const dt of dicteeLines(wk.id, 6)) {
    rawPool.push({ target: dt.fr, pt: dt.pt, reading: dt.py || undefined });
  }

  // Completa com ilhas vizinhas se o pool local tiver < 8 itens únicos
  const seen = new Set<string>();
  const unique: typeof rawPool = [];
  for (const item of rawPool) {
    const k = item.target.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    unique.push(item);
  }

  const allWeeks = weeks();
  for (let offset = 1; unique.length < PAIRS_PER_CONTENT_DAY * 5 && offset < allWeeks.length; offset++) {
    const other = allWeeks[(info.blueprint.legacyWeekIdx + offset) % allWeeks.length];
    for (const v of other.vocab) {
      const k = v.fr.trim().toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push({ target: v.fr, pt: v.pt, reading: v.ipa || undefined });
      }
    }
    for (const dl of other.dialogue) {
      const k = dl.fr.trim().toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push({ target: dl.fr, pt: dl.pt, reading: dl.py || undefined });
      }
    }
  }

  const offsetStart = (info.dayInIsland - 1) * PAIRS_PER_CONTENT_DAY;
  const result: DayCardPair[] = [];
  for (let i = 0; i < PAIRS_PER_CONTENT_DAY; i++) {
    const src = unique[(offsetStart + i) % unique.length];
    const idNum = info.cardRange.start + i;
    result.push({
      id: formatCardId(lang, idNum),
      idNum,
      island: info.island,
      day: info.day,
      target: src.target,
      pt: src.pt,
      reading: src.reading,
      cefr: defaultCefr,
      note: src.note,
      officialFromDrive: false,
    });
  }
  return result;
}

/* ------------------------- RNG determinístico ------------------------- */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------------------- geradores de questões ------------------------- */

export interface GenQ {
  id?: string;
  prompt: string;
  options: string[];
  a: number;
  audio?: string;
  why?: string;
}

type Pool = { fr: string; pt: string }[];

function pickDistractors(
  pool: Pool,
  correct: { fr: string; pt: string },
  field: "fr" | "pt",
  n: number,
  rng: () => number,
): string[] {
  const others = pool.filter((v) => v.fr !== correct.fr).map((v) => v[field]);
  return shuffle([...new Set(others)], rng).slice(0, n);
}

function translateQs(pool: Pool, n: number, seed: number): GenQ[] {
  const rng = mulberry32(seed);
  return shuffle(pool, rng)
    .slice(0, n)
    .map((v, idx) => {
      const opts = shuffle([v.pt, ...pickDistractors(pool, v, "pt", 3, rng)], rng);
      return {
        id: `TR-${idx + 1}`,
        prompt: `O que significa «${v.fr}»?`,
        options: opts,
        a: opts.indexOf(v.pt),
        why: `«${v.fr}» significa “${v.pt}”.`,
      };
    });
}

function reverseQs(pool: Pool, n: number, seed: number): GenQ[] {
  const rng = mulberry32(seed);
  const langName = langMeta().name.toLowerCase();
  return shuffle(pool, rng)
    .slice(0, n)
    .map((v, idx) => {
      const opts = shuffle([v.fr, ...pickDistractors(pool, v, "fr", 3, rng)], rng);
      return {
        id: `RV-${idx + 1}`,
        prompt: `Como se diz “${v.pt}” em ${langName}?`,
        options: opts,
        a: opts.indexOf(v.fr),
        why: `Em ${langName}: «${v.fr}».`,
      };
    });
}

function listeningQs(pool: Pool, n: number, seed: number): GenQ[] {
  const rng = mulberry32(seed);
  return shuffle(pool, rng)
    .slice(0, n)
    .map((v, idx) => {
      const opts = shuffle([v.fr, ...pickDistractors(pool, v, "fr", 3, rng)], rng);
      return {
        id: `LS-${idx + 1}`,
        prompt: "Ouça com atenção e selecione a expressão correta",
        options: opts,
        a: opts.indexOf(v.fr),
        audio: v.fr,
        why: `Você ouviu «${v.fr}» — ${v.pt}.`,
      };
    });
}

function mixedQs(pool: Pool, n: number, seed: number): GenQ[] {
  const rng = mulberry32(seed);
  const t = translateQs(pool, Math.ceil(n / 2), seed + 7);
  const r = reverseQs(pool, Math.floor(n / 2), seed + 13);
  return shuffle([...t, ...r], rng);
}

function poolForIslands(islandNums: number[], lang: LangCode = activeLang()): Pool {
  const items: Pool = [];
  const seen = new Set<string>();
  for (const num of islandNums) {
    // Inclui os pares oficiais da ilha (se existirem) + vocabulário do currículo
    const official = (OFFICIAL_PAIRS[lang] ?? []).filter((p) => p.island === num);
    for (const p of official) {
      if (!seen.has(p.target)) {
        seen.add(p.target);
        items.push({ fr: p.target, pt: p.pt });
      }
    }
    const wk = getIslandWeekData(num);
    for (const v of wk.vocab) {
      if (!seen.has(v.fr)) {
        seen.add(v.fr);
        items.push({ fr: v.fr, pt: v.pt });
      }
    }
  }
  return items;
}

/** Questões de conjugação no presente a partir dos verbos da ilha. */
function conjugateQs(verbInfs: string[], n: number, seed: number): GenQ[] {
  const rng = mulberry32(seed);
  const vmap = Object.fromEntries(verbList().map((v) => [v.inf, v]));
  const usable = verbInfs.filter((inf) => vmap[inf] && conjugateLang(inf) !== null);
  return shuffle(usable, rng)
    .slice(0, n)
    .map((inf, idx) => {
      const verb = vmap[inf];
      const forms = conjugateLang(inf)!;
      const person = Math.floor(rng() * 6);
      const correct = forms[person];
      if (!correct) return null;
      const pronoun = withPronounLang(person, correct).replace(/ .+$/, "");
      const others = [...new Set(forms.filter((_, i) => i !== person && forms[i]))];
      const distractors = shuffle(others, rng).slice(0, 3);
      const options = shuffle([correct, ...distractors], rng);
      const q: GenQ = {
        id: `CJ-${idx + 1}`,
        prompt: `Conjugue: « ${pronoun} ___ » (${inf})`,
        options,
        a: options.indexOf(correct),
        why: `${withPronounLang(person, correct)} — presente de « ${inf} » (${verb.pt}).`,
      };
      return q;
    })
    .filter((q): q is GenQ => q !== null);
}

/** Questões de uma sessão (Expansion = escuta, Connexion = desafio acumulado, Immersion = avaliação/exame). */
export function sessionQuestions(info: DayInfo, seed: number): GenQ[] {
  const { island, type, weekData, isFinalExam } = info;
  const upToIslands = Array.from({ length: island }, (_, i) => i + 1);
  const currentPool = poolForIslands([island]);
  const fullPool = poolForIslands(upToIslands);

  if (isFinalExam) {
    const allPool = poolForIslands(Array.from({ length: ISLANDS_TOTAL }, (_, i) => i + 1));
    return [
      ...mixedQs(allPool, 7, seed),
      ...conjugateQs(weekVerbs()[weekData.id] ?? [], 3, seed + 37),
    ];
  }

  switch (type) {
    case "expansion":
      return listeningQs(currentPool.length >= 4 ? currentPool : fullPool, 5, seed);
    case "connexion":
      return [
        ...mixedQs(fullPool, 5, seed),
        ...conjugateQs(weekVerbs()[weekData.id] ?? [], 3, seed + 31),
      ];
    case "immersion": {
      const authored = weekData.quiz.map((q, idx) => ({
        id: `IM-${idx + 1}`,
        prompt: q.q,
        options: q.options,
        a: q.a,
        why: q.why,
      }));
      const extra = mixedQs(currentPool.length >= 4 ? currentPool : fullPool, Math.max(0, 6 - authored.length), seed + 19);
      return [...authored, ...extra];
    }
    default:
      return [];
  }
}

/* ------------------------------ XP e níveis --------------------------- */

export const XP = {
  exploration: 25,
  construction: 25,
  interaction: 30,
  perQuestion: 12,
  perfectBonus: 20,
  immersionPerQuestion: 15,
  immersionPerfectBonus: 30,
  examPerQuestion: 20,
  examPerfectBonus: 100,
  examPassScore: 6,
};

export const LEVEL_STEP = 350;

export const LEVEL_TITLES = [
  "Viajante I",
  "Explorador II",
  "Navegador III",
  "Cartógrafo IV",
  "Poliglota V",
  "Embaixador VI",
  "Mestre das Ilhas VII",
  "Guardião da Odisseia VIII",
];

export function levelFromXp(xp: number): number {
  return Math.floor(xp / LEVEL_STEP) + 1;
}

export function levelTitle(xp: number): string {
  const lvl = levelFromXp(xp);
  const t = LEVEL_TITLES[Math.min(lvl - 1, LEVEL_TITLES.length - 1)];
  return lvl > LEVEL_TITLES.length ? `${t} · Nv. ${lvl}` : t;
}

export function xpForSession(type: SessionType, score: number, total: number, isFinalExam = false): number {
  const perfect = total > 0 && score === total;
  if (isFinalExam) {
    return score * XP.examPerQuestion + (perfect ? XP.examPerfectBonus : 0);
  }
  switch (type) {
    case "exploration":
      return XP.exploration;
    case "construction":
      return XP.construction;
    case "interaction":
      return XP.interaction;
    case "immersion":
      return score * XP.immersionPerQuestion + (perfect ? XP.immersionPerfectBonus : 0);
    default:
      return score * XP.perQuestion + (perfect ? XP.perfectBonus : 0);
  }
}

/** O carimbo de cada Ilha (1..15) é conquistado no Dia 6 — Immersion (dias 6, 12, 18, ..., 90). */
export function islandStampDay(island: number): number | null {
  if (island < 1 || island > ISLANDS_TOTAL) return null;
  return island * DAYS_PER_ISLAND;
}

/** Alias de compatibilidade. */
export const weekStampDay = islandStampDay;
