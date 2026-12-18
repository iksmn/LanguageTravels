import { useMemo, useState } from "react";
import type { UseProgressReturn } from "../hooks/useProgress";
import { TOTAL_DAYS, getDayInfo, getDayPairs } from "../lib/engine";
import { getLesson, lessonToMarkdown } from "../lib/lessonGenerator";
import { buildOfficialAnkiCsv, type FlashCard } from "../lib/flashcards";
import { saveFile } from "../lib/save";
import { getOdysseyProject } from "../data/odyssey";
import { Icon } from "./Icons";
import { useToast } from "./Toasts";

/** Gerador de lição do dia dentro do app (offline, sem depender do chat). */
export function GeneratorView({
  prog,
  onOpenDay,
  onOpenWorkbook,
}: {
  prog: UseProgressReturn;
  onOpenDay: (day: number) => void;
  onOpenWorkbook: (day: number) => void;
}) {
  const lang = prog.lang!;
  const project = getOdysseyProject(lang);
  const toast = useToast();
  const [day, setDay] = useState(Math.min(prog.currentDay, TOTAL_DAYS));
  const [generated, setGenerated] = useState<number | null>(null);

  const lesson = useMemo(() => (generated ? getLesson(lang, generated) : null), [lang, generated]);

  const downloadMd = async () => {
    if (!lesson) return;
    try {
      await saveFile(
        `${lang}_day${String(lesson.day).padStart(3, "0")}.md`,
        lessonToMarkdown(lesson),
        "text/markdown;charset=utf-8",
      );
      toast("Lição salva (.md).", "success");
    } catch {
      /* cancelado */
    }
  };

  const downloadCsv = async () => {
    if (!lesson) return;
    const pairs = getDayPairs(lesson.day, lang);
    if (!pairs.length) {
      toast("Dia de imersão: sem novos pares Anki.", "info");
      return;
    }
    const info = getDayInfo(lesson.day, lang);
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
      island: info.island,
      day: lesson.day,
      week: info.island,
      unlocked: true,
    }));
    try {
      await saveFile(
        `${lang}_island${String(info.island).padStart(2, "0")}_day${String(lesson.day).padStart(3, "0")}.csv`,
        buildOfficialAnkiCsv(cards, lang),
        "text/csv;charset=utf-8",
      );
      toast("Anki CSV (;) salvo.", "success");
    } catch {
      /* cancelado */
    }
  };

  return (
    <section className="space-y-4">
      <div className="rounded-xl border-2 border-ink bg-card p-4 shadow-print-sm">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cobalt uppercase">
          Gerar lição do dia · {project.name}
        </p>
        <p className="mt-1 text-[13px] text-ink-soft">
          Gera a lição completa (objetivos, controle lexical, gramática contrastiva, diálogo 31+, conversação, missão,
          Anki e Wikipedia EN) direto no app, sem abrir o chat. Dias com aula oficial do Drive usam o material original.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="font-mono text-[11px] font-bold uppercase" htmlFor="gen-day">
            Dia
          </label>
          <input
            id="gen-day"
            type="number"
            min={1}
            max={TOTAL_DAYS}
            value={day}
            onChange={(e) => setDay(Math.min(TOTAL_DAYS, Math.max(1, Number(e.target.value) || 1)))}
            className="w-20 rounded-lg border-2 border-ink/30 bg-paper px-2 py-1.5 font-mono text-[13px]"
          />
          <button
            onClick={() => setDay(Math.min(prog.currentDay, TOTAL_DAYS))}
            className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase"
          >
            Dia atual ({Math.min(prog.currentDay, TOTAL_DAYS)})
          </button>
          <button
            onClick={() => setGenerated(day)}
            className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-ink bg-mustard px-4 py-1.5 font-mono text-[11px] font-bold text-ink uppercase shadow-print-sm"
          >
            <Icon name="play" size={13} strokeWidth={2.2} />
            Gerar lição
          </button>
        </div>
      </div>

      {lesson && (
        <article className="rounded-xl border-2 border-ink bg-card p-4 shadow-print-sm" data-testid="generated-lesson">
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-soft uppercase">
            Dia {String(lesson.day).padStart(3, "0")}/090 · Ilha {lesson.island} · {lesson.stageLabel} · {lesson.cefr} ·{" "}
            {lesson.source === "official" ? "★ Oficial do Drive" : "Gerada pelo app"}
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold">
            {lesson.title} ({lesson.titlePt})
          </h2>
          <p className="mt-1 text-[13px]">
            {lesson.locationLabel} ·{" "}
            <a href={lesson.wikiUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline">
              Wikipedia (EN)
            </a>
          </p>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Objetivos</h3>
          <ul className="list-disc pl-5 text-[13px]">
            {lesson.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Controle Lexical</h3>
          <div className="overflow-x-auto">
            <table className="mt-1 w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b-2 border-ink/20 font-mono text-[10px] uppercase">
                  <th className="py-1 pr-3">Lema</th>
                  <th className="pr-3">Classe</th>
                  <th className="pr-3">PT-BR</th>
                  <th>Rank</th>
                </tr>
              </thead>
              <tbody>
                {lesson.lexicalAudit.map((r, i) => (
                  <tr key={i} className="border-b border-ink/10">
                    <td className="py-1 pr-3 font-semibold">{r.lemma}</td>
                    <td className="pr-3">{r.pos}</td>
                    <td className="pr-3">{r.pt}</td>
                    <td>{r.rank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Gramática Contrastiva</h3>
          {lesson.grammarRules.map((g) => (
            <div key={g.title} className="mt-1 text-[13px]">
              <p className="font-semibold">{g.title}</p>
              <p className="text-ink-soft">{g.summary}</p>
            </div>
          ))}

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Diálogo — {lesson.dialogueTitle}</h3>
          <ul className="space-y-0.5 text-[13px]">
            {lesson.dialogue.map((d, i) => (
              <li key={i}>
                <strong>{d.speaker}:</strong> {d.target} <em className="text-ink-soft">— {d.pt}</em>
              </li>
            ))}
          </ul>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Conversação (5 turnos)</h3>
          <ol className="list-decimal pl-5 text-[13px]">
            {lesson.conversation.map((c, i) => (
              <li key={i}>
                {c.question} <em className="text-ink-soft">({c.ptHint})</em>
              </li>
            ))}
          </ol>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Missão</h3>
          <ul className="list-disc pl-5 text-[13px]">
            {lesson.missionChecklist.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => onOpenDay(lesson.day)}
              className="btn-press rounded-lg border-2 border-ink bg-bus px-3.5 py-2 font-mono text-[11px] font-bold text-card uppercase shadow-print-sm"
            >
              Abrir aula
            </button>
            <button
              onClick={() => onOpenWorkbook(lesson.day)}
              className="btn-press rounded-lg border-2 border-ink bg-paper px-3.5 py-2 font-mono text-[11px] font-bold uppercase shadow-print-sm"
            >
              Abrir Caderno (Ex. 1–5)
            </button>
            <button
              onClick={downloadCsv}
              className="btn-press rounded-lg border-2 border-ink/30 bg-paper px-3.5 py-2 font-mono text-[11px] font-bold uppercase"
            >
              Anki CSV (;)
            </button>
            <button
              onClick={downloadMd}
              className="btn-press rounded-lg border-2 border-ink/30 bg-paper px-3.5 py-2 font-mono text-[11px] font-bold uppercase"
            >
              Baixar lição (.md)
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
