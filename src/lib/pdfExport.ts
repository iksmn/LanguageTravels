/**
 * Download de PDF das aulas oficiais (binário original sincronizado do Google Drive,
 * enriquecido com a página dedicada de Gramática Contrastiva <ID> ↔ PT-BR) e
 * exportação A4 limpa em PDF para todas as aulas geradas nos 11 idiomas (suporte
 * completo Unicode + RTL: latim, grego, cirílico, hanzi, kana, árabe e persa).
 */
import type { DriveOfficialLesson } from "../data/driveLessons";
import { getContrastiveForLesson, getLangContrastLabel } from "../data/contrastiveGrammar";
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
 * Monta o documento HTML A4 pronto para impressão/Salvar como PDF com
 * Gramática Contrastiva (<ID> ↔ PT-BR) completa para qualquer um dos 11 idiomas.
 */
export function buildLessonPrintHtml(lesson: DriveOfficialLesson): string {
  const rtl = lesson.lang === "ar" || lesson.lang === "fa";
  const targetDir = rtl ? ' dir="rtl"' : "";
  const idCode = lesson.lang.toUpperCase();
  const langLabel = getLangContrastLabel(lesson.lang);
  const fallbackContrast = getContrastiveForLesson(lesson.lang, lesson.day, lesson.island);
  const contrastiveRows = lesson.contrastiveTable?.length
    ? lesson.contrastiveTable
    : fallbackContrast.rows;
  const interferenceTip = lesson.interferenceTip || fallbackContrast.interferenceTip;
  const grammarRules = lesson.grammarRules?.length
    ? lesson.grammarRules
    : fallbackContrast.extraRules ?? [];

  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8" />
<title>${escapeHtml(lesson.title)} — Dia ${String(lesson.day).padStart(3, "0")}</title>
<style>
  @page { size: A4; margin: 15mm; }
  body { font-family: system-ui, -apple-system, "Segoe UI", "DejaVu Sans", "Noto Sans CJK SC", sans-serif; color: #0f172a; line-height: 1.5; max-width: 760px; margin: 0 auto; padding: 12px 16px 32px; }
  .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #0f172a; color: #f8fafc; padding: 10px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 12.5px; }
  .toolbar button { background: #38bdf8; color: #0b1120; border: none; border-radius: 6px; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: 12px; }
  @media print { .no-print { display: none !important; } body { padding: 0; } }
  h1 { font-size: 20px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 12.5px; text-transform: uppercase; letter-spacing: .09em; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #1e3a8a; color: #1e3a8a; break-after: avoid; }
  h3 { font-size: 13px; margin: 10px 0 4px; color: #0f172a; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-top: 6px; page-break-inside: auto; }
  tr { break-inside: avoid; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; }
  th { background: #e2e8f0; color: #0f172a; font-weight: 700; }
  .contrast-table th { background: #1e3a8a; color: #ffffff; border-color: #1e3a8a; }
  .contrast-table td:nth-child(3) { font-weight: 600; color: #0f172a; }
  ul, ol { margin: 5px 0; padding-left: 18px; font-size: 12px; }
  .box { background: #f8fafc; border-left: 3.5px solid #2563eb; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; border-radius: 0 6px 6px 0; padding: 8px 11px; margin: 8px 0; font-size: 12px; break-inside: avoid; }
  .alert { background: #fffbeb; border-left: 3.5px solid #d97706; border-top: 1px solid #fde68a; border-right: 1px solid #fde68a; border-bottom: 1px solid #fde68a; border-radius: 0 6px 6px 0; padding: 8px 11px; margin: 10px 0; font-size: 12px; color: #78350f; break-inside: avoid; }
  .badge { display: inline-block; background: #dbeafe; color: #1e3a8a; font-weight: 700; font-size: 10px; padding: 2px 7px; border-radius: 999px; letter-spacing: .06em; text-transform: uppercase; margin-bottom: 4px; }
</style></head><body>
  <div class="toolbar no-print">
    <span><strong>Odisséia de idiomas · A4 PDF</strong> — ${escapeHtml(langLabel)} · Dia ${String(lesson.day).padStart(3, "0")}</span>
    <button type="button" onclick="window.print()">Salvar como PDF / Imprimir</button>
  </div>
  <span class="badge">${escapeHtml(langLabel)} · Ilha ${String(lesson.island).padStart(2, "0")} · Dia ${String(lesson.day).padStart(3, "0")}/090 · ${escapeHtml(lesson.cefr)}</span>
  <h1>${escapeHtml(lesson.title)} — ${escapeHtml(lesson.titlePt)}</h1>
  <div class="meta">${escapeHtml(lesson.stageLabel)} · Local: ${escapeHtml(lesson.locationLabel)}<br/>
  ${escapeHtml(wikiLabel(lesson.wikiUrl, lesson.lang))}: ${escapeHtml(lesson.wikiUrl)}</div>
  ${lesson.expressionOfDay ? `<div class="box"><strong>Expressão do dia:</strong> <span${targetDir}>${escapeHtml(lesson.expressionOfDay.target)}</span> — <em>${escapeHtml(lesson.expressionOfDay.pt)}</em></div>` : ""}

  <h2>1. Objetivos da Aula</h2>
  <ul>${lesson.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>

  <h2>2. Controle Lexical</h2>
  <div class="meta">${escapeHtml(lesson.lexicalSource)}</div>
  <table><thead><tr><th>Lema</th><th>Classe</th><th>PT-BR</th><th>Rank</th></tr></thead><tbody>
  ${lesson.lexicalAudit.map((r) => `<tr><td><strong${targetDir}>${escapeHtml(r.lemma)}</strong></td><td>${escapeHtml(r.pos)}</td><td>${escapeHtml(r.pt)}</td><td>${escapeHtml(r.rank)}</td></tr>`).join("")}
  </tbody></table>

  <h2>3. Gramática Contrastiva (${escapeHtml(idCode)} ↔ PT-BR)</h2>
  ${grammarRules.map((g) => `<div class="box"><strong>${escapeHtml(g.title)}</strong><br/>${escapeHtml(g.summary)}${g.examples.length ? `<ul>${g.examples.map((e) => `<li${targetDir}>${escapeHtml(e)}</li>`).join("")}</ul>` : ""}</div>`).join("")}
  ${contrastiveRows.length ? `<h3>Quadro Comparativo: Português (PT-BR) × ${escapeHtml(langLabel)}</h3>
  <table class="contrast-table"><thead><tr><th>Aspecto</th><th>Português (PT-BR)</th><th>${escapeHtml(langLabel)}</th><th>Armadilha / Regra</th></tr></thead><tbody>
  ${contrastiveRows.map((row) => `<tr><td><strong>${escapeHtml(row.aspect)}</strong></td><td>${escapeHtml(row.ptBr)}</td><td${targetDir}>${escapeHtml(row.target)}</td><td>${escapeHtml(row.trap)}</td></tr>`).join("")}
  </tbody></table>` : ""}
  ${interferenceTip ? `<div class="alert"><strong>Atenção — Interferência PT-BR → ${escapeHtml(idCode)}:</strong> ${escapeHtml(interferenceTip)}</div>` : ""}

  <h2>4. Diálogo — ${escapeHtml(lesson.dialogueTitle)}</h2>
  <div class="meta">${escapeHtml(lesson.dialogueContext)}</div>
  <ul>${lesson.dialogue.map((d) => `<li><strong>${escapeHtml(d.speaker)}:</strong> <span${targetDir}>${escapeHtml(d.target)}</span>${d.reading ? ` (${escapeHtml(d.reading)})` : ""} — <em>${escapeHtml(d.pt)}</em></li>`).join("")}</ul>

  <h2>5. Conversação Diária (5 turnos)</h2>
  <ol>${lesson.conversation.map((c) => `<li><strong>${escapeHtml(c.speaker)}:</strong> <span${targetDir}>${escapeHtml(c.question)}</span> <em>(${escapeHtml(c.ptHint)})</em></li>`).join("")}</ol>

  <h2>6. Missão do Dia</h2>
  <ul>${lesson.missionChecklist.map((m) => `<li>☐ ${escapeHtml(m)}</li>`).join("")}</ul>
  <script>window.addEventListener("load", function(){ setTimeout(function(){ window.print(); }, 300); });</script>
</body></html>`;
}

/**
 * Baixa o PDF oficial da pasta do idioma no Drive (servido em /pdfs/<lang>/...).
 * Para aulas sem binário oficial no Drive, abre versão A4 via Blob URL pronta para Salvar como PDF.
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

  const html = buildLessonPrintHtml(lesson);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const w = window.open(blobUrl, "_blank");
  if (!w) {
    // Fallback se popup estiver bloqueado: baixa o HTML A4 imprimível diretamente
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = officialPdfFilename(lesson).replace(/\.pdf$/i, ".html");
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  return "print-pdf";
}
