import type { LangCode } from "../data/curriculum";

/**
 * Idiomas prioritários habilitados para a seção de Listening / Ditado (estilo Clozemaster)
 * e dia inicial não-retroativo (a partir das novas aulas de cada curso):
 * - Alemão (de): dias 1–2 já entregues → ativo a partir do Dia 3
 * - Inglês (en): dias 1–4 já entregues → ativo a partir do Dia 5
 * - Italiano (it): dias 1–2 já entregues → ativo a partir do Dia 3
 * - Espanhol (es): dias 1–2 já entregues → ativo a partir do Dia 3
 * - Francês (fr): dias 1–5 já entregues → ativo a partir do Dia 6
 */
export const LISTENING_START_DAY: Partial<Record<LangCode, number>> = {
  de: 3,
  en: 5,
  it: 3,
  es: 3,
  fr: 6,
};

export const LISTENING_PRIORITY_LANGS: readonly LangCode[] = ["de", "en", "it", "es", "fr"];

export function isListeningEnabled(lang: LangCode, day: number): boolean {
  const start = LISTENING_START_DAY[lang];
  return start !== undefined && day >= start;
}

export interface ListeningSentence {
  id: string;
  speaker?: string;
  target: string;
  pt: string;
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
  isComplete: boolean;
  accuracy: number; // 0..100
}

/** Normaliza caixa e pontuação tipográfica para aceitar digitação em teclado padrão. */
export function normalizeDictationChar(ch: string): string {
  const lower = ch.toLowerCase();
  if (lower === "’" || lower === "‘" || lower === "`") return "'";
  if (lower === "“" || lower === "”" || lower === "«" || lower === "»") return '"';
  if (lower === "—" || lower === "–") return "-";
  if (lower === "\u00a0" || lower === "\t") return " ";
  return lower;
}

const TRAILING_PUNCT_RE = /^[.!?…"']+$/;

/**
 * Avalia em tempo real cada caractere digitado contra a frase-alvo (estilo Clozemaster):
 * - letra correta na posição -> "correct" (verde)
 * - letra incorreta ou excedente -> "wrong" (vermelho)
 */
export function evaluateDictation(typed: string, target: string): DictationEvaluation {
  const cleanTarget = target.trim();
  const chars: DictationChar[] = [];
  let correctCount = 0;
  let wrongCount = 0;

  for (let i = 0; i < typed.length; i++) {
    const tCh = typed[i];
    const ok = i < cleanTarget.length && normalizeDictationChar(tCh) === normalizeDictationChar(cleanTarget[i]);
    if (ok) {
      correctCount++;
      chars.push({ char: tCh, status: "correct" });
    } else {
      wrongCount++;
      chars.push({ char: tCh, status: "wrong" });
    }
  }

  const remaining = cleanTarget.slice(typed.length);
  const reachedEnd =
    typed.length === cleanTarget.length ||
    (typed.length > 0 && typed.length < cleanTarget.length && TRAILING_PUNCT_RE.test(remaining));
  const isComplete = wrongCount === 0 && reachedEnd;
  const accuracy = typed.length === 0 ? 100 : Math.round((correctCount / typed.length) * 100);

  return {
    chars,
    correctCount,
    wrongCount,
    targetLength: cleanTarget.length,
    isComplete,
    accuracy,
  };
}

/** Revela a próxima letra correta a partir do primeiro erro ou da posição atual do cursor. */
export function applyNextLetterHint(typed: string, target: string): string {
  const cleanTarget = target.trim();
  let matchLen = 0;
  while (
    matchLen < typed.length &&
    matchLen < cleanTarget.length &&
    normalizeDictationChar(typed[matchLen]) === normalizeDictationChar(cleanTarget[matchLen])
  ) {
    matchLen++;
  }
  if (matchLen >= cleanTarget.length) return cleanTarget;
  // Avança 1 caractere (e se for espaço, já inclui a primeira letra da próxima palavra)
  let nextEnd = matchLen + 1;
  if (cleanTarget[matchLen] === " " && nextEnd < cleanTarget.length) {
    nextEnd++;
  }
  return cleanTarget.slice(0, nextEnd);
}

/** Teclas rápidas de acentuação/caracteres especiais por idioma prioritário. */
export const QUICK_CHARS_BY_LANG: Partial<Record<LangCode, string[]>> = {
  de: ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"],
  es: ["á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"],
  it: ["à", "è", "é", "ì", "ò", "ù"],
  en: ["'"],
  fr: ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ", "'"],
};

/**
 * Monta a lista de frases do texto da aula para o exercício de listening,
 * priorizando o diálogo da aula e complementando com frases/pares sem duplicatas.
 */
export function buildListeningSentences(
  dialogue: { speaker?: string; target: string; pt: string }[],
  extraPairs?: { id?: string; target: string; pt: string }[],
): ListeningSentence[] {
  const seen = new Set<string>();
  const out: ListeningSentence[] = [];

  const pushUnique = (id: string, target: string, pt: string, speaker?: string) => {
    const trimmed = target.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id, speaker, target: trimmed, pt: pt.trim() });
  };

  dialogue.forEach((line, idx) => {
    pushUnique(`dlg-${idx + 1}`, line.target, line.pt, line.speaker);
  });

  if (out.length < 4 && extraPairs) {
    extraPairs.slice(0, 6).forEach((p, idx) => {
      pushUnique(p.id ?? `pair-${idx + 1}`, p.target, p.pt);
    });
  }

  return out;
}
