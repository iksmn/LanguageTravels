import { useMemo, useState } from "react";
import type { LangCode } from "../data/curriculum";
import type { UseProgressReturn } from "../hooks/useProgress";
import { ODYSSEY_PROJECTS, getOdysseyProject } from "../data/odyssey";
import { getLesson } from "../lib/lessonGenerator";
import { TOTAL_DAYS, mulberry32, shuffle } from "../lib/engine";
import {
  ALL_LISTENING_LANGS,
  getLessonListeningSentences,
  getStudiedDaysForLang,
  stripDictationDiacritics,
  type ListeningSentence,
} from "../lib/listening";
import type { UnitKind } from "./WorkbookView";
import { ListeningDictationPanel } from "./ListeningDictationPanel";
import { Flag } from "./Flag";
import { Icon } from "./Icons";

/**
 * Aba dedicada de Listening & Ditado ao Vivo (estilo Clozemaster) — válida para todos os 10 idiomas.
 * Exibe exclusivamente as aulas/frases JÁ ESTUDADAS pelo usuário neste idioma
 * (o listening inédito de cada aula fica no Caderno de Atividades).
 */
export function ListeningView({
  prog,
  onOpenDay,
  onOpenWorkbook,
}: {
  prog: UseProgressReturn;
  onOpenDay: (day: number) => void;
  onOpenWorkbook: (day: number, unitKind?: UnitKind) => void;
}) {
  const lang = prog.lang!;
  const project = getOdysseyProject(lang);
  const currentDay = Math.min(prog.currentDay, TOTAL_DAYS);

  const studiedDays = useMemo(
    () => getStudiedDaysForLang(lang, prog.store),
    [lang, prog.store],
  );

  const otherStudiedLangs = useMemo(
    () =>
      ALL_LISTENING_LANGS.filter((c) => c !== lang)
        .map((code) => ({
          code,
          count: getStudiedDaysForLang(code, prog.store).length,
          meta: ODYSSEY_PROJECTS[code],
        }))
        .filter((x) => x.count > 0),
    [lang, prog.store],
  );

  const [mode, setMode] = useState<"all" | number>(() =>
    studiedDays.length > 1 ? "all" : (studiedDays[studiedDays.length - 1] ?? 1),
  );
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  const studiedLessons = useMemo(
    () =>
      studiedDays.map((d) => ({
        day: d,
        lesson: getLesson(lang, d),
        sentences: getLessonListeningSentences(lang, d),
      })),
    [lang, studiedDays],
  );

  const allStudiedSentences = useMemo(() => {
    const seen = new Set<string>();
    const combined: ListeningSentence[] = [];
    for (const entry of studiedLessons) {
      for (const s of entry.sentences) {
        const k = stripDictationDiacritics(s.target).toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        combined.push({ ...s, day: entry.day });
      }
    }
    if (shuffleSeed > 0 && combined.length > 1) {
      return shuffle(combined, mulberry32(shuffleSeed));
    }
    return combined;
  }, [studiedLessons, shuffleSeed]);

  if (studiedDays.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4" data-testid="listening-view">
        <section
          data-testid="listening-empty-studied"
          className="rounded-xl border-2 border-teal/45 bg-navy p-6 text-ink shadow-print-sm"
        >
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
            Listening · Aulas Já Estudadas · {project.name} ({project.cefrGoal})
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
            Nenhuma aula estudada ainda em {project.name}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
            O listening inédito e exclusivo de cada aula fica dentro do{" "}
            <strong className="text-ink">Caderno de Atividades</strong>. Assim que você concluir uma
            aula ou fechar ao menos uma atividade dela no Caderno, todas as frases estudadas entram
            aqui automaticamente para revisão e treino contínuo estilo Clozemaster.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenWorkbook(currentDay, "listening")}
              data-testid="listening-go-workbook-btn"
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border-2 border-teal bg-teal px-4 py-2 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
            >
              <Icon name="pen" size={14} strokeWidth={2.2} />
              Ir para o Listening da Aula {String(currentDay).padStart(3, "0")} no Caderno
            </button>
            <button
              type="button"
              onClick={() => onOpenDay(currentDay)}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border-2 border-bus/60 bg-card px-4 py-2 font-mono text-[11px] font-bold text-bus uppercase hover:bg-bus hover:text-paper"
            >
              Abrir Material da Aula {String(currentDay).padStart(3, "0")}
            </button>
          </div>

          {otherStudiedLangs.length > 0 && (
            <div className="mt-5 border-t border-ink/15 pt-4">
              <p className="font-mono text-[10px] font-bold tracking-wider text-ink-soft uppercase">
                Outros idiomas com aulas já estudadas:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {otherStudiedLangs.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => prog.chooseLanguage(item.code)}
                    className="btn-press inline-flex items-center gap-2 rounded-lg border border-ink/25 bg-card px-3 py-1.5 font-mono text-[11px] font-bold text-ink hover:border-teal"
                  >
                    <Flag code={item.meta.flag} size={16} />
                    {item.meta.name} ({item.count})
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  const activeMode: "all" | number =
    mode === "all"
      ? "all"
      : studiedDays.includes(mode)
        ? mode
        : studiedDays[studiedDays.length - 1];

  const selectedEntry =
    activeMode === "all" ? null : studiedLessons.find((e) => e.day === activeMode) ?? studiedLessons[0];

  const activeSentences =
    activeMode === "all" ? allStudiedSentences : (selectedEntry?.sentences ?? []);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4" data-testid="listening-view">
      {/* Cabeçalho + seletor exclusivo de aulas já estudadas */}
      <section className="rounded-xl border-2 border-teal/50 bg-navy p-5 text-ink shadow-print-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
              Listening · Revisão de Aulas Estudadas · {project.name} ({project.cefrGoal})
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
              Pratique as frases que você já estudou
            </h1>
            <p className="mt-1 text-[13.5px] text-ink-soft">
              {studiedDays.length}{" "}
              {studiedDays.length === 1 ? "aula estudada" : "aulas estudadas"} ·{" "}
              <strong className="text-ink">{allStudiedSentences.length} frases liberadas</strong>.
              Para fazer o listening inédito da próxima aula ({project.dayWord}{" "}
              {String(currentDay).padStart(3, "0")}), abra o{" "}
              <button
                type="button"
                onClick={() => onOpenWorkbook(currentDay, "listening")}
                className="font-semibold text-mustard underline"
              >
                Caderno de Atividades
              </button>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeMode === "all" && allStudiedSentences.length > 1 && (
              <button
                type="button"
                onClick={() => setShuffleSeed((s) => (s + 1) * 7919 + (Date.now() & 0xfff))}
                className="btn-press rounded-lg border-2 border-teal/60 bg-card px-3 py-1.5 font-mono text-[10.5px] font-bold text-teal uppercase hover:bg-teal hover:text-paper"
              >
                Embaralhar frases
              </button>
            )}
            {selectedEntry && (
              <button
                type="button"
                onClick={() => onOpenDay(selectedEntry.day)}
                className="btn-press shrink-0 rounded-lg border-2 border-bus/60 bg-card px-3 py-1.5 font-mono text-[10.5px] font-bold text-bus uppercase hover:bg-bus hover:text-paper"
              >
                Ver aula {String(selectedEntry.day).padStart(3, "0")}
              </button>
            )}
          </div>
        </div>

        {/* Opções exclusivamente das aulas já estudadas */}
        <div
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/15 pt-3"
          data-testid="listening-studied-options"
        >
          <span className="font-mono text-[10px] font-bold tracking-wider text-leaf uppercase">
            ✓ Estudadas:
          </span>
          <button
            type="button"
            onClick={() => setMode("all")}
            data-testid="listening-opt-all"
            className={`btn-press rounded-lg border-2 px-3 py-1 font-mono text-[11px] font-bold transition ${
              activeMode === "all"
                ? "border-teal bg-teal text-paper shadow-print-sm"
                : "border-teal/50 bg-card text-teal hover:border-teal"
            }`}
          >
            Todas as estudadas ({allStudiedSentences.length})
          </button>

          {studiedLessons.map(({ day, lesson, sentences }) => {
            const active = activeMode === day;
            return (
              <button
                key={day}
                type="button"
                data-testid={`listening-opt-day-${day}`}
                onClick={() => setMode(day)}
                className={`btn-press rounded-lg border-2 px-3 py-1 font-mono text-[11px] font-bold transition ${
                  active
                    ? "border-leaf bg-leaf text-paper shadow-print-sm"
                    : "border-leaf/45 bg-card text-ink hover:border-leaf"
                }`}
              >
                ✓ {lesson.source === "official" ? "★ " : ""}
                {project.dayWord} {String(day).padStart(3, "0")} · {lesson.title} ({sentences.length})
              </button>
            );
          })}
        </div>
      </section>

      {/* Painel principal de ditado estilo Clozemaster */}
      <ListeningDictationPanel
        key={`tab-listen-${lang}-${String(activeMode)}-${shuffleSeed}`}
        lang={lang}
        day={selectedEntry?.day}
        headerLabel={
          activeMode === "all"
            ? `Listening · Mix das Aulas Estudadas (${studiedDays.length} ${
                studiedDays.length === 1 ? "aula" : "aulas"
              })`
            : `Listening · ${project.dayWord} ${String(selectedEntry?.day ?? 1).padStart(3, "0")} — ${
                selectedEntry?.lesson.title ?? ""
              }`
        }
        sentences={activeSentences}
      />
    </div>
  );
}
