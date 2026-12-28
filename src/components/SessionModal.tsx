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
import {
  type DriveConversationPrompt,
  type DriveDialogueLine,
  type DriveGrammarRule,
  type DriveLexicalRow,
  type DriveOfficialLesson,
} from "../data/driveLessons";
import { getLesson } from "../lib/lessonGenerator";
import { downloadLessonPdf } from "../lib/pdfExport";
import { buildOfficialAnkiCsv, type FlashCard } from "../lib/flashcards";
import { saveFile } from "../lib/save";
import { wikiLabel } from "../lib/wiki";
import { Icon, type IconName } from "./Icons";
import { useToast } from "./Toasts";
import { Avatar } from "./Avatar";
import { RealAtlasMap } from "./RealAtlasMap";
import { buildUnitsForDay } from "./WorkbookView";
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
        {new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })} · Odisséia de idiomas
      </p>
    </div>
  );
}

/* ------------------ 8 Pares Bilíngues Oficiais do Dia ----------------- */

function OfficialPairsDeck({
  pairs,
  color,
  day,
  island,
}: {
  pairs: DayCardPair[];
  color: string;
  day: number;
  island: number;
}) {
  const lang = activeLang();
  const project = getOdysseyProject(lang);
  const toast = useToast();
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

  const handleDownloadDayCsv = async () => {
    const cards: FlashCard[] = pairs.map((p) => ({
      id: `${lang}:official:${p.id}`,
      officialId: p.id,
      lang,
      kind: "official",
      word: p.target,
      reading: p.reading,
      pt: p.pt,
      cefr: p.cefr,
      note: p.note,
      island,
      day,
      week: island,
      unlocked: true,
    }));
    const csv = buildOfficialAnkiCsv(cards, lang);
    const filename = `${lang}_island${String(island).padStart(2, "0")}_day${String(day).padStart(3, "0")}.csv`;
    try {
      await saveFile(filename, csv, "text/csv;charset=utf-8");
      toast(`Anki CSV (;) salvo: ${filename}`, "success");
    } catch {
      /* cancelado */
    }
  };

  if (!pairs.length) return null;

  return (
    <div className="mb-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-ink-soft">
          <strong className="text-ink">{pairs.length} pares bilíngues oficiais</strong>{" "}
          ({pairs[0].id}–{pairs[pairs.length - 1].id}) · toque para virar
        </p>
        <div className="flex flex-wrap gap-1.5">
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
          <button
            onClick={handleDownloadDayCsv}
            className="btn-press flex items-center gap-1 rounded-md border-2 border-ink bg-mustard/30 px-2 py-0.5 font-mono text-[9.5px] font-bold text-ink uppercase"
            title="Baixar CSV oficial delimitado por ponto-e-vírgula (;) para importar no Anki"
          >
            <Icon name="download" size={11} strokeWidth={2.4} />
            Anki CSV (;)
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
                className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
                  isFlipped ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                <div
                  data-testid={`pair-card-front-${i}`}
                  className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border-2 border-ink/20 bg-card p-3 transition-opacity duration-150 [transform:rotateY(0deg)_translateZ(1px)] group-hover:border-bus/55 ${
                    isFlipped ? "pointer-events-none opacity-0" : "opacity-100"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] font-bold tracking-wider text-bus uppercase">
                        {p.id} · {p.cefr}
                      </span>
                      <p className="mt-0.5 font-display text-[15px] leading-snug font-bold tracking-tight text-ink">
                        {reverseMode ? p.pt : p.target}
                      </p>
                    </div>
                    {!reverseMode && (
                      <span
                        role="button"
                        tabIndex={isFlipped ? -1 : 0}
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
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 border-ink/20 bg-paper text-ink-soft hover:border-bus hover:text-bus"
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
                  data-testid={`pair-card-back-${i}`}
                  className={`backface-hidden absolute inset-0 flex flex-col justify-center rounded-xl border-2 bg-navy p-3 text-ink transition-opacity duration-150 [transform:rotateY(180deg)_translateZ(1px)] ${
                    isFlipped ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                  style={{ borderColor: color, backgroundImage: "none" }}
                >
                  <p className="font-mono text-[9px] font-bold tracking-[0.16em] uppercase" style={{ color }}>
                    {reverseMode ? project.name : "PT-BR"} · {p.id}
                  </p>
                  <p className="mt-0.5 font-display text-[14.5px] leading-snug font-bold text-ink">
                    {reverseMode ? p.target : p.pt}
                  </p>
                  {p.reading && (
                    <p className="mt-0.5 truncate font-mono text-[10px] text-mustard">{p.reading}</p>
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
            className="btn-press flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-bus bg-bus px-3.5 py-2 font-mono text-[11px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
          >
            {qi + 1 < questions.length ? "Próxima" : "Concluir"}
            <Icon name="arrowRight" size={13} strokeWidth={2.6} />
          </button>
        </div>
      )}
    </QuizShell>
  );
}

/* --------------- Painéis Oficiais do Projeto Drive ------------------- */

function LexicalAuditTable({
  source,
  rows,
}: {
  source: string;
  rows: DriveLexicalRow[];
}) {
  if (!rows.length) return null;
  return (
    <section className="rounded-xl border-2 border-ink/15 bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-navy uppercase">
          Controle Lexical · Frequência Auditada
        </p>
        <span className="font-mono text-[9.5px] text-ink-soft">{source}</span>
      </div>
      <div className="mt-2.5 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b-2 border-ink/15 font-mono text-[9.5px] tracking-[0.14em] text-ink-soft uppercase">
              <th className="py-1.5 pr-3">Lema</th>
              <th className="py-1.5 pr-3">Classe</th>
              <th className="py-1.5 pr-3">PT-BR</th>
              <th className="py-1.5 pr-3">Faixa / Rank</th>
              <th className="py-1.5">Nota</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-ink/10 last:border-b-0">
                <td className="py-1.5 pr-3 font-display font-bold text-ink">{r.lemma}</td>
                <td className="py-1.5 pr-3 font-mono text-[10.5px] text-ink-soft">{r.pos}</td>
                <td className="py-1.5 pr-3 text-ink">{r.pt}</td>
                <td className="py-1.5 pr-3 font-mono text-[10.5px] font-semibold text-cobalt">
                  {r.rank}
                </td>
                <td className="py-1.5 text-[11.5px] text-ink-soft">{r.note ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ContrastiveGrammarCards({
  rules,
  table,
  interferenceTip,
}: {
  rules: DriveGrammarRule[];
  table?: DriveOfficialLesson["contrastiveTable"];
  interferenceTip?: string;
}) {
  if (!rules.length && !table?.length) return null;
  const project = getOdysseyProject(activeLang());
  return (
    <section
      data-testid="contrastive-grammar-section"
      className="flex flex-col gap-2.5 rounded-xl border-2 border-ink/15 bg-card p-4"
    >
      <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cobalt uppercase">
        Gramática Contrastiva ({project.idPrefix} ↔ PT-BR)
      </p>
      <div className="grid gap-3">
        {rules.map((rule, idx) => (
          <div key={idx} className="rounded-lg border border-ink/15 bg-paper p-3">
            <h4 className="font-display text-[14.5px] font-extrabold text-ink">{rule.title}</h4>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{rule.summary}</p>
            {rule.examples.length > 0 && (
              <ul className="mt-2 space-y-1">
                {rule.examples.map((ex, ei) => (
                  <li key={ei} className="flex items-start gap-2 text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => speak(ex.split("(")[0].split("—")[0].trim(), speechLang())}
                      className="mt-0.5 shrink-0 text-ink-soft hover:text-bus"
                      title="Ouvir exemplo"
                    >
                      <Icon name="volume" size={13} strokeWidth={2.2} />
                    </button>
                    <span className="font-display font-semibold text-ink">{ex}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      {table && table.length > 0 && (
        <div className="mt-1 overflow-x-auto rounded-lg border border-ink/15 bg-paper p-2.5">
          <p className="mb-1.5 font-mono text-[9.5px] font-bold tracking-[0.16em] text-ink-soft uppercase">
            Quadro Comparativo · PT-BR × {project.idPrefix}
          </p>
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-ink/15 font-mono text-[9.5px] tracking-[0.12em] text-ink-soft uppercase">
                <th className="py-1.5 pr-2.5">Aspecto</th>
                <th className="py-1.5 pr-2.5">Português (PT-BR)</th>
                <th className="py-1.5 pr-2.5">{project.idPrefix}</th>
                <th className="py-1.5">Armadilha / Regra</th>
              </tr>
            </thead>
            <tbody>
              {table.map((row, ri) => (
                <tr key={ri} className="border-b border-ink/10 last:border-b-0">
                  <td className="py-1.5 pr-2.5 font-semibold text-ink">{row.aspect}</td>
                  <td className="py-1.5 pr-2.5 text-ink-soft">{row.ptBr}</td>
                  <td className="py-1.5 pr-2.5 font-display font-bold text-ink">{row.target}</td>
                  <td className="py-1.5 text-ink-soft">{row.trap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {interferenceTip && (
        <div className="rounded-lg border border-mustard/50 bg-mustard/10 px-3 py-2 text-[12.5px] leading-snug text-ink">
          <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-mustard uppercase">
            Interferência PT-BR → {project.idPrefix}:{" "}
          </span>
          {interferenceTip}
        </div>
      )}
    </section>
  );
}

function DriveDialoguePanel({
  title,
  context,
  lines,
  accent,
}: {
  title: string;
  context: string;
  lines: DriveDialogueLine[];
  accent: string;
}) {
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
    lines.forEach((line, i) => {
      timeouts.current.push(
        window.setTimeout(() => {
          speak(line.target, speechLang());
          setActive(i);
        }, acc),
      );
      acc += 2800;
    });
    timeouts.current.push(
      window.setTimeout(() => {
        setPlaying(false);
        setActive(null);
      }, acc + 400),
    );
  };

  return (
    <section className="rounded-xl border-2 border-ink/15 bg-card p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-navy uppercase">
            Diálogo Original (Elenco 31+) · Leitura em Voz Alta
          </p>
          <h4 className="mt-0.5 font-display text-[15.5px] font-extrabold text-ink">{title}</h4>
          <p className="text-[12px] text-ink-soft italic">{context}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowTrans((s) => !s)}
            className="btn-press rounded-md border-2 border-ink/20 bg-paper px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide uppercase"
          >
            {showTrans ? "Ocultar PT-BR" : "Ver PT-BR"}
          </button>
          <button
            type="button"
            onClick={playAll}
            className={`btn-press flex items-center gap-1.5 rounded-md border-2 border-ink px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide uppercase ${
              playing ? "bg-bus text-card" : "bg-paper"
            }`}
          >
            <Icon name={playing ? "stop" : "play"} size={12} strokeWidth={2.4} />
            {playing ? "Parar" : "Ouvir diálogo"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {lines.map((line, i) => {
          const isYou = line.speaker.toLowerCase().includes("você");
          return (
            <div key={i} className={`flex ${isYou ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[92%] rounded-xl border-2 px-3.5 py-2.5 transition-all ${
                  isYou ? "border-ink/25 bg-card" : "border-ink/15 bg-paper"
                } ${active === i ? "-translate-y-0.5 shadow-print-sm" : ""}`}
                style={active === i ? { borderColor: accent } : undefined}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.1em] uppercase"
                    style={{
                      background: `${isYou ? "#4c5f74" : accent}1f`,
                      color: isYou ? "#4c5f74" : accent,
                    }}
                  >
                    {line.speaker}
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(line.target, speechLang())}
                    className="text-ink-soft hover:text-bus"
                    title="Ouvir fala"
                  >
                    <Icon name="volume" size={14} strokeWidth={2} />
                  </button>
                </div>
                <p className="font-display text-[15px] leading-snug font-semibold text-ink">
                  {line.target}
                </p>
                {line.reading && (
                  <p className="mt-0.5 font-mono text-[10.5px] text-cobalt">{line.reading}</p>
                )}
                {(showTrans || active === i) && (
                  <p className="mt-1 text-[12.5px] text-ink-soft italic">{line.pt}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function DailyConversationPanel({
  day,
  prompts,
  prog,
}: {
  day: number;
  prompts: DriveConversationPrompt[];
  prog: UseProgressReturn;
}) {
  const project = getOdysseyProject(activeLang());
  const [showHints, setShowHints] = useState(false);

  return (
    <section className="rounded-xl border-2 border-ink/15 bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-bus uppercase">
            Conversação Diária (5 turnos · até 10 min)
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-soft">
            Ouça cada pergunta em voz alta, responda oralmente e registre seu rascunho em {project.name.toLowerCase()}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHints((v) => !v)}
          className="btn-press rounded-md border-2 border-ink/20 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
        >
          {showHints ? "Ocultar dicas PT-BR" : "Ver dicas PT-BR"}
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {prompts.map((q, idx) => {
          const noteKey = `${day}:${idx}`;
          const savedText = prog.progress.conversationNotes[noteKey] ?? "";
          return (
            <div key={idx} className="rounded-lg border border-ink/15 bg-paper p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-cobalt uppercase">
                    Turno {idx + 1}/5 · {q.speaker}
                  </p>
                  <p className="mt-0.5 font-display text-[14.5px] font-bold text-ink">
                    {q.question}
                  </p>
                  {showHints && (
                    <p className="mt-0.5 text-[12px] text-ink-soft italic">
                      PT-BR: {q.ptHint} · <span className="font-mono not-italic text-cobalt">Foco: {q.focus}</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speak(q.question, speechLang())}
                  className="btn-press grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-ink/20 bg-card text-ink-soft hover:border-ink hover:text-bus"
                  title="Ouvir pergunta"
                >
                  <Icon name="volume" size={14} strokeWidth={2.2} />
                </button>
              </div>
              <input
                type="text"
                value={savedText}
                onChange={(e) => prog.saveConversationNote(day, idx, e.target.value)}
                placeholder={`Sua resposta oral/escrita em ${project.name.toLowerCase()}…`}
                className="mt-2 w-full rounded-md border border-ink/20 bg-card px-2.5 py-1.5 text-[13px] outline-none focus:border-ink"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MissionChecklistPanel({
  day,
  items,
  prog,
}: {
  day: number;
  items: string[];
  prog: UseProgressReturn;
}) {
  const completedCount = items.filter((_, i) => Boolean(prog.progress.missionChecks[`${day}:${i}`])).length;
  return (
    <section className="rounded-xl border-2 border-ink/20 bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-leaf uppercase">
          Missão do Dia · Checklist Interativo
        </p>
        <span className="rounded-full border border-leaf/40 bg-leaf/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-leaf">
          {completedCount}/{items.length} concluídos
        </span>
      </div>
      <ul className="mt-2.5 flex flex-col gap-2">
        {items.map((text, idx) => {
          const checked = Boolean(prog.progress.missionChecks[`${day}:${idx}`]);
          return (
            <li key={idx}>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-ink/15 bg-paper px-3 py-2 text-[13px] transition-colors hover:border-ink/40">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => prog.toggleMissionCheck(day, idx)}
                  className="mt-0.5 h-4 w-4 accent-leaf"
                />
                <span className={checked ? "text-ink-soft line-through" : "text-ink"}>
                  {text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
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
  const driveLesson = useMemo(() => getLesson(lang, day), [lang, day]);
  const meta = SESSION_META[info.type];
  const icon = SESSION_ICONS[info.type] as IconName;
  const week = info.weekData;
  const pairs = useMemo(() => getDayPairs(day, lang), [day, lang]);

  const [phase, setPhase] = useState<"session" | "result">("session");
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [showMapDay, setShowMapDay] = useState(info.type === "interaction" || Boolean(driveLesson));
  const bodyRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const seed = day * 97 + attempt * 13 + 5;
  const genQs = useMemo(
    () => (["expansion", "connexion", "immersion"].includes(info.type) ? sessionQuestions(info, seed) : []),
    [info, seed],
  );

  const conversationPrompts: DriveConversationPrompt[] = useMemo(() => {
    if (driveLesson) return driveLesson.conversation;
    const localChar = resolveSpeaker(week.localName);
    const speaker = localChar ? `${localChar.name.split(" ")[0]} (${localChar.age})` : week.localName;
    const basePairs = pairs.slice(0, 5);
    if (basePairs.length >= 3) {
      return basePairs.map((p, idx) => ({
        speaker,
        question: p.target,
        ptHint: p.pt,
        focus: `${p.id} · ${idx < 2 ? info.blueprint.grammarPt : info.blueprint.themePt}`,
      }));
    }
    return week.dialogue.slice(0, 5).map((d) => ({
      speaker,
      question: d.fr,
      ptHint: d.pt,
      focus: info.blueprint.grammarPt,
    }));
  }, [driveLesson, week, pairs, info.blueprint.grammarPt, info.blueprint.themePt]);

  const missionItems: string[] = useMemo(() => {
    if (driveLesson) return driveLesson.missionChecklist;
    const rangeTxt = info.cardRange ? ` (${info.cardRange.label})` : "";
    return [
      `Baixar e importar o arquivo Anki CSV (;) desta aula${rangeTxt}.`,
      `Ler os pares oficiais e o diálogo de ${geo.city} em voz alta com áudio nativo (${speechLang()}).`,
      `Resolver todas as unidades do Caderno Interativo (trava 100%) e revisar eventuais erros no Bloco R.`,
      `Completar os 5 turnos de Conversação Diária (até 10 min) e exportar o Boletim YAML se desejar sincronizar com o chat.`,
    ];
  }, [driveLesson, info.cardRange, geo.city]);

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
  const activeWikiUrl = driveLesson?.wikiUrl ?? geo.wikiUrl;
  const activeLocationLabel = driveLesson?.locationLabel ?? `${geo.landmark} — ${geo.city}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5">
      <div className="absolute inset-0 bg-paper/75 backdrop-blur-[3px]" onClick={onClose} />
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
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-ink-soft uppercase">
                {project.dayWord} {String(day).padStart(3, "0")}/090 · {islandTag(info.island)} ·{" "}
                {driveLesson ? driveLesson.stageLabel : meta.label}
                {info.cardRange ? ` · ${info.cardRange.label}` : ""}
              </p>
              {driveLesson.source === "official" && (
                <span className="rounded-full border border-mustard bg-mustard/20 px-2 py-0.5 font-mono text-[8.5px] font-bold text-mustard uppercase">
                  ★ Aula Oficial do Drive{driveLesson.driveFolder ? ` · ${driveLesson.driveFolder}` : ""}
                </span>
              )}
            </div>
            <h2 className="truncate font-display text-[17px] font-extrabold tracking-tight">
              {driveLesson
                ? `${driveLesson.title} (${driveLesson.titlePt})`
                : `${info.blueprint.themePt} — ${geo.city} (${geo.country})`}
            </h2>
          </div>

          <button
            onClick={async () => {
              const mode = await downloadLessonPdf(driveLesson);
              toast(
                mode === "official-pdf"
                  ? "Download do PDF oficial do Drive iniciado."
                  : "Versão A4 aberta — escolha 'Salvar como PDF' na impressão.",
                "success",
              );
            }}
            className="btn-press flex shrink-0 items-center gap-1 rounded-md border-2 border-bus/60 bg-paper px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wide text-bus uppercase hover:bg-bus hover:text-paper"
            title={driveLesson.pdfPath ? "Baixar PDF oficial da pasta do Drive" : "Exportar aula em PDF (A4)"}
          >
            <Icon name="download" size={12} strokeWidth={2.3} />
            {driveLesson.pdfPath ? "PDF Oficial" : "PDF"}
          </button>

          <button
            onClick={() => onOpenWorkbook(day)}
            className="btn-press hidden items-center gap-1 rounded-md border-2 border-mustard/60 bg-mustard/20 px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wide text-mustard uppercase sm:flex"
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
              {/* Ficha narrativa + elenco 31+ + Wikipedia (idioma estudado, fallback EN) + botão Map Day 4 escalas */}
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
                      {uiStrings().recit} · {driveLesson ? driveLesson.locationLabel : `${geo.street}, ${geo.neighborhood}`}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-soft italic">
                      {driveLesson ? driveLesson.dialogueContext : localizeNames(week.story)}
                    </p>
                    <a
                      href={activeWikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cobalt underline decoration-cobalt/40 hover:decoration-cobalt"
                    >
                      <Icon name="globe" size={12} strokeWidth={2.2} />
                      {wikiLabel(activeWikiUrl, activeLang())}: {activeLocationLabel}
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

              {/* Objetivos & Expressão do Dia (Aulas Oficiais do Drive) */}
              {driveLesson && (
                <div className="rounded-xl border-2 border-mustard/60 bg-mustard/10 p-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink uppercase">
                    Objetivos da Aula · {driveLesson.cefr}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-snug text-ink">
                    {driveLesson.objectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                  {driveLesson.expressionOfDay && (
                    <div className="mt-3 rounded-lg border border-ink/15 bg-card px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-cobalt uppercase">
                          Expressão do Dia
                        </p>
                        <button
                          type="button"
                          onClick={() => speak(driveLesson.expressionOfDay!.target, speechLang())}
                          className="text-ink-soft hover:text-bus"
                          title="Ouvir expressão"
                        >
                          <Icon name="volume" size={14} strokeWidth={2.2} />
                        </button>
                      </div>
                      <p className="mt-0.5 font-display text-[14.5px] font-bold text-ink">
                        “{driveLesson.expressionOfDay.target}”
                      </p>
                      <p className="text-[12px] text-ink-soft italic">
                        {driveLesson.expressionOfDay.pt}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Módulo 2 — Mapa Cartográfico Real do Dia (4 escalas OSM) */}
              {showMapDay && <RealAtlasMap prog={prog} islandOverride={info.island} compact />}

              {/* 8 pares oficiais do dia nos dias 1..5 + Exportação Anki CSV (;) */}
              {pairs.length > 0 && (
                <OfficialPairsDeck pairs={pairs} color={bodyColor} day={day} island={info.island} />
              )}

              {/* Controle Lexical (Drive Oficial) */}
              {driveLesson && (
                <LexicalAuditTable
                  source={driveLesson.lexicalSource}
                  rows={driveLesson.lexicalAudit}
                />
              )}

              {/* Gramática Contrastiva (todos os 11 idiomas e todos os dias) */}
              {driveLesson && (
                <ContrastiveGrammarCards
                  rules={driveLesson.grammarRules}
                  table={driveLesson.contrastiveTable}
                  interferenceTip={driveLesson.interferenceTip}
                />
              )}

              {/* Diálogo Original 31+ (sempre visível em aulas do Drive e no dia Interaction) */}
              {driveLesson ? (
                <DriveDialoguePanel
                  title={driveLesson.dialogueTitle}
                  context={driveLesson.dialogueContext}
                  lines={driveLesson.dialogue}
                  accent={bodyColor}
                />
              ) : info.type === "interaction" ? (
                <DialogueScript week={week} />
              ) : null}

              {/* Ficha cultural verificável */}
              {(info.type === "exploration" || info.type === "construction") && (
                <div className="rounded-xl border-2 border-bus/35 bg-navy p-4 text-ink shadow-print-sm">
                  <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] text-mustard uppercase">
                    <Icon name="sparkle" size={13} strokeWidth={2.2} />
                    {uiStrings().didYouKnow} · {geo.city}
                  </p>
                  <p className="mt-2 font-display text-[16px] leading-snug font-bold">
                    {week.culture}
                  </p>
                </div>
              )}

              {/* Chamada unificada para o Caderno de Atividades (Ex. 1..N + Listening da Aula + Conversação Diária + Copybook) */}
              {(() => {
                const wbUnits = buildUnitsForDay(day, prog, lang);
                const closedCnt = wbUnits.filter((u) =>
                  Boolean(prog.progress.workbook.closedUnits[u.id]),
                ).length;
                return (
                  <section
                    data-testid="session-workbook-cta"
                    className="rounded-xl border-2 border-mustard/60 bg-navy p-4 text-ink shadow-print-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-mustard uppercase">
                          Caderno de Atividades da Aula ({closedCnt}/{wbUnits.length} concluídas)
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                          Todas as práticas interativas desta aula estão reunidas no Caderno:{" "}
                          <strong className="text-ink">
                            {wbUnits.map((u) => u.title).join(" · ")}
                          </strong>
                          .
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenWorkbook(day)}
                        className="btn-press flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-mustard bg-mustard px-4 py-2 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
                      >
                        <Icon name="pen" size={14} strokeWidth={2.2} />
                        Abrir Caderno ({wbUnits.length} atividades)
                      </button>
                    </div>
                  </section>
                );
              })()}

              {/* Roteiro da Missão do Dia (somente leitura — todas as entradas ficam no Caderno) */}
              <section className="rounded-xl border-2 border-ink/20 bg-card p-4">
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-leaf uppercase">
                  Roteiro de Estudo desta Aula
                </p>
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-[13px] text-ink-soft">
                  {missionItems.map((text, idx) => (
                    <li key={idx} className="leading-snug text-ink">
                      {text}
                    </li>
                  ))}
                </ol>
              </section>

              {/* Rodapé da aula: abrir atividades no Caderno ou concluir leitura/estudo */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/10 pt-3">
                <button
                  type="button"
                  onClick={() => onOpenWorkbook(day)}
                  className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-mustard/60 bg-mustard/20 px-4 py-2.5 font-mono text-[11px] font-bold tracking-wide text-mustard uppercase shadow-print-sm"
                >
                  <Icon name="pen" size={14} strokeWidth={2.2} />
                  Resolver atividades no Caderno
                </button>
                <button
                  type="button"
                  onClick={finishPlain}
                  className="btn-press flex items-center gap-2 rounded-lg border-2 border-ink px-5 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
                  style={{ background: bodyColor }}
                >
                  <Icon name="check" size={15} strokeWidth={2.6} />
                  Concluir estudo da aula ({meta.xpHint.split(" · ")[0]})
                </button>
              </div>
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
