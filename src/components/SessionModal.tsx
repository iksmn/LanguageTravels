import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Week } from "../data/curriculum";
import {
  SESSION_ICONS,
  SESSION_META,
  XP,
  getDayInfo,
  getDayPairs,
  sessionQuestions,
  xpForSession,
  type DayCardPair,
  type GenQ,
} from "../lib/engine";
import { speak, stopSpeaking } from "../lib/speech";
import {
  activeLang,
  castMap,
  islandTag,
  localizeNames,
  resolveSpeaker,
  speechLang,
  uiStrings,
} from "../data/content";
import { getOdysseyProject } from "../data/odyssey";
import { getIslandGeo } from "../data/geo";
import { Icon, type IconName } from "./Icons";
import { useToast } from "./Toasts";
import { Avatar } from "./Avatar";
import { CopyBook } from "./CopyBook";
import { RealAtlasMap } from "./RealAtlasMap";
import type { UseProgressReturn } from "../hooks/useProgress";

const CONFETTI = ["#d7263d", "#e8930c", "#0e8f8b", "#2b6cb0", "#4a9c2f", "#8d4fa0", "#e4572e"];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        dur: 1.1 + Math.random() * 0.9,
        color: CONFETTI[i % CONFETTI.length],
        w: 5 + Math.random() * 5,
        h: 8 + Math.random() * 7,
        round: Math.random() > 0.6,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}

function Stamp({ islandNum, city, color, icon }: { islandNum: number; city: string; color: string; icon: IconName }) {
  return (
    <div
      className="stamp-in -rotate-6 grid h-40 w-40 place-items-center rounded-full border-4 border-double"
      style={{ borderColor: color, color }}
    >
      <div className="text-center leading-tight">
        <Icon name={icon} size={26} strokeWidth={2} className="mx-auto" />
        <p className="mt-1 font-display text-[15px] font-extrabold tracking-wide uppercase">{city}</p>
        <p className="font-mono text-[9.5px] font-semibold tracking-[0.22em]">
          {islandTag(islandNum).toUpperCase()}
        </p>
        <p className="mt-0.5 font-mono text-[8.5px] tracking-[0.14em]">
          {getOdysseyProject(activeLang()).cefrGoal} · ODISSEIA
        </p>
      </div>
    </div>
  );
}

function Certificate({ xp, examXp }: { xp: number; examXp: number }) {
  const project = getOdysseyProject(activeLang());
  return (
    <div className="relative rounded-xl border-4 border-double border-mustard bg-card p-6 text-center">
      <Confetti />
      <p className="font-mono text-[10px] font-bold tracking-[0.26em] text-mustard uppercase">
        {project.methodTitle}
      </p>
      <div className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-mustard text-mustard">
        <Icon name="cap" size={26} strokeWidth={1.8} />
      </div>
      <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
        {project.diplomaTitle}
      </h3>
      <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-ink-soft uppercase">
        {project.cefrGoal} · 15 Ilhas · 90 Sessões
      </p>
      <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-soft">
        Certificado de conclusão do 1.º ciclo de <strong className="text-ink">{project.projectTitle}</strong>{" "}
        com <strong className="text-ink">{xp.toLocaleString("pt-BR")} XP</strong> acumulados.
      </p>
      <div className="mx-auto mt-4 grid max-w-xs grid-cols-3 gap-2 font-mono text-[10px] text-ink-soft">
        <div className="rounded-md border border-ink/15 px-1 py-1.5">
          <p className="text-[13px] font-bold text-ink">90</p>
          sessões
        </div>
        <div className="rounded-md border border-ink/15 px-1 py-1.5">
          <p className="text-[13px] font-bold text-ink">15</p>
          ilhas
        </div>
        <div className="rounded-md border border-ink/15 px-1 py-1.5">
          <p className="text-[13px] font-bold text-ink">+{examXp}</p>
          XP final
        </div>
      </div>
      <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-ink/40 uppercase">
        {new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })} · RUMO Odisseia
      </p>
    </div>
  );
}

/* ------------------ 8 Pares Bilíngues Oficiais do Dia ----------------- */

function OfficialPairsDeck({ pairs, color }: { pairs: DayCardPair[]; color: string }) {
  const project = getOdysseyProject(activeLang());
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [reverseMode, setReverseMode] = useState(false);
  const [showReading, setShowReading] = useState(!project.hideReadingOnFrontByDefault);

  const toggle = (i: number) =>
    setFlipped((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  if (!pairs.length) return null;

  return (
    <div className="mb-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-ink-soft">
          <strong className="text-ink">{pairs.length} pares bilíngues oficiais</strong>{" "}
          ({pairs[0].id}–{pairs[pairs.length - 1].id}) · toque para virar
        </p>
        <div className="flex gap-1.5">
          <button
            onClick={() => {
              setReverseMode((r) => !r);
              setFlipped(new Set());
            }}
            className="btn-press rounded-md border-2 border-ink/20 bg-card px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase"
          >
            {reverseMode ? `PT-BR → ${project.idPrefix}` : `${project.idPrefix} → PT-BR`}
          </button>
          <button
            onClick={() => setShowReading((v) => !v)}
            className="btn-press rounded-md border-2 border-ink/20 bg-card px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase"
          >
            {project.readingLabel}: {showReading ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {pairs.map((p, i) => {
          const isFlipped = flipped.has(i);
          return (
            <button
              key={p.id}
              onClick={() => toggle(i)}
              className="perspective-900 group h-[118px] text-left outline-none"
              aria-label={`Cartão ${p.id}: ${p.target}`}
            >
              <div
                className={`preserve-3d relative h-full w-full rounded-xl border-2 border-ink/20 bg-card transition-transform duration-500 group-hover:border-ink/45 ${
                  isFlipped ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] font-bold tracking-wider text-navy uppercase">
                        {p.id} · {p.cefr}
                      </span>
                      <p className="mt-0.5 font-display text-[15px] leading-snug font-bold tracking-tight">
                        {reverseMode ? p.pt : p.target}
                      </p>
                    </div>
                    {!reverseMode && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          speak(p.target, speechLang());
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.stopPropagation();
                            speak(p.target, speechLang());
                          }
                        }}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 border-ink/15 text-ink-soft hover:border-ink hover:text-bus"
                        title="Ouvir pronúncia"
                      >
                        <Icon name="volume" size={14} strokeWidth={2} />
                      </span>
                    )}
                  </div>
                  {!reverseMode && showReading && p.reading && (
                    <p className="truncate font-mono text-[10.5px] text-ink-soft">{p.reading}</p>
                  )}
                </div>

                <div
                  className="backface-hidden absolute inset-0 flex flex-col justify-center rounded-xl border-2 border-ink/15 p-3 [transform:rotateY(180deg)]"
                  style={{ background: `${color}14` }}
                >
                  <p className="font-mono text-[9px] font-bold tracking-[0.16em] uppercase" style={{ color }}>
                    {reverseMode ? project.name : "PT-BR"} · {p.id}
                  </p>
                  <p className="mt-0.5 font-display text-[14.5px] leading-snug font-bold">
                    {reverseMode ? p.target : p.pt}
                  </p>
                  {p.reading && (
                    <p className="mt-0.5 truncate font-mono text-[10px] text-cobalt">{p.reading}</p>
                  )}
                  {p.note && (
                    <p className="mt-1 line-clamp-2 text-[10.5px] leading-tight text-ink-soft">
                      {p.note}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------ diálogo ------------------------------ */

function DialogueScript({ week }: { week: Week }) {
  const [showTrans, setShowTrans] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => () => timeouts.current.forEach((t) => window.clearTimeout(t)), []);

  const playAll = () => {
    if (playing) {
      stopSpeaking();
      timeouts.current.forEach((t) => window.clearTimeout(t));
      timeouts.current = [];
      setPlaying(false);
      setActive(null);
      return;
    }
    setPlaying(true);
    setShowTrans(true);
    let acc = 250;
    week.dialogue.forEach((line, i) => {
      timeouts.current.push(
        window.setTimeout(() => {
          speak(line.fr, speechLang());
          setActive(i);
        }, acc),
      );
      acc += 2400;
    });
    timeouts.current.push(
      window.setTimeout(() => {
        setPlaying(false);
        setActive(null);
      }, acc + 400),
    );
  };

  const localChar = resolveSpeaker(week.localName);
  const localLabel = localChar ? `${localChar.name.split(" ")[0]} (${localChar.age})` : week.localName;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-ink-soft">
          Diálogo com <strong className="text-ink">{localLabel}</strong> · leitura em voz alta (10 min)
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTrans((s) => !s)}
            className="btn-press rounded-md border-2 border-ink/20 bg-card px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-wide uppercase shadow-print-sm"
          >
            {showTrans ? "Ocultar tradução" : "Ver tradução"}
          </button>
          <button
            onClick={playAll}
            className={`btn-press flex items-center gap-1.5 rounded-md border-2 border-ink px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-wide uppercase shadow-print-sm ${
              playing ? "bg-bus text-card" : "bg-card"
            }`}
          >
            <Icon name={playing ? "stop" : "play"} size={12} strokeWidth={2.4} />
            {playing ? "Parar" : "Ouvir diálogo"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {week.dialogue.map((line, i) => {
          const you = line.who === "you";
          const ch = you ? null : resolveSpeaker(line.speaker ?? week.localName);
          const speakerLabel = you
            ? "Você"
            : ch
              ? `${ch.name.split(" ")[0]} (${ch.age})`
              : line.speaker ?? week.localName;
          return (
            <div key={i} className={`flex items-end gap-2 ${you ? "justify-end" : "justify-start"}`}>
              {!you && ch && (
                <span className="shrink-0 rounded-full ring-2 ring-paper">
                  <Avatar char={ch} size={30} />
                </span>
              )}
              <div
                className={`max-w-[88%] rounded-xl border-2 px-3.5 py-2.5 transition-all duration-300 ${
                  you ? "border-ink/25 bg-card" : "border-ink/15 bg-paper"
                } ${active === i ? "-translate-y-0.5 shadow-print-sm" : ""}`}
                style={active === i ? { borderColor: ch?.color ?? week.color } : undefined}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] uppercase"
                    style={{
                      background: `${you ? "#4c5f74" : ch?.color ?? week.color}1f`,
                      color: you ? "#4c5f74" : ch?.color ?? week.color,
                    }}
                  >
                    {speakerLabel}
                  </span>
                  <button
                    onClick={() => speak(line.fr, speechLang())}
                    className="text-ink-soft transition-colors hover:text-bus"
                    title="Ouvir frase"
                  >
                    <Icon name="volume" size={14} strokeWidth={2} />
                  </button>
                </div>
                <p className="font-display text-[15.5px] leading-snug font-semibold">{line.fr}</p>
                {line.py && <p className="mt-0.5 font-mono text-[11px] text-cobalt">{line.py}</p>}
                {(showTrans || active === i) && (
                  <p className="mt-1 text-[12.5px] text-ink-soft italic">{line.pt}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------- quiz genérico --------------------- */

function QuizShell({
  total,
  progress,
  title,
  color,
  children,
}: {
  total: number;
  progress: number;
  title: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <p className="shrink-0 font-mono text-[11px] font-bold tracking-[0.16em] uppercase" style={{ color }}>
          {title}
        </p>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${(progress / Math.max(total, 1)) * 100}%`, background: color }}
          />
        </div>
        <p className="shrink-0 font-mono text-[11px] font-semibold text-ink-soft">
          {Math.min(progress, total)}/{total}
        </p>
      </div>
      {children}
    </div>
  );
}

function Options({
  options,
  picked,
  correct,
  onPick,
}: {
  options: string[];
  picked: number | null;
  correct: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((opt, i) => {
        const isPicked = picked === i;
        const showState = picked !== null;
        const isCorrect = i === correct;
        let cls = "border-ink/20 bg-card hover:-translate-y-0.5 hover:border-ink hover:shadow-print-sm";
        if (showState && isCorrect) cls = "border-2 border-leaf bg-leaf/12 text-leaf";
        else if (showState && isPicked) cls = "border-2 border-bus bg-bus/10 text-bus shake";
        else if (showState) cls = "border-ink/15 bg-card opacity-55";
        return (
          <button
            key={`${opt}-${i}`}
            disabled={picked !== null}
            onClick={() => onPick(i)}
            className={`btn-press flex items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-3 text-left font-display text-[15px] font-semibold transition-all duration-150 ${cls}`}
          >
            <span>{opt}</span>
            {showState && isCorrect && <Icon name="check" size={16} strokeWidth={2.8} />}
            {showState && isPicked && !isCorrect && <Icon name="x" size={16} strokeWidth={2.8} />}
          </button>
        );
      })}
    </div>
  );
}

function GenQuiz({
  questions,
  kindLabel,
  color,
  listen,
  onDone,
}: {
  questions: GenQ[];
  kindLabel: string;
  color: string;
  listen: boolean;
  onDone: (score: number) => void;
}) {
  const project = getOdysseyProject(activeLang());
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const q = questions[qi];

  useEffect(() => {
    if (listen && q?.audio) {
      const t = window.setTimeout(() => speak(q.audio!, speechLang()), 350);
      return () => window.clearTimeout(t);
    }
  }, [qi, listen, q?.audio]);

  if (!q) return null;

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => [...a, i]);
  };
  const next = () => {
    if (qi + 1 < questions.length) {
      setQi(qi + 1);
      setPicked(null);
    } else {
      onDone(answers.filter((a, idx) => a === questions[idx].a).length);
    }
  };

  return (
    <QuizShell total={questions.length} progress={qi + (picked !== null ? 1 : 0)} title={kindLabel} color={color}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-[19px] leading-snug font-bold">{q.prompt}</h3>
        {listen && q.audio && (
          <button
            onClick={() => speak(q.audio!, speechLang())}
            className="btn-press flex items-center gap-2 rounded-lg border-2 border-ink px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide uppercase shadow-print-sm"
            style={{ background: `${color}18`, color }}
          >
            <Icon name="volume" size={14} strokeWidth={2.2} />
            Tocar novamente ({speechLang()})
          </button>
        )}
      </div>
      <Options options={q.options} picked={picked} correct={q.a} onPick={pick} />
      {picked !== null && (
        <div
          className={`fade-up flex items-center justify-between gap-3 rounded-lg border-2 px-3.5 py-2.5 ${
            picked === q.a ? "border-leaf/50 bg-leaf/10" : "border-bus/50 bg-bus/8"
          }`}
        >
          <p className={`text-[13px] leading-snug ${picked === q.a ? "text-leaf" : "text-ink-soft"}`}>
            {picked === q.a ? project.praiseExact : q.why ?? `A resposta correta era «${q.options[q.a]}».`}
          </p>
          <button
            onClick={next}
            className="btn-press flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-ink bg-ink px-3.5 py-2 font-mono text-[11px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
          >
            {qi + 1 < questions.length ? "Próxima" : "Concluir"}
            <Icon name="arrowRight" size={13} strokeWidth={2.6} />
          </button>
        </div>
      )}
    </QuizShell>
  );
}

/* ----------------------------- modal --------------------------------- */

interface Result {
  xp: number;
  score?: number;
  total?: number;
  reviewBonus: boolean;
}

export function SessionModal({
  day,
  dayDone,
  totalXp,
  prog,
  onClose,
  onFinish,
  onOpenWorkbook,
  onExamFail,
  onCertificate,
}: {
  day: number;
  dayDone: boolean;
  totalXp: number;
  prog: UseProgressReturn;
  onClose: () => void;
  onFinish: (day: number, xp: number, score?: number, total?: number) => number;
  onOpenWorkbook: (day: number) => void;
  onExamFail: () => void;
  onCertificate: () => void;
}) {
  const lang = activeLang();
  const project = getOdysseyProject(lang);
  const info = getDayInfo(day, lang);
  const geo = getIslandGeo(lang, info.island);
  const meta = SESSION_META[info.type];
  const icon = SESSION_ICONS[info.type] as IconName;
  const week = info.weekData;
  const pairs = useMemo(() => getDayPairs(day, lang), [day, lang]);

  const [phase, setPhase] = useState<"session" | "result">("session");
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [showMapDay, setShowMapDay] = useState(info.type === "interaction");
  const bodyRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const seed = day * 97 + attempt * 13 + 5;
  const genQs = useMemo(
    () => (["expansion", "connexion", "immersion"].includes(info.type) ? sessionQuestions(info, seed) : []),
    [info, seed],
  );

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => stopSpeaking(), []);

  const handleDone = (score: number, total: number) => {
    if (info.isFinalExam && score < XP.examPassScore) {
      onExamFail();
      setAttempt((a) => a + 1);
      return;
    }
    const xp = xpForSession(info.type, score, total, info.isFinalExam);
    const gained = onFinish(day, xp, total > 0 ? score : undefined, total > 0 ? total : undefined);
    const reviewBonus = gained === 0 && total > 0;
    setResult({
      xp: reviewBonus ? Math.max(5, Math.round(xp / 4)) : gained,
      score: total > 0 ? score : undefined,
      total: total > 0 ? total : undefined,
      reviewBonus,
    });
    setPhase("result");
  };

  const finishPlain = () => {
    const xp = xpForSession(info.type, 0, 0);
    const gained = onFinish(day, xp);
    setResult({ xp: Math.max(gained, 0), reviewBonus: gained === 0 });
    setPhase("result");
  };

  const handleRedo = () => {
    prog.clearDay(day);
    setResult(null);
    setPhase("session");
    setAttempt((a) => a + 1);
    bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    toast(`Dia ${day} reaberto para refazer do zero.`, "info");
  };

  const isStampDay = info.type === "immersion";
  const bodyColor = meta.color;
  const hasInteractiveQuiz = ["expansion", "connexion", "immersion"].includes(info.type);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" onClick={onClose} />
      <div className="fade-up relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-print">
        {phase === "result" && isStampDay && <Confetti />}

        {/* cabeçalho */}
        <header className="flex items-center gap-3 border-b-2 border-ink/12 bg-card px-4 py-3 sm:px-5">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border-2 border-ink text-card shadow-print-sm"
            style={{ background: bodyColor }}
          >
            <Icon name={icon} size={19} strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-ink-soft uppercase">
              {project.dayWord} {String(day).padStart(3, "0")}/090 · {islandTag(info.island)} ·{" "}
              {meta.label}
              {info.cardRange ? ` · ${info.cardRange.label}` : ""}
            </p>
            <h2 className="truncate font-display text-[17px] font-extrabold tracking-tight">
              {info.blueprint.themePt} — {geo.city} ({geo.country})
            </h2>
          </div>

          <button
            onClick={() => onOpenWorkbook(day)}
            className="btn-press hidden items-center gap-1 rounded-md border-2 border-ink bg-mustard/25 px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wide text-ink uppercase sm:flex"
            title="Abrir Caderno Interativo desta aula"
          >
            <Icon name="pen" size={12} strokeWidth={2.2} />
            Caderno
          </button>

          {dayDone && phase === "session" && (
            <button
              onClick={handleRedo}
              className="btn-press flex shrink-0 items-center gap-1 rounded-md border-2 border-bus/60 bg-card px-2 py-1.5 font-mono text-[10px] font-bold text-bus uppercase"
            >
              <Icon name="reset" size={12} strokeWidth={2.4} />
              Refazer
            </button>
          )}
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-ink/15 text-ink-soft hover:border-bus hover:text-bus"
            title="Fechar (Esc)"
          >
            <Icon name="x" size={15} strokeWidth={2.4} />
          </button>
        </header>

        {/* corpo */}
        <div ref={bodyRef} className="slim-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {phase === "session" ? (
            <div key={`redo-${attempt}`} className="flex flex-col gap-4">
              {/* Ficha narrativa + elenco 31+ + botão Map Day 4 escalas */}
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border-2 border-ink/12 bg-card px-3.5 py-3">
                <div className="flex items-start gap-3">
                  <div className="flex shrink-0 -space-x-2 pt-1">
                    {week.cast.map((id) => {
                      const c = castMap()[id];
                      return c ? (
                        <span key={id} className="rounded-full ring-2 ring-paper" title={`${c.name} (${c.age})`}>
                          <Avatar char={c} size={30} />
                        </span>
                      ) : null;
                    })}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] uppercase" style={{ color: bodyColor }}>
                      {uiStrings().recit} · {geo.street}, {geo.neighborhood}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-soft italic">
                      {localizeNames(week.story)}
                    </p>
                    <a
                      href={geo.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cobalt underline decoration-cobalt/40 hover:decoration-cobalt"
                    >
                      <Icon name="globe" size={12} strokeWidth={2.2} />
                      Wikipedia (EN): {geo.landmark} — {geo.city}
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => setShowMapDay((m) => !m)}
                  className="btn-press flex shrink-0 items-center gap-1.5 rounded-md border-2 border-ink/25 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                >
                  <Icon name="compass" size={13} strokeWidth={2.2} />
                  {showMapDay ? "Ocultar Mapa 4×" : "Mapa Real do Dia (4×)"}
                </button>
              </div>

              {/* Módulo 2 — Mapa Cartográfico Real do Dia (4 escalas OSM) */}
              {showMapDay && <RealAtlasMap prog={prog} islandOverride={info.island} compact />}

              {/* 8 pares oficiais do dia nos dias 1..5 */}
              {pairs.length > 0 && <OfficialPairsDeck pairs={pairs} color={bodyColor} />}

              {/* Conteúdo específico de cada etapa (1..6) */}
              {info.type === "construction" && (
                <div className="rounded-xl border-2 border-ink/15 bg-card p-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cobalt uppercase">
                    Gramática & Construção Contrastiva ({project.idPrefix} ↔ PT-BR)
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                    <strong>Foco da {islandTag(info.island)}:</strong> {info.blueprint.grammarPt}.
                  </p>
                  <p className="mt-1.5 text-[13px] text-ink-soft">{week.tip}</p>
                </div>
              )}

              {info.type === "interaction" && <DialogueScript week={week} />}

              {info.type === "expansion" && (
                <GenQuiz
                  key={`ex-${attempt}`}
                  questions={genQs}
                  kindLabel={`Expansion · Escuta (${speechLang()})`}
                  color={bodyColor}
                  listen
                  onDone={(s) => handleDone(s, genQs.length)}
                />
              )}

              {info.type === "connexion" && (
                <GenQuiz
                  key={`cn-${attempt}`}
                  questions={genQs}
                  kindLabel="Connexion · Desafio acumulado entre ilhas"
                  color={bodyColor}
                  listen={false}
                  onDone={(s) => handleDone(s, genQs.length)}
                />
              )}

              {info.type === "immersion" && (
                <GenQuiz
                  key={`im-${attempt}`}
                  questions={genQs}
                  kindLabel={
                    info.isFinalExam
                      ? `Avaliação Final do Ciclo · mínimo ${XP.examPassScore}/10`
                      : `Immersion · Avaliação Temática da ${islandTag(info.island)}`
                  }
                  color={bodyColor}
                  listen={false}
                  onDone={(s) => handleDone(s, genQs.length)}
                />
              )}

              {/* Ficha cultural verificável */}
              {(info.type === "exploration" || info.type === "construction") && (
                <div className="rounded-xl border-2 border-ink bg-navy p-4 text-paper shadow-print-sm">
                  <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] text-mustard uppercase">
                    <Icon name="sparkle" size={13} strokeWidth={2.2} />
                    {uiStrings().didYouKnow} · {geo.city}
                  </p>
                  <p className="mt-2 font-display text-[16px] leading-snug font-bold">
                    {week.culture}
                  </p>
                </div>
              )}

              {/* Caderno de transcrição manual */}
              <CopyBook week={week} day={day} prog={prog} />

              {/* Botão concluir para etapas sem quiz (Exploration, Construction, Interaction) */}
              {!hasInteractiveQuiz && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/10 pt-3">
                  <button
                    onClick={() => onOpenWorkbook(day)}
                    className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-ink bg-mustard/25 px-4 py-2.5 font-mono text-[11px] font-bold tracking-wide text-ink uppercase shadow-print-sm"
                  >
                    <Icon name="pen" size={14} strokeWidth={2.2} />
                    Resolver exercícios no Caderno Interativo
                  </button>
                  <button
                    onClick={finishPlain}
                    className="btn-press flex items-center gap-2 rounded-lg border-2 border-ink px-5 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-card uppercase shadow-print-sm"
                    style={{ background: bodyColor }}
                  >
                    <Icon name="check" size={15} strokeWidth={2.6} />
                    Concluir {meta.label} ({meta.xpHint.split(" · ")[0]})
                  </button>
                </div>
              )}
            </div>
          ) : (
            result && (
              <div className="flex flex-col items-center py-2 text-center">
                {info.isFinalExam ? (
                  <div className="w-full">
                    <Certificate xp={totalXp} examXp={result.xp} />
                  </div>
                ) : isStampDay ? (
                  <Stamp
                    islandNum={info.island}
                    city={geo.city.split(" · ")[0]}
                    color={info.blueprint.color}
                    icon={week.icon}
                  />
                ) : (
                  <div
                    className="grid h-36 w-36 place-items-center rounded-full border-4 border-double"
                    style={{ borderColor: bodyColor, color: bodyColor }}
                  >
                    <div className="leading-tight">
                      <p className="font-display text-3xl font-extrabold">+{result.xp}</p>
                      <p className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase">XP</p>
                    </div>
                  </div>
                )}

                <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
                  {info.isFinalExam
                    ? `Ciclo concluído! ${project.cefrGoal}`
                    : isStampDay
                      ? `${islandTag(info.island)} carimbada!`
                      : "Sessão concluída!"}
                </h3>

                {result.score !== undefined && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] font-semibold">
                    <span className="rounded-full border-2 border-leaf bg-leaf/10 px-3 py-1 text-leaf">
                      {result.score}/{result.total} acertos
                    </span>
                    <span className="rounded-full border-2 border-mustard bg-mustard/12 px-3 py-1 text-ink">
                      +{result.xp} XP
                    </span>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button
                    onClick={() => onOpenWorkbook(day)}
                    className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-ink bg-mustard px-4 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-ink uppercase shadow-print-sm"
                  >
                    <Icon name="pen" size={14} strokeWidth={2.2} />
                    Abrir Caderno & Boletim YAML
                  </button>
                  {info.isFinalExam && (
                    <button
                      onClick={onCertificate}
                      className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-ink bg-navy px-4 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
                    >
                      <Icon name="passport" size={14} strokeWidth={2.2} />
                      Ver no passaporte
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="btn-press rounded-lg border-2 border-ink bg-card px-4 py-2.5 font-mono text-[11.5px] font-semibold tracking-wide uppercase shadow-print-sm"
                  >
                    Voltar às 15 Ilhas
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
