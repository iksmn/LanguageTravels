import { activeLang, castMap, islandTag } from "../data/content";
import { getIslandGeo } from "../data/geo";
import { getDriveLesson, listDriveLessonsForLang } from "../data/driveLessons";
import { getLesson } from "../lib/lessonGenerator";
import { downloadLessonPdf } from "../lib/pdfExport";
import {
  DAYS_PER_ISLAND,
  ISLAND_BLUEPRINTS,
  TOTAL_DAYS,
  formatCardId,
  getOdysseyProject,
} from "../data/odyssey";
import {
  SESSION_ICONS,
  SESSION_META,
  getDayInfo,
  getIslandWeekData,
} from "../lib/engine";
import type { UseProgressReturn } from "../hooks/useProgress";
import { Icon, type IconName } from "./Icons";
import { Avatar } from "./Avatar";

function ProgressRing({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-24 w-24 shrink-0 place-items-center">
      <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
        <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(30,42,56,0.12)" strokeWidth="8" />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.2,0.8,0.3,1)" }}
        />
      </svg>
      <div className="absolute text-center leading-none">
        <p className="font-display text-xl font-extrabold">{Math.round(pct)}%</p>
        <p className="mt-0.5 font-mono text-[8.5px] tracking-[0.18em] text-ink-soft uppercase">
          ciclo
        </p>
      </div>
    </div>
  );
}

function DayCell({
  day,
  prog,
  onOpen,
  index,
}: {
  day: number;
  prog: UseProgressReturn;
  onOpen: (d: number) => void;
  index: number;
}) {
  const lang = activeLang();
  const info = getDayInfo(day, lang);
  const meta = SESSION_META[info.type];
  const driveLesson = getDriveLesson(lang, day);
  const done = prog.isDayDone(day);
  const current = prog.currentDay === day;
  const locked = !prog.unlockedDay(day) && !driveLesson;
  const icon = SESSION_ICONS[info.type] as IconName;
  const rec = prog.progress.days[day];

  return (
    <button
      onClick={() => onOpen(day)}
      title={`Dia ${day} (${meta.label}) — ${driveLesson ? `★ Aula Oficial do Drive: ${driveLesson.title}` : meta.subtitle}${
        info.cardRange ? ` · ${info.cardRange.label}` : " · Avaliação da Ilha"
      }${done && rec?.score !== undefined ? ` (${rec.score}/${rec.total})` : ""}${
        locked ? " · bloqueado" : ""
      }`}
      className={`fade-up group relative flex aspect-[5/4] flex-col items-center justify-center gap-0.5 rounded-lg border-2 transition-all duration-200 sm:aspect-[6/4] ${
        done
          ? "border-leaf/45 bg-leaf/10 text-leaf hover:-translate-y-0.5 hover:shadow-print-sm"
          : current
            ? "border-bus bg-bus/8 text-bus shadow-print-sm hover:-translate-y-0.5"
            : driveLesson
              ? "border-mustard bg-mustard/15 text-ink shadow-print-sm hover:-translate-y-0.5"
              : locked
                ? "border-ink/10 bg-ink/4 text-ink/25"
                : "border-ink/20 bg-card text-ink-soft hover:-translate-y-0.5 hover:shadow-print-sm"
      }`}
      style={{ animationDelay: `${index * 20}ms` }}
    >
      <span className="absolute top-1 left-1.5 font-mono text-[9px] font-semibold opacity-70">
        {String(day).padStart(2, "0")}
      </span>
      {done ? (
        <span className="absolute top-0.5 right-1 text-leaf">
          <Icon name="check" size={10} strokeWidth={3} />
        </span>
      ) : driveLesson ? (
        <span
          className="absolute top-0.5 right-1 font-mono text-[10px] font-bold text-mustard"
          title="Aula Oficial do Drive"
        >
          ★
        </span>
      ) : null}
      {current && <span className="blink-dot absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-bus" />}
      <span className="transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
        <Icon name={locked ? "lock" : icon} size={17} strokeWidth={2.1} />
      </span>
      <span className="hidden font-mono text-[8px] font-semibold tracking-[0.06em] uppercase opacity-80 sm:block">
        {locked ? "—" : driveLesson ? "★ Drive" : meta.label.slice(0, 8)}
      </span>
    </button>
  );
}

function IslandRow({
  islandNum,
  prog,
  onOpen,
  rowIndex,
}: {
  islandNum: number;
  prog: UseProgressReturn;
  onOpen: (d: number) => void;
  rowIndex: number;
}) {
  const lang = activeLang();
  const bp = ISLAND_BLUEPRINTS[islandNum - 1];
  const wk = getIslandWeekData(islandNum);
  const geo = getIslandGeo(lang, islandNum);
  const days = Array.from({ length: DAYS_PER_ISLAND }, (_, i) => bp.startDay + i);
  const stamped = prog.islandStamps.includes(islandNum);
  const doneCount = days.filter((d) => prog.isDayDone(d)).length;
  const cardRangeLabel = `${formatCardId(lang, bp.cardStart)}–${formatCardId(lang, bp.cardEnd)}`;

  return (
    <div
      className="fade-up grid grid-cols-1 gap-2 sm:grid-cols-[240px_1fr] sm:gap-3"
      style={{ animationDelay: `${40 + rowIndex * 35}ms` }}
    >
      <div
        className={`flex flex-col justify-center gap-1 rounded-lg border-2 px-3 py-2.5 ${
          stamped ? "border-leaf/45 bg-leaf/8" : "border-ink/15 bg-card"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <p
            className={`font-mono text-[10px] font-bold tracking-[0.16em] uppercase ${
              stamped ? "text-leaf" : "text-ink/50"
            }`}
          >
            {islandTag(islandNum)}
          </p>
          <span className="font-mono text-[9px] font-semibold text-ink/45">{cardRangeLabel}</span>
        </div>
        <p className="font-display text-[13.5px] leading-tight font-extrabold text-ink">
          {bp.themePt}
        </p>
        <p className="truncate text-[11px] text-ink-soft italic">
          {bp.titles[lang] ?? bp.themePt}
        </p>
        <p className="flex items-center gap-1 text-[10.5px] text-ink-soft">
          <Icon name="pin" size={11} strokeWidth={2.2} />
          {geo.city} · {geo.country}
        </p>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex -space-x-1.5">
            {wk.cast.slice(0, 3).map((id) => {
              const c = castMap()[id];
              return c ? (
                <span key={id} className="rounded-full ring-2 ring-card" title={`${c.name} (${c.age})`}>
                  <Avatar char={c} size={18} />
                </span>
              ) : null;
            })}
          </div>
          {stamped ? (
            <span className="flex items-center gap-1 font-mono text-[9px] font-bold tracking-wider text-leaf uppercase">
              <Icon name="check" size={11} strokeWidth={3} /> Carimbada
            </span>
          ) : (
            <span className="font-mono text-[9px] font-semibold tracking-wider text-ink/45 uppercase">
              {doneCount}/6 dias
            </span>
          )}
        </div>
      </div>

      {/* 6 dias da Ilha (Exploration → Immersion) */}
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {days.map((d, i) => (
          <DayCell key={d} day={d} prog={prog} onOpen={onOpen} index={i} />
        ))}
      </div>
    </div>
  );
}

export function PlanView({
  prog,
  onOpenDay,
  onOpenWorkbook,
  onPassport,
  onGenerate,
}: {
  prog: UseProgressReturn;
  onOpenDay: (d: number) => void;
  onOpenWorkbook: (day: number) => void;
  onPassport: () => void;
  onGenerate: () => void;
}) {
  const lang = activeLang();
  const project = getOdysseyProject(lang);
  const finished = prog.currentDay > TOTAL_DAYS;
  const day = Math.min(prog.currentDay, TOTAL_DAYS);
  const info = getDayInfo(day, lang);
  const geo = getIslandGeo(lang, info.island);
  const meta = SESSION_META[info.type];
  const icon = SESSION_ICONS[info.type] as IconName;
  const doneDays = Object.keys(prog.progress.days).length;
  const pct = (doneDays / TOTAL_DAYS) * 100;
  const activeErrorsCount = prog.progress.workbook.errorQueue.filter(
    (e) => !e.practicedInDay,
  ).length;
  const driveLessons = listDriveLessonsForLang(lang);

  const phases = [
    { num: 1, title: "Fase I — Fundações (Ilhas 01–05 · Dias 001–030 · IDs 001–200)" },
    { num: 2, title: "Fase II — Vida Cotidiana (Ilhas 06–10 · Dias 031–060 · IDs 201–400)" },
    { num: 3, title: "Fase III — Descoberta do Mundo (Ilhas 11–15 · Dias 061–090 · IDs 401–600)" },
  ];

  const todayDriveLesson = getDriveLesson(lang, day);

  return (
    <div className="flex flex-col gap-5">
      {/* PRIORIDADE 1: Aulas Oficiais dos Chats específicos de cada idioma (Google Drive) */}
      {driveLessons.length > 0 && (
        <section
          data-testid="drive-priority-section"
          className="fade-up relative overflow-hidden rounded-xl border-2 border-mustard/70 bg-navy p-5 text-ink shadow-print"
        >
          <div className="paper-noise pointer-events-none absolute inset-0 opacity-[0.06]" />
          <div className="relative flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-mustard uppercase">
                ★ Conteúdo Prioritário · Pasta {driveLessons[0]?.driveFolder ?? project.name} no Google Drive ({driveLessons.length}{" "}
                {driveLessons.length === 1 ? "aula oficial" : "aulas oficiais"})
              </p>
              <p className="mt-1 text-[13px] text-ink-soft">
                Aulas geradas nos chats específicos deste idioma e sincronizadas da respectiva pasta no Drive — com PDF oficial para download, diálogo 31+, auditoria lexical, gramática contrastiva e exercícios Ex. 1–5.
              </p>
            </div>
          </div>
          <div className="relative mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {driveLessons.map((dl) => (
              <div
                key={`${dl.lang}:${dl.day}`}
                className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border-2 border-ink/20 bg-card/95 px-3.5 py-2.5 shadow-print-sm"
              >
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-cobalt uppercase">
                    ★ {project.dayWord} {String(dl.day).padStart(3, "0")} · {dl.stageLabel} ({dl.cefr})
                  </p>
                  <p className="truncate font-display text-[14px] font-extrabold text-ink">
                    {dl.title} <span className="font-sans text-[12px] font-normal text-ink-soft">— {dl.titlePt}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => onOpenDay(dl.day)}
                    className="btn-press rounded-md border-2 border-bus/60 bg-bus px-2.5 py-1 font-mono text-[10px] font-bold text-paper uppercase"
                  >
                    Abrir Aula
                  </button>
                  <button
                    onClick={() => onOpenWorkbook(dl.day)}
                    className="btn-press rounded-md border-2 border-mustard bg-mustard px-2.5 py-1 font-mono text-[10px] font-bold text-paper uppercase"
                  >
                    Exercícios ({dl.units.length})
                  </button>
                  <button
                    onClick={() => void downloadLessonPdf(dl)}
                    className="btn-press flex items-center gap-1 rounded-md border-2 border-ink/35 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold text-ink uppercase hover:border-bus hover:text-bus"
                    title="Baixar PDF oficial desta aula"
                  >
                    <Icon name="download" size={11} strokeWidth={2.4} />
                    PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* painel HOJE */}
      <section className="fade-up relative overflow-hidden rounded-xl border-2 border-ink/25 bg-card shadow-print">
        <div className="paper-noise pointer-events-none absolute inset-0 opacity-[0.05]" />
        <div className="absolute top-0 left-0 h-full w-1.5" style={{ background: meta.color }} />
        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <ProgressRing pct={pct} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase"
                style={{
                  color: meta.color,
                  borderColor: `${meta.color}66`,
                  background: `${meta.color}18`,
                }}
              >
                <Icon name={icon} size={12} strokeWidth={2.4} />
                Dia {info.dayInIsland}/6 · {meta.label}
              </span>
              {todayDriveLesson && (
                <span className="rounded-full border border-mustard bg-mustard/20 px-2 py-0.5 font-mono text-[9.5px] font-bold text-mustard uppercase">
                  ★ Oficial do Drive
                </span>
              )}
              <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                {islandTag(info.island)} · {geo.city} ({geo.country})
                {info.cardRange ? ` · ${info.cardRange.label}` : " · Avaliação Temática"}
              </span>
            </div>

            {finished ? (
              <>
                <h2 className="mt-2 font-display text-[26px] leading-tight font-extrabold tracking-tight sm:text-3xl">
                  90 sessões. 15 ilhas. <span className="text-bus">{project.diplomaTitle}</span>
                </h2>
                <p className="mt-1 max-w-xl text-[14px] text-ink-soft">
                  Você completou o 1.º ciclo de {project.projectTitle} ({project.cefrGoal}). Seu
                  certificado e carimbos estão no passaporte.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-2 font-display text-[24px] leading-tight font-extrabold tracking-tight sm:text-3xl">
                  {project.dayWord} <span style={{ color: meta.color }}>{String(day).padStart(3, "0")}</span>
                  <span className="text-ink/35"> / 090</span>
                  <span className="text-ink">
                    {" "}
                    — {todayDriveLesson ? `${todayDriveLesson.title} (${todayDriveLesson.titlePt})` : info.blueprint.themePt}
                  </span>
                </h2>
                <p className="mt-1 max-w-2xl text-[13.5px] text-ink-soft">
                  <strong className="text-ink">{meta.subtitle}.</strong> Gramática-alvo:{" "}
                  {info.blueprint.grammarPt}. Local da cena: {todayDriveLesson ? todayDriveLesson.locationLabel : `${geo.street}, ${geo.neighborhood}`}.
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
            {finished ? (
              <button
                onClick={onPassport}
                className="btn-press flex items-center justify-center gap-2 rounded-lg border-2 border-mustard bg-mustard px-5 py-3 font-mono text-[12px] font-bold tracking-wide text-paper uppercase shadow-print"
              >
                <Icon name="cap" size={16} strokeWidth={2.2} />
                Ver diploma
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onOpenDay(day)}
                  className="btn-press flex items-center justify-center gap-2 rounded-lg border-2 border-ink/30 px-4 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-paper uppercase shadow-print"
                  style={{ background: meta.color }}
                >
                  <Icon name="play" size={14} strokeWidth={2.2} />
                  Abrir aula {String(day).padStart(3, "0")}
                </button>
                <button
                  onClick={() => void downloadLessonPdf(todayDriveLesson ?? getLesson(lang, day))}
                  className="btn-press flex items-center justify-center gap-1.5 rounded-lg border-2 border-bus/60 bg-paper px-3.5 py-2.5 font-mono text-[11px] font-bold tracking-wide text-bus uppercase shadow-print-sm hover:bg-bus hover:text-paper"
                  title={todayDriveLesson?.pdfPath ? "Baixar PDF oficial da pasta do Drive" : "Exportar aula em PDF (A4) com Gramática Contrastiva"}
                >
                  <Icon name="download" size={13} strokeWidth={2.3} />
                  {todayDriveLesson?.pdfPath ? "PDF Oficial" : "Baixar PDF (A4)"}
                </button>
                <button
                  onClick={() => onOpenWorkbook(day)}
                  className="btn-press flex items-center justify-center gap-1.5 rounded-lg border-2 border-ink/30 bg-paper px-3.5 py-2.5 font-mono text-[11px] font-bold tracking-wide text-ink uppercase shadow-print-sm"
                >
                  <Icon name="pen" size={13} strokeWidth={2.2} />
                  Caderno{activeErrorsCount > 0 ? ` (${activeErrorsCount} erros)` : ""}
                </button>
                <button
                  onClick={onGenerate}
                  className="btn-press flex items-center justify-center gap-1.5 rounded-lg border-2 border-mustard/70 bg-mustard/20 px-3.5 py-2.5 font-mono text-[11px] font-bold tracking-wide text-mustard uppercase shadow-print-sm"
                >
                  <Icon name="play" size={13} strokeWidth={2.2} />
                  Gerar lição do dia
                </button>
              </div>
            )}
            <p className="text-center font-mono text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase sm:text-right">
              Rotina sugerida: {project.dailyRoutineMin} min · {project.frequencyDict}
            </p>
          </div>
        </div>
      </section>

      {/* Grade das 15 Ilhas organizadas nas 3 Fases */}
      {phases.map((phase) => (
        <section key={phase.num} className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">
              {phase.title}
            </h2>
            <p className="font-mono text-[10px] tracking-[0.14em] text-ink-soft uppercase">
              6 etapas: Exploration · Construction · Interaction · Expansion · Connexion · Immersion
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            {ISLAND_BLUEPRINTS.filter((b) => b.phase === phase.num).map((bp, idx) => (
              <IslandRow
                key={bp.num}
                islandNum={bp.num}
                prog={prog}
                onOpen={onOpenDay}
                rowIndex={idx}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
