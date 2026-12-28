import { useMemo, useState } from "react";
import type { UseProgressReturn } from "../hooks/useProgress";
import { TOTAL_DAYS, getDayInfo, getDayPairs } from "../lib/engine";
import { getLesson, lessonToMarkdown } from "../lib/lessonGenerator";
import { listDriveLessonsForLang } from "../data/driveLessons";
import { downloadLessonPdf } from "../lib/pdfExport";
import { buildOfficialAnkiCsv, type FlashCard } from "../lib/flashcards";
import { saveFile } from "../lib/save";
import { getOdysseyProject } from "../data/odyssey";
import { Icon } from "./Icons";
import { wikiLabel } from "../lib/wiki";
import { useToast } from "./Toasts";

/** Gerador de lição do dia dentro do app (prioriza aulas oficiais do Drive + PDF oficial). */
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
  const driveLessons = useMemo(() => listDriveLessonsForLang(lang), [lang]);
  const [day, setDay] = useState(Math.min(prog.currentDay, TOTAL_DAYS));
  const [generated, setGenerated] = useState<number | null>(driveLessons[0]?.day ?? null);

  const lesson = useMemo(() => (generated ? getLesson(lang, generated) : null), [lang, generated]);

  const handleDownloadPdf = async () => {
    if (!lesson) return;
    const mode = await downloadLessonPdf(lesson);
    toast(
      mode === "official-pdf"
        ? "Download do PDF oficial do Drive iniciado."
        : "Versão A4 aberta — escolha 'Salvar como PDF' na impressão.",
      "success",
    );
  };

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
      {driveLessons.length > 0 && (
        <div className="rounded-xl border-2 border-mustard/60 bg-navy p-4 shadow-print-sm">
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-mustard uppercase">
            ★ Aulas Oficiais Prioritárias · Pasta {driveLessons[0]?.driveFolder ?? project.name} ({driveLessons.length})
          </p>
          <p className="mt-1 text-[12.5px] text-ink-soft">
            Conteúdo sincronizado diretamente dos chats específicos deste idioma no Google Drive, com PDF oficial pronto para download.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {driveLessons.map((dl) => (
              <div
                key={`${dl.lang}:${dl.day}`}
                className="flex items-center gap-1.5 rounded-lg border border-ink/20 bg-card/90 px-2.5 py-1.5"
              >
                <button
                  onClick={() => {
                    setDay(dl.day);
                    setGenerated(dl.day);
                  }}
                  className={`font-mono text-[10.5px] font-bold ${
                    generated === dl.day ? "text-mustard" : "text-ink hover:text-bus"
                  }`}
                >
                  ★ {project.dayWord} {String(dl.day).padStart(3, "0")} — {dl.title}
                </button>
                <button
                  onClick={() => void downloadLessonPdf(dl)}
                  className="btn-press rounded border border-bus/50 bg-paper px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-bus uppercase hover:bg-bus hover:text-paper"
                  title="Baixar PDF oficial"
                >
                  PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border-2 border-ink/25 bg-card p-4 shadow-print-sm">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cobalt uppercase">
          Gerar lição do dia · {project.name}
        </p>
        <p className="mt-1 text-[13px] text-ink-soft">
          Gera a lição completa (objetivos, controle lexical, gramática contrastiva, diálogo 31+, conversação, missão,
          Anki, PDF e Wikipedia no idioma estudado) direto no app, sem abrir o chat. Dias com aula oficial no Drive priorizam sempre o
          material original do chat.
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
            className="w-20 rounded-lg border-2 border-ink/30 bg-paper px-2 py-1.5 font-mono text-[13px] text-ink"
          />
          <button
            onClick={() => setDay(Math.min(prog.currentDay, TOTAL_DAYS))}
            className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase"
          >
            Dia atual ({Math.min(prog.currentDay, TOTAL_DAYS)})
          </button>
          <button
            onClick={() => setGenerated(day)}
            className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-mustard bg-mustard px-4 py-1.5 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
          >
            <Icon name="play" size={13} strokeWidth={2.2} />
            Gerar lição
          </button>
        </div>
      </div>

      {lesson && (
        <article className="rounded-xl border-2 border-ink/25 bg-card p-4 shadow-print-sm" data-testid="generated-lesson">
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-soft uppercase">
            Dia {String(lesson.day).padStart(3, "0")}/090 · Ilha {lesson.island} · {lesson.stageLabel} · {lesson.cefr} ·{" "}
            {lesson.source === "official"
              ? `★ Oficial do Drive (${lesson.driveFolder ?? project.name})`
              : "Gerada pelo app"}
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold">
            {lesson.title} ({lesson.titlePt})
          </h2>
          <p className="mt-1 text-[13px]">
            {lesson.locationLabel} ·{" "}
            <a href={lesson.wikiUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline">
              {wikiLabel(lesson.wikiUrl, lesson.lang)}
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

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">
            Gramática Contrastiva ({lesson.lang.toUpperCase()} ↔ PT-BR)
          </h3>
          {lesson.grammarRules.map((g) => (
            <div key={g.title} className="mt-1.5 text-[13px]">
              <p className="font-semibold">{g.title}</p>
              <p className="text-ink-soft">{g.summary}</p>
            </div>
          ))}
          {lesson.contrastiveTable && lesson.contrastiveTable.length > 0 && (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-ink/20 font-mono text-[10px] uppercase">
                    <th className="py-1 pr-2">Aspecto</th>
                    <th className="pr-2">PT-BR</th>
                    <th className="pr-2">{lesson.lang.toUpperCase()}</th>
                    <th>Armadilha / Regra</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.contrastiveTable.map((row, ri) => (
                    <tr key={ri} className="border-b border-ink/10">
                      <td className="py-1 pr-2 font-semibold">{row.aspect}</td>
                      <td className="pr-2 text-ink-soft">{row.ptBr}</td>
                      <td className="pr-2 font-semibold">{row.target}</td>
                      <td className="text-ink-soft">{row.trap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {lesson.interferenceTip && (
            <p className="mt-2 rounded-md border border-mustard/40 bg-mustard/10 px-2.5 py-1.5 text-[12px] text-ink">
              <strong>Interferência PT-BR:</strong> {lesson.interferenceTip}
            </p>
          )}

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Diálogo — {lesson.dialogueTitle}</h3>
          <ul className="space-y-0.5 text-[13px]">
            {lesson.dialogue.map((d, i) => (
              <li key={i}>
                <strong>{d.speaker}:</strong> {d.target} <em className="text-ink-soft">— {d.pt}</em>
              </li>
            ))}
          </ul>

          <h3 className="mt-4 font-mono text-[11px] font-bold uppercase">Conversação (5 turnos · no Caderno)</h3>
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
              className="btn-press rounded-lg border-2 border-bus bg-bus px-3.5 py-2 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
            >
              Abrir aula
            </button>
            <button
              onClick={handleDownloadPdf}
              className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-mustard bg-mustard px-3.5 py-2 font-mono text-[11px] font-bold text-paper uppercase shadow-print-sm"
            >
              <Icon name="download" size={13} strokeWidth={2.3} />
              {lesson.pdfPath ? "Baixar PDF Oficial" : "Baixar PDF (A4)"}
            </button>
            <button
              onClick={() => onOpenWorkbook(lesson.day)}
              className="btn-press rounded-lg border-2 border-teal/60 bg-paper px-3.5 py-2 font-mono text-[11px] font-bold text-teal uppercase shadow-print-sm"
            >
              Abrir Caderno (Ex., Listening, Conversação & Copybook)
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
