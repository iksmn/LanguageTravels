import type { LangCode } from "../data/curriculum";
import { dicteeLines } from "../data/content";
import { getDriveLesson } from "../data/driveLessons";
import { getOdysseyProject } from "../data/odyssey";
import { TOTAL_DAYS, getDayInfo, getDayPairs } from "./engine";
import type { Store } from "../hooks/useProgress";

/** Todos os 10 idiomas habilitados para Listening & Ditado (no Caderno e na aba Listening). */
export const ALL_LISTENING_LANGS: readonly LangCode[] = [
  "fr",
  "de",
  "en",
  "es",
  "it",
  "zh",
  "ru",
  "ja",
  "fa",
  "ar",
  "el",
];

export function isListeningEnabled(_lang: LangCode, day: number): boolean {
  return day >= 1 && day <= TOTAL_DAYS;
}

export interface ListeningSentence {
  id: string;
  day?: number;
  speaker?: string;
  target: string;
  pt: string;
  reading?: string;
}

export type CharStatus = "correct" | "wrong";

export interface DictationChar {
  char: string;
  status: CharStatus;
}

export interface DictationEvaluation {
  chars: DictationChar[];
  correctCount: number;
  wrongCount: number;
  targetLength: number;
  cleanTarget: string;
  remainingMask: string;
  isComplete: boolean;
  accuracy: number; // 0..100
}

/**
 * Remove marcas diacríticas vocálicas opcionais de uso didático (acento tônico em russo \u0301,
 * harakat/tatweel em árabe \u064B-\u065F, \u0670, \u0640) para que 1 caractere-base = 1 tecla.
 */
export function stripDictationDiacritics(s: string): string {
  return s.replace(/[\u0301\u064B-\u065F\u0670\u0640]/g, "");
}

/** Normaliza caixa e pontuação tipográfica (latina, cirílica, CJK e árabe/persa) para teclado padrão. */
export function normalizeDictationChar(ch: string): string {
  const lower = ch.toLowerCase();
  if (lower === "’" || lower === "‘" || lower === "`" || lower === "´") return "'";
  if (
    lower === "“" ||
    lower === "”" ||
    lower === "«" ||
    lower === "»" ||
    lower === "„" ||
    lower === "「" ||
    lower === "」"
  ) {
    return '"';
  }
  if (lower === "—" || lower === "–") return "-";
  if (lower === "。") return ".";
  if (lower === "，" || lower === "、" || lower === "،") return ",";
  if (lower === "？" || lower === "؟") return "?";
  if (lower === "！") return "!";
  if (lower === "：") return ":";
  if (lower === "；" || lower === "؛") return ";";
  if (lower === "ё") return "е";
  if (lower === "ς") return "σ";
  if (lower === "\u00a0" || lower === "\t" || lower === "\u200c" || lower === "\u3000") return " ";
  return lower;
}

const TRAILING_PUNCT_RE = /^[.!?…;"''。！？؟»」)”]+$/;
const MASK_PRESERVE_RE = /[^\s.,!?;:'"’\-—()¿¡。！？、，،؟«»„“”「」]/g;

/**
 * Avalia em tempo real cada caractere digitado contra a frase-alvo (estilo Clozemaster):
 * - letra correta na posição -> "correct" (verde)
 * - letra incorreta ou excedente -> "wrong" (vermelho)
 */
export function evaluateDictation(typed: string, target: string): DictationEvaluation {
  const cleanTarget = stripDictationDiacritics(target.trim());
  const cleanTyped = stripDictationDiacritics(typed);
  const chars: DictationChar[] = [];
  let correctCount = 0;
  let wrongCount = 0;

  for (let i = 0; i < cleanTyped.length; i++) {
    const tCh = cleanTyped[i];
    const ok =
      i < cleanTarget.length &&
      normalizeDictationChar(tCh) === normalizeDictationChar(cleanTarget[i]);
    if (ok) {
      correctCount++;
      chars.push({ char: tCh, status: "correct" });
    } else {
      wrongCount++;
      chars.push({ char: tCh, status: "wrong" });
    }
  }

  const remaining = cleanTarget.slice(cleanTyped.length);
  const remainingMask = remaining.replace(MASK_PRESERVE_RE, "•");
  const reachedEnd =
    cleanTyped.length === cleanTarget.length ||
    (cleanTyped.length > 0 &&
      cleanTyped.length < cleanTarget.length &&
      TRAILING_PUNCT_RE.test(remaining));
  const isComplete = cleanTarget.length > 0 && wrongCount === 0 && reachedEnd;
  const accuracy =
    cleanTyped.length === 0 ? 100 : Math.round((correctCount / cleanTyped.length) * 100);

  return {
    chars,
    correctCount,
    wrongCount,
    targetLength: cleanTarget.length,
    cleanTarget,
    remainingMask,
    isComplete,
    accuracy,
  };
}

/** Revela a próxima letra correta a partir do primeiro erro ou da posição atual do cursor. */
export function applyNextLetterHint(typed: string, target: string): string {
  const cleanTarget = stripDictationDiacritics(target.trim());
  const cleanTyped = stripDictationDiacritics(typed);
  let matchLen = 0;
  while (
    matchLen < cleanTyped.length &&
    matchLen < cleanTarget.length &&
    normalizeDictationChar(cleanTyped[matchLen]) === normalizeDictationChar(cleanTarget[matchLen])
  ) {
    matchLen++;
  }
  if (matchLen >= cleanTarget.length) return cleanTarget;
  let nextEnd = matchLen + 1;
  if (cleanTarget[matchLen] === " " && nextEnd < cleanTarget.length) {
    nextEnd++;
  }
  return cleanTarget.slice(0, nextEnd);
}

/** Teclas rápidas de acentuação/caracteres especiais para todos os 10 idiomas. */
export const QUICK_CHARS_BY_LANG: Partial<Record<LangCode, string[]>> = {
  de: ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"],
  es: ["á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"],
  it: ["à", "è", "é", "ì", "ò", "ù", "'"],
  en: ["'"],
  fr: ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ", "'"],
};

export function getQuickCharsForLang(lang: LangCode): string[] {
  const custom = QUICK_CHARS_BY_LANG[lang];
  if (custom && custom.length > 0) return custom;
  return getOdysseyProject(lang).specialChars ?? [];
}

/**
 * Monta lista de frases sem duplicatas a partir de diálogo e pares complementares.
 */
export function buildListeningSentences(
  dialogue: { speaker?: string; target: string; pt: string; reading?: string }[],
  extraPairs?: { id?: string; target: string; pt: string; reading?: string }[],
  day?: number,
): ListeningSentence[] {
  const seen = new Set<string>();
  const out: ListeningSentence[] = [];

  const pushUnique = (
    id: string,
    target: string,
    pt: string,
    speaker?: string,
    reading?: string,
  ) => {
    const trimmed = target.trim();
    if (!trimmed) return;
    const key = stripDictationDiacritics(trimmed).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id, day, speaker, target: trimmed, pt: pt.trim(), reading });
  };

  dialogue.forEach((line, idx) => {
    pushUnique(`d${day ?? 0}-dlg-${idx + 1}`, line.target, line.pt, line.speaker, line.reading);
  });

  if (extraPairs) {
    extraPairs.forEach((p, idx) => {
      pushUnique(
        p.id ? `d${day ?? 0}-${p.id}` : `d${day ?? 0}-pair-${idx + 1}`,
        p.target,
        p.pt,
        undefined,
        p.reading,
      );
    });
  }

  return out;
}

/**
 * Retorna as frases de Listening EXCLUSIVAS de uma aula específica `(lang, day)` (válido para todos os 10 idiomas):
 * - Aulas oficiais do Drive: falas exclusivas do diálogo da aula + pares oficiais daquele dia.
 * - Dias 1..5 gerados: os pares exclusivos daquele dia (`getDayPairs(day, lang)`).
 * - Dia 6 (Immersion): síntese do diálogo e ditado da Ilha.
 */
export function getLessonListeningSentences(
  lang: LangCode,
  day: number,
  maxItems?: number,
): ListeningSentence[] {
  const drive = getDriveLesson(lang, day);
  const pairs = getDayPairs(day, lang);

  let list: ListeningSentence[];
  if (drive) {
    list = buildListeningSentences(drive.dialogue, pairs, day);
  } else if (pairs.length > 0) {
    list = buildListeningSentences([], pairs, day);
  } else {
    const info = getDayInfo(day, lang);
    const wk = info.weekData;
    const dlg = wk.dialogue.map((d) => ({
      speaker: d.who === "you" ? "Você" : (d.speaker ?? wk.localName),
      target: d.fr,
      pt: d.pt,
      reading: d.py || undefined,
    }));
    const dts = dicteeLines(wk.id, 6, lang).map((dt, idx) => ({
      id: `dt-${idx + 1}`,
      target: dt.fr,
      pt: dt.pt,
      reading: dt.py || undefined,
    }));
    list = buildListeningSentences(dlg, dts, day);
  }

  return typeof maxItems === "number" ? list.slice(0, maxItems) : list;
}

/**
 * Retorna as linhas de transcrição (Copybook) exclusivas de `(lang, day)` para todos os 10 idiomas.
 */
export function getCopybookLinesForDay(
  lang: LangCode,
  day: number,
): { id: string; target: string; pt: string; reading?: string }[] {
  const drive = getDriveLesson(lang, day);
  const pairs = getDayPairs(day, lang);
  const info = getDayInfo(day, lang);
  const wk = info.weekData;

  const seen = new Set<string>();
  const out: { id: string; target: string; pt: string; reading?: string }[] = [];
  const push = (target: string, pt: string, reading?: string) => {
    const t = target.trim();
    if (!t) return;
    const k = stripDictationDiacritics(t).toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ id: `D${day}-CP${out.length + 1}`, target: t, pt: pt.trim(), reading });
  };

  if (drive) {
    for (const d of drive.dialogue.slice(0, 4)) push(d.target, d.pt, d.reading);
    for (const p of pairs) {
      if (out.length >= 4) break;
      push(p.target, p.pt, p.reading);
    }
    return out;
  }

  for (const dt of dicteeLines(wk.id, info.dayInIsland, lang)) {
    push(dt.fr, dt.pt, dt.py || undefined);
  }
  for (const p of pairs) {
    if (out.length >= 3) break;
    push(p.target, p.pt, p.reading);
  }
  for (const d of wk.dialogue) {
    if (out.length >= 3) break;
    push(d.fr, d.pt, d.py || undefined);
  }
  return out;
}

/**
 * Verifica quais aulas (`1..90`) já foram ESTUDADAS pelo usuário em `lang`:
 * - aula marcada como concluída (`days[d]`), OU
 * - ao menos uma atividade da aula `d` conferida/fechada no Caderno (`workbook.closedUnits`), OU
 * - transcrição registrada (`copies[d]`).
 */
export function getStudiedDaysForLang(lang: LangCode, store: Store): number[] {
  const p = store.langs[lang];
  if (!p) return [];
  const studied = new Set<number>();

  for (const k of Object.keys(p.days ?? {})) {
    const d = Number(k);
    if (d >= 1 && d <= TOTAL_DAYS && p.days[d]) studied.add(d);
  }
  for (const k of Object.keys(p.copies ?? {})) {
    const d = Number(k);
    if (d >= 1 && d <= TOTAL_DAYS && p.copies[d]) studied.add(d);
  }
  for (const u of Object.values(p.workbook?.closedUnits ?? {})) {
    if (u && u.day >= 1 && u.day <= TOTAL_DAYS) studied.add(u.day);
  }

  return [...studied].sort((a, b) => a - b);
}
