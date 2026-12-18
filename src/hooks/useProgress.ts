import { useCallback, useEffect, useState } from "react";
import { ISLANDS_TOTAL, TOTAL_DAYS, islandStampDay, levelFromXp } from "../lib/engine";
import type { LangCode } from "../data/curriculum";

export interface DayRecord {
  score?: number;
  total?: number;
  xp: number;
  date: string; // yyyy-mm-dd
}

export interface ClosedUnitRecord {
  unitId: string;
  title: string;
  day: number;
  island: number;
  score: number;
  maxScore: number;
  date: string;
  answers: Record<string, string>;
  results: Record<
    string,
    {
      status: "exact" | "variant" | "wrong" | "open_ok";
      expected: string;
      explanation: string;
      interferenceWarning?: string;
    }
  >;
}

export interface ErrorQueueItem {
  id: string; // unique key: `${unitId}:${itemId}`
  lesson: string; // e.g., "Day 001"
  day: number;
  island: number;
  itemId: string;
  prompt: string;
  studentAnswer: string;
  expected: string;
  rule: string;
  practicedInDay?: number;
}

export interface WrittenProductionRecord {
  itemId: string;
  day: number;
  island: number;
  prompt: string;
  text: string;
  wordCount: number;
  date: string;
}

export interface WorkbookState {
  closedUnits: Record<string, ClosedUnitRecord>;
  errorQueue: ErrorQueueItem[];
  essays: Record<string, WrittenProductionRecord>;
}

export interface LangProgress {
  xp: number;
  streak: number;
  lastActive: string | null;
  days: Record<number, DayRecord>;
  verbs: Record<string, number>;
  copies: Record<number, boolean>;
  cards: Record<string, { b: number; t: number }>;
  workbook: WorkbookState;
  /** Checklist interativo "Missão do Dia" por aula (`day:idx` -> marcado). */
  missionChecks: Record<string, boolean>;
  /** Respostas rascunhadas na prática de Conversação Diária (`day:idx` -> texto). */
  conversationNotes: Record<string, string>;
}

export interface Store {
  active: string | null;
  langs: Record<string, LangProgress>;
}

export const STORE_KEY = "odyssey:store:v4";
const LEGACY_STORE_KEY = "rumo:store:v2";

function freshWorkbook(): WorkbookState {
  return { closedUnits: {}, errorQueue: [], essays: {} };
}

function freshLang(): LangProgress {
  return {
    xp: 0,
    streak: 0,
    lastActive: null,
    days: {},
    verbs: {},
    copies: {},
    cards: {},
    workbook: freshWorkbook(),
    missionChecks: {},
    conversationNotes: {},
  };
}

function normalizeLang(raw?: Partial<LangProgress>): LangProgress {
  const base = freshLang();
  if (!raw || typeof raw !== "object") return base;
  const wb = raw.workbook && typeof raw.workbook === "object" ? raw.workbook : freshWorkbook();
  return {
    ...base,
    ...raw,
    days: raw.days && typeof raw.days === "object" ? raw.days : {},
    verbs: raw.verbs && typeof raw.verbs === "object" ? raw.verbs : {},
    copies: raw.copies && typeof raw.copies === "object" ? raw.copies : {},
    cards: raw.cards && typeof raw.cards === "object" ? raw.cards : {},
    missionChecks:
      raw.missionChecks && typeof raw.missionChecks === "object" ? raw.missionChecks : {},
    conversationNotes:
      raw.conversationNotes && typeof raw.conversationNotes === "object"
        ? raw.conversationNotes
        : {},
    workbook: {
      closedUnits: wb.closedUnits && typeof wb.closedUnits === "object" ? wb.closedUnits : {},
      errorQueue: Array.isArray(wb.errorQueue) ? wb.errorQueue : [],
      essays: wb.essays && typeof wb.essays === "object" ? wb.essays : {},
    },
  };
}

function parseStoreRaw(raw: string | null): Store | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Store>;
    if (!parsed || typeof parsed !== "object") return null;
    const langs: Record<string, LangProgress> = {};
    if (parsed.langs && typeof parsed.langs === "object") {
      for (const [code, val] of Object.entries(parsed.langs)) {
        langs[code] = normalizeLang(val as Partial<LangProgress>);
      }
    }
    return {
      active: typeof parsed.active === "string" ? parsed.active : null,
      langs,
    };
  } catch {
    return null;
  }
}

function load(): Store {
  try {
    const v3 = parseStoreRaw(localStorage.getItem(STORE_KEY));
    if (v3) return v3;
    // Reset geral único: versões anteriores (v3 / rumo v2) são descartadas para começar do zero.
    localStorage.removeItem(LEGACY_STORE_KEY);
    localStorage.removeItem("odyssey:store:v3");
  } catch {
    /* fallback em memória */
  }
  return { active: null, langs: {} };
}

function save(s: Store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* armazenamento indisponível */
  }
}

const todayStr = () => new Date().toISOString().slice(0, 10);
const yesterdayStr = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

export interface UseProgressReturn {
  store: Store;
  lang: LangCode | null;
  progress: LangProgress;
  currentDay: number;
  currentIsland: number;
  isDayDone: (d: number) => boolean;
  unlockedDay: (d: number) => boolean;
  weekStamps: number[]; // ilhas (1..15) com carimbo conquistado
  islandStamps: number[];
  certificateEarned: boolean;
  completeDay: (day: number, rec: DayRecord) => number;
  chooseLanguage: (code: string) => void;
  backToGate: () => void;
  resetActive: () => void;
  saveVerbScore: (inf: string, score: number) => void;
  exportStore: () => string;
  restoreStore: (json: string) => boolean;
  isCopyDone: (day: number) => boolean;
  completeCopy: (day: number, xp: number) => number;
  clearDay: (day: number) => boolean;
  resetAll: () => void;
  gradeCard: (cardLang: string, cardId: string, box: number) => void;
  closeWorkbookUnit: (
    record: ClosedUnitRecord,
    newErrors: ErrorQueueItem[],
    essay?: WrittenProductionRecord,
    practicedErrorIds?: string[],
  ) => void;
  toggleMissionCheck: (day: number, idx: number) => void;
  saveConversationNote: (day: number, idx: number, text: string) => void;
  level: number;
}

export function useProgress(): UseProgressReturn {
  const [store, setStore] = useState<Store>(load);

  useEffect(() => {
    save(store);
  }, [store]);

  // Sincronização obrigatória entre abas/cadernos via evento 'storage' (Spec Seção 2 & 4)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORE_KEY || !e.newValue) return;
      const incoming = parseStoreRaw(e.newValue);
      if (incoming) setStore(incoming);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const lang = (store.active as LangCode | null) ?? null;
  const progress: LangProgress = lang ? normalizeLang(store.langs[lang]) : freshLang();

  const currentDay = (() => {
    for (let d = 1; d <= TOTAL_DAYS; d++) if (!progress.days[d]) return d;
    return TOTAL_DAYS + 1;
  })();

  const currentIsland = Math.min(ISLANDS_TOTAL, Math.ceil(Math.min(currentDay, TOTAL_DAYS) / 6));

  const isDayDone = useCallback((d: number) => Boolean(progress.days[d]), [progress]);
  const unlockedDay = useCallback(
    (d: number) => d <= currentDay || Boolean(progress.days[d]),
    [currentDay, progress],
  );

  const islandStamps: number[] = [];
  for (let i = 1; i <= ISLANDS_TOTAL; i++) {
    const sd = islandStampDay(i);
    if (sd && progress.days[sd]) islandStamps.push(i);
  }
  const certificateEarned = Boolean(progress.days[TOTAL_DAYS]);

  const completeDay = useCallback(
    (day: number, rec: DayRecord): number => {
      if (!lang) return 0;
      let gained = 0;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        if (p.days[day]) return prev;
        gained = rec.xp;
        const today = todayStr();
        const streak =
          p.lastActive === today
            ? Math.max(p.streak, 1)
            : p.lastActive === yesterdayStr()
              ? p.streak + 1
              : 1;
        const next: LangProgress = {
          ...p,
          xp: p.xp + rec.xp,
          streak,
          lastActive: today,
          days: { ...p.days, [day]: rec },
        };
        return { ...prev, langs: { ...prev.langs, [lang]: next } };
      });
      return gained;
    },
    [lang],
  );

  const chooseLanguage = useCallback((code: string) => {
    setStore((prev) => ({
      ...prev,
      active: code,
      langs: { ...prev.langs, [code]: normalizeLang(prev.langs[code]) },
    }));
  }, []);

  const backToGate = useCallback(() => {
    setStore((prev) => ({ ...prev, active: null }));
  }, []);

  const saveVerbScore = useCallback(
    (inf: string, score: number) => {
      if (!lang) return;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        const best = Math.max(p.verbs[inf] ?? 0, score);
        if (best === (p.verbs[inf] ?? 0)) return prev;
        return {
          ...prev,
          langs: { ...prev.langs, [lang]: { ...p, verbs: { ...p.verbs, [inf]: best } } },
        };
      });
    },
    [lang],
  );

  const resetActive = useCallback(() => {
    setStore((prev) => {
      if (!prev.active) return prev;
      return { ...prev, langs: { ...prev.langs, [prev.active]: freshLang() } };
    });
  }, []);

  const isCopyDone = useCallback(
    (day: number): boolean => Boolean((progress.copies ?? {})[day]),
    [progress],
  );

  const clearDay = useCallback(
    (day: number): boolean => {
      if (!lang) return false;
      let changed = false;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        if (!p.days[day] && !(p.copies ?? {})[day]) return prev;
        changed = true;
        const days = { ...p.days };
        delete days[day];
        const copies = { ...p.copies };
        delete copies[day];
        return {
          ...prev,
          langs: { ...prev.langs, [lang]: { ...p, days, copies } },
        };
      });
      return changed;
    },
    [lang],
  );

  const gradeCard = useCallback((cardLang: string, cardId: string, box: number) => {
    setStore((prev) => {
      const p = normalizeLang(prev.langs[cardLang]);
      const next: LangProgress = {
        ...p,
        cards: { ...p.cards, [cardId]: { b: box, t: Date.now() } },
      };
      return { ...prev, langs: { ...prev.langs, [cardLang]: next } };
    });
  }, []);

  const resetAll = useCallback(() => {
    setStore((prev) => {
      const langs: Record<string, LangProgress> = {};
      for (const code of Object.keys(prev.langs)) langs[code] = freshLang();
      return { ...prev, langs };
    });
  }, []);

  const completeCopy = useCallback(
    (day: number, xp: number): number => {
      if (!lang) return 0;
      let gained = 0;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        if ((p.copies ?? {})[day]) return prev;
        gained = xp;
        const next: LangProgress = {
          ...p,
          xp: p.xp + xp,
          copies: { ...p.copies, [day]: true },
        };
        return { ...prev, langs: { ...prev.langs, [lang]: next } };
      });
      return gained;
    },
    [lang],
  );

  /**
   * Fecha uma unidade do Caderno Interativo de forma IMUTÁVEL:
   * - Registra pontuação oficial da aula de origem (nunca sobrescreve nota já fechada)
   * - Enfileira erros para a próxima aula (fila_erros_para_proxima_aula)
   * - Salva produções escritas (producoes_escritas)
   * - Opcionalmente marca erros de aulas anteriores como praticados no Bloco R (sem apagar nota histórica!)
   */
  const closeWorkbookUnit = useCallback(
    (
      record: ClosedUnitRecord,
      newErrors: ErrorQueueItem[],
      essay?: WrittenProductionRecord,
      practicedErrorIds?: string[],
    ) => {
      if (!lang) return;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        if (p.workbook.closedUnits[record.unitId]) return prev; // Imutável após conferência

        const existingQueue = p.workbook.errorQueue.map((item) =>
          practicedErrorIds && practicedErrorIds.includes(item.id)
            ? { ...item, practicedInDay: record.day }
            : item,
        );
        const existingIds = new Set(existingQueue.map((e) => e.id));
        const mergedQueue = [
          ...existingQueue,
          ...newErrors.filter((e) => !existingIds.has(e.id)),
        ];

        const nextEssays = essay
          ? { ...p.workbook.essays, [essay.itemId]: essay }
          : p.workbook.essays;

        const gainedXp = record.score * 8 + (record.score === record.maxScore ? 10 : 0);
        const today = todayStr();
        const streak =
          p.lastActive === today
            ? Math.max(p.streak, 1)
            : p.lastActive === yesterdayStr()
              ? p.streak + 1
              : 1;

        const next: LangProgress = {
          ...p,
          xp: p.xp + gainedXp,
          streak,
          lastActive: today,
          workbook: {
            closedUnits: { ...p.workbook.closedUnits, [record.unitId]: record },
            errorQueue: mergedQueue,
            essays: nextEssays,
          },
        };
        return { ...prev, langs: { ...prev.langs, [lang]: next } };
      });
    },
    [lang],
  );

  const toggleMissionCheck = useCallback(
    (day: number, idx: number) => {
      if (!lang) return;
      const key = `${day}:${idx}`;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        const nextChecks = { ...p.missionChecks, [key]: !p.missionChecks[key] };
        return {
          ...prev,
          langs: { ...prev.langs, [lang]: { ...p, missionChecks: nextChecks } },
        };
      });
    },
    [lang],
  );

  const saveConversationNote = useCallback(
    (day: number, idx: number, text: string) => {
      if (!lang) return;
      const key = `${day}:${idx}`;
      setStore((prev) => {
        const p = normalizeLang(prev.langs[lang]);
        const nextNotes = { ...p.conversationNotes, [key]: text };
        return {
          ...prev,
          langs: { ...prev.langs, [lang]: { ...p, conversationNotes: nextNotes } },
        };
      });
    },
    [lang],
  );

  const exportStore = useCallback((): string => JSON.stringify(store, null, 2), [store]);

  const restoreStore = useCallback((json: string): boolean => {
    const parsed = parseStoreRaw(json);
    if (!parsed) return false;
    setStore(parsed);
    return true;
  }, []);

  return {
    store,
    lang,
    progress,
    currentDay,
    currentIsland,
    isDayDone,
    unlockedDay,
    weekStamps: islandStamps,
    islandStamps,
    certificateEarned,
    completeDay,
    chooseLanguage,
    backToGate,
    resetActive,
    saveVerbScore,
    isCopyDone,
    completeCopy,
    clearDay,
    resetAll,
    gradeCard,
    closeWorkbookUnit,
    toggleMissionCheck,
    saveConversationNote,
    exportStore,
    restoreStore,
    level: levelFromXp(progress.xp),
  };
}
