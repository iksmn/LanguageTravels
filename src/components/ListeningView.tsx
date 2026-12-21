import { useMemo, useState } from "react";
import type { UseProgressReturn } from "../hooks/useProgress";
import { getOdysseyProject } from "../data/odyssey";
import { listDriveLessonsForLang } from "../data/driveLessons";
import { getLesson } from "../lib/lessonGenerator";
import { TOTAL_DAYS, getDayPairs } from "../lib/engine";
import {
  LISTENING_START_DAY,
  buildListeningSentences,
  isListeningEnabled,
} from "../lib/listening";
import { ListeningDictationPanel } from "./ListeningDictationPanel";
import { Icon } from "./Icons";

/**
 * Aba dedicada de Listening & Ditado ao Vivo (estilo Clozemaster).
 * Respeita o corte não-retroativo por idioma (DE ≥ 3, EN ≥ 5, ES ≥ 3, IT ≥ 3, FR ≥ 6)
 * e seleciona automaticamente a aula oficial mais recente elegível do Drive.
 */
export function ListeningView({
  prog,
  onOpenDay,
  onLanguages,
}: {
  prog: UseProgressReturn;
  onOpenDay: (day: number) => void;
  onLanguages: () => void;
}) {
  const lang = prog.lang!;
  const project = getOdysseyProject(lang);
  const startDay = LISTENING_START_DAY[lang];

  const eligibleOfficial = useMemo(
    () =>
      listDriveLessonsForLang(lang).filter((l) => isListeningEnabled(lang, l.day)),
    [lang],
  );

  const defaultDay = useMemo(() => {
    if (!startDay) return 1;
    if (eligibleOfficial.length > 0) {
      return eligibleOfficial[eligibleOfficial.length - 1].day;
    }
    return Math.max(startDay, Math.min(prog.currentDay, TOTAL_DAYS));
  }, [startDay, eligibleOfficial, prog.currentDay]);

  const [selectedDay, setSelectedDay] = useState<number>(defaultDay);

  if (!startDay) {
    return (
      <div className="mx-auto max-w-3xl">
        <section className="rounded-xl border-2 border-teal/40 bg-navy p-6 text-ink shadow-print-sm">
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
            Listening · Ditado ao Vivo (estilo Clozemaster)
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold">
            Disponível inicialmente para DE, EN, IT, ES e FR
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
            A prática de listening e ditado ao vivo (com letras verdes ao acertar e vermelhas ao errar)
            está ativa a partir das novas aulas de <strong>Alemão, Inglês, Italiano, Espanhol e Francês</strong>.
          </p>
          <button
            type="button"
            onClick={onLanguages}
            className="btn-press mt-4 inline-flex items-center gap-1.5 rounded-lg border-2 border-teal bg-teal px-4 py-2 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
          >
            <Icon name="globe" size={14} strokeWidth={2.2} />
            Trocar idioma
          </button>
        </section>
      </div>
    );
  }

  const effectiveDay = Math.min(TOTAL_DAYS, Math.max(startDay, selectedDay));
  const lesson = useMemo(() => getLesson(lang, effectiveDay), [lang, effectiveDay]);
  const sentences = useMemo(
    () => buildListeningSentences(lesson.dialogue, getDayPairs(lesson.day)),
    [lesson],
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4" data-testid="listening-view">
      {/* Cabeçalho + seletor de aula */}
      <section className="rounded-xl border-2 border-teal/50 bg-navy p-5 text-ink shadow-print-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
              Listening · Ditado ao Vivo · {project.name} ({project.cefrGoal})
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
              Ouça o áudio e escreva a frase
            </h1>
            <p className="mt-1 text-[13.5px] text-ink-soft">
              Estilo Clozemaster: letras corretas ficam <span className="font-semibold text-leaf">verdes</span> e
              erros ficam <span className="font-semibold text-flame">vermelhos</span> em tempo real. Ativo a partir
              do <strong>{project.dayWord} {String(startDay).padStart(3, "0")}</strong> (não-retroativo).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDay(lesson.day)}
            className="btn-press shrink-0 rounded-lg border-2 border-bus/60 bg-card px-3 py-1.5 font-mono text-[10.5px] font-bold text-bus uppercase hover:bg-bus hover:text-paper"
          >
            Abrir aula {String(lesson.day).padStart(3, "0")}
          </button>
        </div>

        {/* Atalhos das aulas oficiais do Drive elegíveis + seletor de dia */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/15 pt-3">
          {eligibleOfficial.length > 0 && (
            <>
              <span className="font-mono text-[10px] font-bold tracking-wider text-mustard uppercase">
                ★ Oficiais do Drive:
              </span>
              {eligibleOfficial.map((l) => {
                const active = l.day === effectiveDay;
                return (
                  <button
                    key={l.day}
                    type="button"
                    onClick={() => setSelectedDay(l.day)}
                    className={`btn-press rounded-lg border-2 px-3 py-1 font-mono text-[11px] font-bold transition ${
                      active
                        ? "border-mustard bg-mustard text-paper shadow-print-sm"
                        : "border-mustard/50 bg-card text-mustard hover:border-mustard"
                    }`}
                  >
                    {project.dayWord} {String(l.day).padStart(3, "0")} · {l.title}
                  </button>
                );
              })}
            </>
          )}

          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="listening-day-select" className="font-mono text-[10.5px] font-bold text-ink-soft uppercase">
              {project.dayWord} (≥ {startDay}):
            </label>
            <input
              id="listening-day-select"
              type="number"
              min={startDay}
              max={TOTAL_DAYS}
              value={effectiveDay}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) setSelectedDay(Math.min(TOTAL_DAYS, Math.max(startDay, val)));
              }}
              className="w-20 rounded-lg border-2 border-ink/25 bg-paper px-2.5 py-1 font-mono text-[13px] text-ink"
            />
          </div>
        </div>

        <p className="mt-2 font-mono text-[10.5px] text-ink-soft">
          Aula selecionada:{" "}
          <strong className="text-ink">
            {project.dayWord} {String(lesson.day).padStart(3, "0")} — {lesson.title} ({lesson.titlePt})
          </strong>{" "}
          · {lesson.source === "official" ? "★ Oficial do Drive" : "Gerada pelo app"} · {sentences.length} frases
        </p>
      </section>

      {/* Painel principal de ditado */}
      <ListeningDictationPanel
        key={`tab-listen-${lang}-${lesson.day}`}
        lang={lang}
        day={lesson.day}
        sentences={sentences}
      />
    </div>
  );
}
