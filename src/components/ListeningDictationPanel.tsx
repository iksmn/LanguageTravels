import { useMemo, useRef, useState } from "react";
import type { LangCode } from "../data/curriculum";
import { speechLang } from "../data/content";
import { speak, stopSpeaking } from "../lib/speech";
import {
  QUICK_CHARS_BY_LANG,
  applyNextLetterHint,
  evaluateDictation,
  type ListeningSentence,
} from "../lib/listening";
import { Icon } from "./Icons";

/**
 * Seção de Prática de Listening & Ditado (estilo Clozemaster):
 * o estudante ouve a frase do texto da aula e digita o que ouviu;
 * cada caractere correto permanece verde (text-leaf) e qualquer caractere
 * errado fica imediatamente vermelho (text-flame) em tempo real.
 */
export function ListeningDictationPanel({
  lang,
  day,
  sentences,
}: {
  lang: LangCode;
  day: number;
  sentences: ListeningSentence[];
}) {
  const [idx, setIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [showPt, setShowPt] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [listened, setListened] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);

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
  const quickChars = QUICK_CHARS_BY_LANG[lang] ?? [];

  const handlePlay = (rate: number) => {
    speak(current.target, speechLang(), rate);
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

  // Mascara a parte ainda não digitada preservando espaços e pontuação (estilo Clozemaster)
  const remainingTarget = current.target.slice(typed.length);

  return (
    <section
      className="rounded-xl border-2 border-teal/55 bg-card p-4 shadow-print-sm"
      data-testid="listening-dictation-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-teal uppercase">
            Listening · Ditado ao Vivo (estilo Clozemaster) · Dia {String(day).padStart(3, "0")}
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-soft">
            Ouça a frase do texto e digite o que você ouviu:{" "}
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
              title={`Frase ${i + 1}${s.speaker ? ` — ${s.speaker}` : ""}`}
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
          onClick={() => handlePlay(0.92)}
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
        {current.speaker && (
          <span className="ml-auto font-mono text-[10px] text-ink-soft">
            Falante: <strong className="text-ink">{current.speaker}</strong>
          </span>
        )}
      </div>

      {showPt && (
        <p className="mt-2 rounded-lg border border-ink/15 bg-paper/70 px-3 py-1.5 text-[12.5px] text-ink-soft italic">
          PT-BR: “{current.pt}”
        </p>
      )}

      {/* Visor letra-a-letra em tempo real (verde = certo, vermelho = errado) */}
      <div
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
                ? "text-leaf font-bold"
                : "rounded bg-flame/20 text-flame font-bold underline decoration-flame"
            }
          >
            {c.char === " " ? (c.status === "wrong" ? "␣" : " ") : c.char}
          </span>
        ))}
        {!isDone && (
          <span className="text-ink/25 select-none">
            {remainingTarget.replace(/[^\s.,!?;:'"’\-—()]/g, "•")}
          </span>
        )}
        {typed.length === 0 && !listened[current.id] && (
          <span className="ml-2 font-sans text-[12px] text-ink-soft/75 italic">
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
          value={typed}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && isDone && safeIdx < sentences.length - 1) {
              e.preventDefault();
              goTo(safeIdx + 1);
            }
          }}
          placeholder="Digite exatamente o que ouviu..."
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
          <span className="mr-1 font-mono text-[9.5px] text-ink-soft uppercase">Caracteres:</span>
          {quickChars.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleInsertChar(ch)}
              className="rounded border border-ink/20 bg-paper px-2 py-0.5 font-mono text-[12px] font-bold text-ink hover:border-teal hover:text-teal"
            >
              {ch}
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
            title={typed.length === 0 ? "Tente digitar primeiro antes de revelar o texto" : "Mostrar frase original"}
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
          <p className="mt-0.5 font-medium text-ink">{current.target}</p>
        </div>
      )}
    </section>
  );
}
