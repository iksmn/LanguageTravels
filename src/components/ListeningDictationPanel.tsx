import { useMemo, useRef, useState } from "react";
import type { LangCode } from "../data/curriculum";
import { isRtl } from "../data/content";
import { getOdysseyProject } from "../data/odyssey";
import { speak, stopSpeaking } from "../lib/speech";
import {
  applyNextLetterHint,
  evaluateDictation,
  getQuickCharsForLang,
  type ListeningSentence,
} from "../lib/listening";
import { Icon } from "./Icons";

const NON_LATIN = new Set<LangCode>(["zh", "ja", "ru", "fa", "ar", "el"]);

/**
 * Painel de Prática de Listening & Ditado ao Vivo (estilo Clozemaster) para todos os 10 idiomas:
 * o estudante ouve a frase gravada e digita o que ouviu;
 * cada caractere correto permanece verde (text-leaf) e qualquer caractere
 * errado fica imediatamente vermelho (text-flame) em tempo real.
 */
export function ListeningDictationPanel({
  lang,
  day,
  headerLabel,
  sentences,
}: {
  lang: LangCode;
  day?: number;
  headerLabel?: string;
  sentences: ListeningSentence[];
}) {
  const [idx, setIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [showPt, setShowPt] = useState(false);
  const [showReading, setShowReading] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [listened, setListened] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  const project = getOdysseyProject(lang);
  const rtl = isRtl(lang);
  const safeIdx = Math.min(idx, Math.max(0, sentences.length - 1));
  const current = sentences[safeIdx];

  const typed = current ? (inputs[current.id] ?? "") : "";
  const evalRes = useMemo(
    () => (current ? evaluateDictation(typed, current.target) : null),
    [current, typed],
  );

  if (!current || !evalRes) return null;

  const isDone = Boolean(completed[current.id]) || evalRes.isComplete;
  const doneCount = sentences.filter((s) => {
    if (completed[s.id]) return true;
    const t = inputs[s.id];
    return t ? evaluateDictation(t, s.target).isComplete : false;
  }).length;
  const quickChars = getQuickCharsForLang(lang);
  const activeDay = current.day ?? day;

  const handlePlay = (rate: number) => {
    speak(current.target, project.iso, rate);
    setListened((prev) => ({ ...prev, [current.id]: true }));
    inputRef.current?.focus();
  };

  const handleChange = (nextVal: string) => {
    setInputs((prev) => ({ ...prev, [current.id]: nextVal }));
    const ev = evaluateDictation(nextVal, current.target);
    if (ev.isComplete) {
      setCompleted((prev) => ({ ...prev, [current.id]: true }));
    }
  };

  const handleHint = () => {
    const next = applyNextLetterHint(typed, current.target);
    handleChange(next);
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setInputs((prev) => ({ ...prev, [current.id]: "" }));
    setCompleted((prev) => ({ ...prev, [current.id]: false }));
    setRevealed((prev) => ({ ...prev, [current.id]: false }));
    inputRef.current?.focus();
  };

  const handleInsertChar = (ch: string) => {
    handleChange(typed + ch);
    inputRef.current?.focus();
  };

  const goTo = (nextIndex: number) => {
    stopSpeaking();
    setIdx(Math.min(Math.max(0, nextIndex), sentences.length - 1));
  };

  return (
    <section
      className="rounded-xl border-2 border-teal/55 bg-card p-4 shadow-print-sm"
      data-testid="listening-dictation-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
            {headerLabel ??
              `Listening · Ditado ao Vivo (estilo Clozemaster)${
                activeDay ? ` · ${project.dayWord} ${String(activeDay).padStart(3, "0")}` : ""
              }`}
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-soft">
            Ouça a frase estudada e digite o que você ouviu:{" "}
            <span className="font-semibold text-leaf">letras corretas ficam verdes</span> e{" "}
            <span className="font-semibold text-flame">erros ficam vermelhos</span> em tempo real.
          </p>
        </div>
        <span className="rounded-full border border-teal/50 bg-teal/15 px-2.5 py-1 font-mono text-[10.5px] font-bold text-teal">
          {doneCount}/{sentences.length} frases
        </span>
      </div>

      {/* Seletor rápido de frases */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {sentences.map((s, i) => {
          const sDone =
            Boolean(completed[s.id]) ||
            (inputs[s.id] ? evaluateDictation(inputs[s.id], s.target).isComplete : false);
          const active = i === safeIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                active
                  ? "border-teal bg-teal text-paper"
                  : sDone
                    ? "border-leaf/60 bg-leaf/15 text-leaf"
                    : "border-ink/20 bg-paper text-ink-soft hover:border-ink/40"
              }`}
              title={`Frase ${i + 1}${s.day ? ` (${project.dayWord} ${String(s.day).padStart(3, "0")})` : ""}${
                s.speaker ? ` — ${s.speaker}` : ""
              }`}
            >
              {sDone ? "✓ " : ""}
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Controles de áudio */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handlePlay(0.95)}
          className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-teal bg-teal px-3 py-1.5 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
          data-testid="listening-play-btn"
        >
          <Icon name="volume" size={14} strokeWidth={2.3} />
          Ouvir frase {safeIdx + 1}
        </button>
        <button
          type="button"
          onClick={() => handlePlay(0.68)}
          className="btn-press flex items-center gap-1 rounded-lg border-2 border-teal/50 bg-paper px-2.5 py-1.5 font-mono text-[10.5px] font-bold text-teal uppercase hover:border-teal"
          title="Reproduzir mais devagar para captar detalhes de pronúncia"
        >
          <Icon name="volume" size={13} strokeWidth={2.2} />
          Devagar (0.7×)
        </button>
        <button
          type="button"
          onClick={() => setShowPt((v) => !v)}
          className="rounded-lg border border-ink/20 bg-paper px-2.5 py-1.5 font-mono text-[10px] font-bold text-ink-soft uppercase hover:border-ink/45"
        >
          {showPt ? "Ocultar PT-BR" : "Dica PT-BR"}
        </button>
        {NON_LATIN.has(lang) && current.reading && (
          <button
            type="button"
            onClick={() => setShowReading((v) => !v)}
            className="rounded-lg border border-mustard/40 bg-paper px-2.5 py-1.5 font-mono text-[10px] font-bold text-mustard uppercase hover:border-mustard"
          >
            {showReading ? `Ocultar ${project.readingLabel}` : `Dica ${project.readingLabel}`}
          </button>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2 font-mono text-[10px] text-ink-soft">
          {activeDay && (
            <span className="rounded border border-ink/15 bg-paper px-2 py-0.5">
              {project.dayWord} {String(activeDay).padStart(3, "0")}
            </span>
          )}
          {current.speaker && (
            <span>
              Falante: <strong className="text-ink">{current.speaker}</strong>
            </span>
          )}
        </div>
      </div>

      {showPt && (
        <p className="mt-2 rounded-lg border border-ink/15 bg-paper/70 px-3 py-1.5 text-[12.5px] text-ink-soft italic">
          PT-BR: “{current.pt}”
        </p>
      )}
      {NON_LATIN.has(lang) && showReading && current.reading && (
        <p className="mt-1.5 rounded-lg border border-mustard/30 bg-mustard/10 px-3 py-1 font-mono text-[12px] text-mustard">
          {project.readingLabel}: {current.reading}
        </p>
      )}

      {/* Visor letra-a-letra em tempo real (verde = certo, vermelho = errado) */}
      <div
        dir={rtl ? "rtl" : "ltr"}
        className="mt-3 min-h-[54px] rounded-lg border-2 border-ink/20 bg-paper px-3.5 py-2.5 font-mono text-[15px] leading-relaxed tracking-wide break-words"
        aria-live="polite"
        data-testid="listening-live-feedback"
      >
        {evalRes.chars.map((c, i) => (
          <span
            key={i}
            data-status={c.status}
            className={
              c.status === "correct"
                ? "font-bold text-leaf"
                : "rounded bg-flame/20 font-bold text-flame underline decoration-flame"
            }
          >
            {c.char === " " ? (c.status === "wrong" ? "␣" : " ") : c.char}
          </span>
        ))}
        {!isDone && <span className="text-ink/25 select-none">{evalRes.remainingMask}</span>}
        {typed.length === 0 && !listened[current.id] && (
          <span className="ml-2 font-sans text-[12px] text-ink-soft/75 italic" dir="ltr">
            (clique em “Ouvir frase” e digite abaixo)
          </span>
        )}
      </div>

      {/* Campo de digitação */}
      <div className="mt-2.5">
        <label htmlFor={`listening-input-${current.id}`} className="sr-only">
          Digite a frase que você ouviu
        </label>
        <input
          ref={inputRef}
          id={`listening-input-${current.id}`}
          type="text"
          dir={rtl ? "rtl" : "ltr"}
          value={typed}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && isDone && safeIdx < sentences.length - 1) {
              e.preventDefault();
              goTo(safeIdx + 1);
            }
          }}
          placeholder={`Digite em ${project.name.toLowerCase()} exatamente o que ouviu...`}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          data-testid="listening-input"
          className={`w-full rounded-lg border-2 bg-paper px-3 py-2 font-mono text-[14px] text-ink outline-none transition ${
            isDone
              ? "border-leaf"
              : evalRes.wrongCount > 0
                ? "border-flame"
                : "border-ink/25 focus:border-teal"
          }`}
        />
      </div>

      {/* Teclas rápidas de acentos/caracteres do idioma */}
      {quickChars.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <span className="mr-1 font-mono text-[9.5px] text-ink-soft uppercase">
            Caracteres {project.idPrefix}:
          </span>
          {quickChars.map((ch, idxChar) => (
            <button
              key={`${ch}-${idxChar}`}
              type="button"
              onClick={() => handleInsertChar(ch)}
              className="rounded border border-ink/20 bg-paper px-2 py-0.5 font-mono text-[12px] font-bold text-ink hover:border-teal hover:text-teal"
            >
              {ch === "\u200c" ? "ZWNJ" : ch}
            </button>
          ))}
        </div>
      )}

      {/* Rodapé de ações e status */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={isDone}
            className="rounded-md border border-mustard/60 bg-mustard/15 px-2.5 py-1 font-mono text-[10px] font-bold text-mustard uppercase disabled:opacity-40"
          >
            +1 letra
          </button>
          <button
            type="button"
            onClick={() => setRevealed((prev) => ({ ...prev, [current.id]: !prev[current.id] }))}
            disabled={typed.length === 0 && !revealed[current.id]}
            title={
              typed.length === 0
                ? "Tente digitar primeiro antes de revelar o texto"
                : "Mostrar frase original"
            }
            className="rounded-md border border-ink/20 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold text-ink-soft uppercase hover:border-ink/40 disabled:opacity-40"
          >
            {revealed[current.id] ? "Ocultar texto" : "Ver frase"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md border border-ink/20 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold text-ink-soft uppercase hover:border-ink/40"
          >
            Limpar
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10.5px]">
          {isDone ? (
            <span className="font-bold text-leaf" data-testid="listening-complete-badge">
              ✓ Perfeito! ({evalRes.accuracy}%)
            </span>
          ) : (
            <span className={evalRes.wrongCount > 0 ? "font-bold text-flame" : "text-ink-soft"}>
              {evalRes.wrongCount > 0
                ? `${evalRes.wrongCount} erro${evalRes.wrongCount > 1 ? "s" : ""}`
                : `${evalRes.correctCount}/${evalRes.targetLength} letras`}
            </span>
          )}
          <button
            type="button"
            onClick={() => goTo(safeIdx - 1)}
            disabled={safeIdx === 0}
            className="rounded border border-ink/20 bg-paper px-2 py-1 text-ink disabled:opacity-35"
            title="Frase anterior"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => goTo(safeIdx + 1)}
            disabled={safeIdx >= sentences.length - 1}
            className="rounded border border-teal/50 bg-paper px-2 py-1 font-bold text-teal disabled:opacity-35"
            title="Próxima frase"
          >
            Próxima →
          </button>
        </div>
      </div>

      {revealed[current.id] && (
        <div className="mt-2.5 rounded-lg border border-mustard/40 bg-mustard/10 px-3 py-2 text-[13px]">
          <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-mustard uppercase">
            Texto original
          </p>
          <p className="mt-0.5 font-medium text-ink" dir={rtl ? "rtl" : "ltr"}>
            {current.target}
          </p>
        </div>
      )}
    </section>
  );
}
