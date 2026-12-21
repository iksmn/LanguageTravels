/**
 * Download de PDF das aulas oficiais (binário original sincronizado do Google Drive)
 * e impressão/exportação A4 limpa em PDF para aulas geradas pelo app (suporte completo Unicode:
 * latim, cirílico, hanzi, kana, árabe e persa).
 */
import type { DriveOfficialLesson } from "../data/driveLessons";
import { wikiLabel } from "./wiki";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Retorna o nome do arquivo PDF oficial quando disponível. */
export function officialPdfFilename(lesson: Pick<DriveOfficialLesson, "pdfPath" | "lang" | "day">): string {
  if (lesson.pdfPath) {
    const parts = lesson.pdfPath.split("/");
    const last = parts[parts.length - 1];
    if (last) return last;
  }
  return `${lesson.lang}_day${String(lesson.day).padStart(3, "0")}.pdf`;
}

/**
 * Baixa o PDF oficial da pasta do idioma no Drive (servido em /pdfs/<lang>/...).
 * Para aulas sem binário oficial no Drive, abre versão A4 pronta para Salvar como PDF.
 */
export async function downloadLessonPdf(lesson: DriveOfficialLesson): Promise<"official-pdf" | "print-pdf"> {
  if (lesson.pdfPath) {
    const filename = officialPdfFilename(lesson);
    const a = document.createElement("a");
    a.href = `${lesson.pdfPath}?download=1`;
    a.download = filename;
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return "official-pdf";
  }

  // Fallback A4 limpo (suporte total a cirílico, hanzi, árabe, etc.)
  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8" />
<title>${escapeHtml(lesson.title)} — Dia ${String(lesson.day).padStart(3, "0")}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; line-height: 1.5; max-width: 740px; margin: 0 auto; }
  h1 { font-size: 20px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; margin: 18px 0 6px; padding-bottom: 4px; border-bottom: 1.5px solid #cbd5e1; color: #1e3a8a; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 6px; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
  th { background: #f1f5f9; }
  ul, ol { margin: 6px 0; padding-left: 18px; font-size: 12.5px; }
  .box { background: #f8fafc; border-left: 3px solid #2563eb; padding: 8px 10px; margin: 8px 0; font-size: 12.5px; }
</style></head><body>
  <h1>${escapeHtml(lesson.title)} — ${escapeHtml(lesson.titlePt)}</h1>
  <div class="meta">Dia ${String(lesson.day).padStart(3, "0")}/090 · Ilha ${lesson.island} · ${escapeHtml(lesson.stageLabel)} · ${escapeHtml(lesson.cefr)}<br/>
  Local: ${escapeHtml(lesson.locationLabel)} · ${escapeHtml(wikiLabel(lesson.wikiUrl, lesson.lang))}: ${escapeHtml(lesson.wikiUrl)}</div>
  ${lesson.expressionOfDay ? `<div class="box"><strong>Expressão do dia:</strong> ${escapeHtml(lesson.expressionOfDay.target)} — <em>${escapeHtml(lesson.expressionOfDay.pt)}</em></div>` : ""}
  <h2>Objetivos</h2>
  <ul>${lesson.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>
  <h2>Controle Lexical</h2>
  <div class="meta">${escapeHtml(lesson.lexicalSource)}</div>
  <table><thead><tr><th>Lema</th><th>Classe</th><th>PT-BR</th><th>Rank</th></tr></thead><tbody>
  ${lesson.lexicalAudit.map((r) => `<tr><td><strong>${escapeHtml(r.lemma)}</strong></td><td>${escapeHtml(r.pos)}</td><td>${escapeHtml(r.pt)}</td><td>${escapeHtml(r.rank)}</td></tr>`).join("")}
  </tbody></table>
  <h2>Gramática Contrastiva</h2>
  ${lesson.grammarRules.map((g) => `<div class="box"><strong>${escapeHtml(g.title)}</strong><br/>${escapeHtml(g.summary)}<ul>${g.examples.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul></div>`).join("")}
  <h2>Diálogo — ${escapeHtml(lesson.dialogueTitle)}</h2>
  <div class="meta">${escapeHtml(lesson.dialogueContext)}</div>
  <ul>${lesson.dialogue.map((d) => `<li><strong>${escapeHtml(d.speaker)}:</strong> ${escapeHtml(d.target)}${d.reading ? ` (${escapeHtml(d.reading)})` : ""} — <em>${escapeHtml(d.pt)}</em></li>`).join("")}</ul>
  <h2>Conversação Diária (5 turnos)</h2>
  <ol>${lesson.conversation.map((c) => `<li><strong>${escapeHtml(c.speaker)}:</strong> ${escapeHtml(c.question)} <em>(${escapeHtml(c.ptHint)})</em></li>`).join("")}</ol>
  <h2>Missão do Dia</h2>
  <ul>${lesson.missionChecklist.map((m) => `<li>☐ ${escapeHtml(m)}</li>`).join("")}</ul>
</body></html>`;

  const w = window.open("", "_blank", "noopener,noreferrer");
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  }
  return "print-pdf";
}
