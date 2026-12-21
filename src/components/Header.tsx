import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { Flag } from "./Flag";
import { TOTAL_DAYS, levelTitle } from "../lib/engine";
import { uiStrings } from "../data/content";
import { getOdysseyProject } from "../data/odyssey";
import type { LangCode } from "../data/curriculum";

export type AppView =
  | "plan"
  | "generator"
  | "listening"
  | "workbook"
  | "map"
  | "verbs"
  | "cards"
  | "cast"
  | "offline"
  | "passport";

function useAnimatedNumber(target: number, duration = 700): number {
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    const to = target;
    if (from === to) return;
    prev.current = to;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return display;
}

type TabIcon =
  | "calendar"
  | "sparkle"
  | "volume"
  | "pen"
  | "compass"
  | "passport"
  | "users"
  | "book"
  | "harddrive"
  | "cards";

function getTabs(): { id: AppView; label: string; icon: TabIcon }[] {
  return [
    { id: "plan", label: "15 Ilhas", icon: "calendar" },
    { id: "generator", label: "Gerar Aula", icon: "sparkle" },
    { id: "listening", label: "Listening", icon: "volume" },
    { id: "workbook", label: "Caderno", icon: "pen" },
    { id: "map", label: "Atlas 4×", icon: "compass" },
    { id: "cards", label: "Cartões", icon: "cards" },
    { id: "verbs", label: "Verbos", icon: "book" },
    { id: "cast", label: `${uiStrings().companions} 31+`, icon: "users" },
    { id: "offline", label: "Offline", icon: "harddrive" },
    { id: "passport", label: "Passaporte", icon: "passport" },
  ];
}

export function Header({
  view,
  onView,
  xp,
  streak,
  day,
  lang,
  errorCount = 0,
  onLanguages,
}: {
  view: AppView;
  onView: (v: AppView) => void;
  xp: number;
  streak: number;
  day: number;
  lang: LangCode;
  errorCount?: number;
  onLanguages: () => void;
}) {
  const axp = useAnimatedNumber(xp);
  const project = getOdysseyProject(lang);
  const dayLabel = Math.min(day, TOTAL_DAYS);
  const pct = Math.min(100, Math.round(((day - 1) / TOTAL_DAYS) * 100));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink/12 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-2.5 sm:px-6">
        {/* Linha 1: Marca + Seletor de idioma + Estatísticas (nunca compete espaço com o menu) */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            {/* marca */}
            <div className="flex shrink-0 items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg border-2 border-ink bg-bus text-card shadow-print-sm">
                <Icon name="compass" size={19} strokeWidth={2} />
              </span>
              <div className="leading-none">
                <p className="font-display text-lg font-extrabold tracking-tight">Odisséia de idiomas</p>
                <p className="mt-0.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-ink-soft uppercase">
                  15 ilhas · 90 dias · {project.cefrGoal}
                </p>
              </div>
            </div>

            {/* idioma ativo */}
            <button
              onClick={onLanguages}
              className="btn-press relative z-10 flex shrink-0 items-center gap-2 rounded-lg border-2 border-ink/20 bg-card px-2.5 py-1.5 shadow-print-sm hover:border-ink/50"
              title="Trocar de idioma"
            >
              <Flag code={project.flag} size={20} />
              <span className="font-mono text-[11px] font-semibold tracking-wide uppercase">
                {project.name}
              </span>
              <span className="hidden font-mono text-[9px] text-ink/45 sm:inline">trocar</span>
            </button>
          </div>

          {/* estatísticas */}
          <div className="flex shrink-0 items-center gap-2">
            <div
              className="flex items-center gap-1.5 rounded-lg border-2 border-ink/15 bg-card px-2.5 py-1.5"
              title="Sequência de dias com sessão concluída"
            >
              <span className={streak > 0 ? "text-flame" : "text-ink/30"}>
                <Icon name="flame" size={15} strokeWidth={2.2} />
              </span>
              <span className="font-mono text-[13px] font-semibold">{streak}</span>
            </div>

            <div
              className="hidden items-center gap-2 rounded-lg border-2 border-ink/15 bg-card px-2.5 py-1.5 sm:flex"
              title="Progresso dos 90 dias"
            >
              <span className="font-mono text-[11px] font-semibold whitespace-nowrap text-ink-soft">
                Dia <span className="text-bus">{dayLabel}</span>/90
              </span>
              <span className="h-1.5 w-14 overflow-hidden rounded-full bg-ink/10">
                <span
                  className="block h-full rounded-full bg-bus transition-[width] duration-700"
                  style={{ width: `${pct}%` }}
                />
              </span>
            </div>

            <div
              className="flex items-center gap-2 rounded-lg border-2 border-ink bg-mustard/15 px-2.5 py-1.5"
              title={`Nível: ${levelTitle(xp)}`}
            >
              <span className="text-mustard">
                <Icon name="star" size={15} strokeWidth={2.2} />
              </span>
              <span className="font-mono text-[13px] font-bold tabular-nums">
                {axp.toLocaleString("pt-BR")} XP
              </span>
            </div>
          </div>
        </div>

        {/* Linha 2: Menu de navegação dedicado (zero sobreposição em qualquer resolução) */}
        <nav
          aria-label="Navegação principal"
          className="relative z-0 flex w-full min-w-0 flex-wrap items-center gap-1 border-t border-ink/10 pt-2 pb-0.5"
        >
          {getTabs().map((t) => (
            <button
              key={t.id}
              onClick={() => onView(t.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[10.5px] font-semibold tracking-wide uppercase transition-all duration-200 ${
                view === t.id
                  ? "border-2 border-bus bg-bus text-paper shadow-print-sm"
                  : t.id === "generator"
                    ? "border-2 border-mustard/70 bg-mustard/15 text-ink hover:border-ink hover:bg-mustard/30"
                    : "border-2 border-transparent text-ink-soft hover:border-ink/20 hover:bg-card"
              }`}
            >
              <Icon name={t.icon} size={14} strokeWidth={2.2} />
              {t.label}
              {t.id === "workbook" && errorCount > 0 && (
                <span className="rounded-full bg-bus px-1.5 py-0.2 font-mono text-[9px] font-bold text-card">
                  {errorCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
