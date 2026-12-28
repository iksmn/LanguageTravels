#!/usr/bin/env python3
"""Injeta uma página editorial A4 dedicada de Gramática Contrastiva (<ID> ↔ PT-BR)
em todos os 20 PDFs oficiais em public/pdfs/<lang>/*.pdf.

- Fonte única de verdade: lê os dados reais das aulas oficiais diretamente de
  src/data/driveLessons.ts (que já hidrata contrastiveGrammar.ts) via Bun.
- Renderização vetorial A4 via Playwright/Chromium com suporte total Unicode
  (latim, AFI, cirílico, hanzi/pinyin, grego, árabe, persa).
- 100% idempotente: remove automaticamente qualquer página anterior contendo o
  marcador de rodapé de Gramática Contrastiva antes de reinserir.

Uso:
  /opt/pyenv/versions/3.12.16/bin/python3 scripts/inject_contrastive_grammar_pdfs.py
"""
from __future__ import annotations

import html
import json
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
FOOTER_MARKER = "Odisséia de idiomas • Gramática Contrastiva ("

# Página 1-based após a qual a página de Gramática Contrastiva será inserida
# em cada PDF oficial (imediatamente após léxico/gramática e antes do atlas/diálogo).
INSERT_AFTER_PAGE: dict[str, int] = {
    "de:1": 3,
    "de:2": 4,
    "de:3": 3,
    "en:1": 3,
    "en:2": 4,
    "en:3": 3,
    "en:4": 3,
    "es:1": 2,
    "es:2": 4,
    "fr:1": 2,
    "fr:2": 4,
    "fr:3": 4,
    "fr:4": 3,
    "fr:5": 3,
    "it:1": 2,
    "it:2": 2,  # Logo após 4. Vocabolario Novo e antes de 5. Atlante Geografico Reale
    "it:3": 2,  # Logo após 3. Reforço & 4. Vocabolario Novo e antes de 5. Dialogo 003
    "ru:1": 7,
    "ru:2": 6,
    "zh:1": 7,
    "zh:2": 7,
}

THEME_BY_LANG: dict[str, dict[str, str]] = {
    "it": {"primary": "#114b3c", "accent": "#b45309", "soft": "#f3f8f6", "border": "#c5ddd5", "label": "Italiano (IT)"},
    "fr": {"primary": "#1d3557", "accent": "#b91c1c", "soft": "#f3f6fb", "border": "#cbd5e1", "label": "Francês (FR)"},
    "de": {"primary": "#1e293b", "accent": "#b45309", "soft": "#f8fafc", "border": "#cbd5e1", "label": "Alemão (DE)"},
    "en": {"primary": "#0f294a", "accent": "#9f1239", "soft": "#f4f7fb", "border": "#cbd5e1", "label": "Inglês (EN)"},
    "es": {"primary": "#7f1d1d", "accent": "#b45309", "soft": "#fdf6f6", "border": "#e7c9c9", "label": "Espanhol (ES)"},
    "ru": {"primary": "#1e3a5f", "accent": "#991b1b", "soft": "#f4f7fb", "border": "#cbd5e1", "label": "Russo (RU)"},
    "zh": {"primary": "#8b1e24", "accent": "#0f766e", "soft": "#fdf6f6", "border": "#e5c8ca", "label": "Mandarim (ZH)"},
}


def load_official_lessons() -> list[dict]:
    js = r"""
import { listDriveLessonsForLang } from "./src/data/driveLessons";
const langs = ["de", "en", "es", "fr", "it", "ru", "zh"];
const out = [];
for (const lang of langs) {
  for (const l of listDriveLessonsForLang(lang)) {
    if (l.pdfPath) out.push(l);
  }
}
console.log(JSON.stringify(out));
"""
    proc = subprocess.run(
        ["/usr/local/bun/bin/bun", "-e", js],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


def esc(s: str) -> str:
    return html.escape(str(s or ""), quote=True)


def render_page_html(lesson: dict) -> str:
    lang = lesson["lang"]
    code = lang.upper()
    theme = THEME_BY_LANG.get(lang, THEME_BY_LANG["fr"])
    rules = lesson.get("grammarRules") or []
    rows = lesson.get("contrastiveTable") or []
    tip = lesson.get("interferenceTip") or ""

    # Ajusta densidade tipográfica se houver mais regras para garantir 1 página A4 exata
    compact = len(rules) >= 3 or sum(len(r.get("summary", "")) for r in rules) > 700
    body_fs = "9.6px" if compact else "10.4px"
    cell_pad = "4.5px 6px" if compact else "5.5px 7px"

    rules_html = []
    for r in rules:
        exs = r.get("examples") or []
        ex_list = "".join(f"<li>{esc(e)}</li>" for e in exs[:3])
        rules_html.append(
            f"""
            <div class="rule-card">
              <div class="rule-title">{esc(r.get("title", ""))}</div>
              <p class="rule-summary">{esc(r.get("summary", ""))}</p>
              {f'<ul class="rule-examples">{ex_list}</ul>' if ex_list else ''}
            </div>
            """
        )

    rows_html = "".join(
        f"""
        <tr>
          <td class="col-aspect">{esc(row.get("aspect", ""))}</td>
          <td class="col-pt">{esc(row.get("ptBr", ""))}</td>
          <td class="col-target">{esc(row.get("target", ""))}</td>
          <td class="col-trap">{esc(row.get("trap", ""))}</td>
        </tr>
        """
        for row in rows
    )

    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @page {{ size: A4; margin: 11mm 12mm 11mm 12mm; }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    font-family: "Liberation Sans", "DejaVu Sans", "Noto Sans CJK SC", "FreeSans", sans-serif;
    color: #111827;
    font-size: {body_fs};
    line-height: 1.42;
  }}
  .page {{
    display: flex;
    flex-direction: column;
    min-height: 271mm;
  }}
  .top-bar {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.5px;
    color: #4b5563;
    border-bottom: 1px solid {theme["border"]};
    padding-bottom: 4px;
    margin-bottom: 9px;
    text-transform: uppercase;
    letter-spacing: .07em;
  }}
  .hero {{
    background: {theme["primary"]};
    color: #ffffff;
    border-radius: 7px;
    padding: 10px 14px;
    margin-bottom: 10px;
  }}
  .hero-kicker {{
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: .16em;
    text-transform: uppercase;
    opacity: .88;
    margin-bottom: 3px;
  }}
  .hero-title {{
    font-size: 16px;
    font-weight: 800;
    margin: 0;
    line-height: 1.18;
  }}
  .hero-sub {{
    font-size: 9.5px;
    opacity: .92;
    margin-top: 3px;
  }}
  .section-head {{
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10.5px;
    font-weight: 800;
    color: {theme["primary"]};
    text-transform: uppercase;
    letter-spacing: .08em;
    border-left: 3.5px solid {theme["accent"]};
    padding-left: 7px;
    margin: 9px 0 6px;
  }}
  .rules-grid {{
    display: flex;
    flex-direction: column;
    gap: 6px;
  }}
  .rule-card {{
    background: {theme["soft"]};
    border: 1px solid {theme["border"]};
    border-left: 3.5px solid {theme["primary"]};
    border-radius: 0 5px 5px 0;
    padding: 7px 10px;
  }}
  .rule-title {{
    font-weight: 800;
    font-size: 10.6px;
    color: {theme["primary"]};
    margin-bottom: 2px;
  }}
  .rule-summary {{
    margin: 0;
    color: #1f2937;
  }}
  .rule-examples {{
    margin: 4px 0 0;
    padding-left: 16px;
    color: #111827;
    font-weight: 600;
  }}
  .rule-examples li {{
    margin: 1.5px 0;
  }}
  table {{
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
    font-size: {body_fs};
  }}
  th {{
    background: {theme["primary"]};
    color: #ffffff;
    text-align: left;
    padding: {cell_pad};
    font-weight: 700;
    font-size: 9.2px;
    border: 1px solid {theme["primary"]};
  }}
  td {{
    padding: {cell_pad};
    border: 1px solid {theme["border"]};
    vertical-align: top;
  }}
  tbody tr:nth-child(even) {{
    background: {theme["soft"]};
  }}
  .col-aspect {{ width: 19%; font-weight: 700; color: {theme["primary"]}; }}
  .col-pt {{ width: 22%; color: #374151; }}
  .col-target {{ width: 25%; font-weight: 700; color: #111827; }}
  .col-trap {{ width: 34%; color: #1f2937; }}
  .alert {{
    margin-top: 9px;
    background: #fffbeb;
    border: 1px solid #f59e0b;
    border-left: 4px solid {theme["accent"]};
    border-radius: 0 5px 5px 0;
    padding: 7px 10px;
    color: #78350f;
  }}
  .alert strong {{
    color: #92400e;
    text-transform: uppercase;
    font-size: 8.8px;
    letter-spacing: .08em;
    display: block;
    margin-bottom: 2px;
  }}
  .footer {{
    margin-top: auto;
    padding-top: 8px;
    border-top: 1px solid {theme["border"]};
    display: flex;
    justify-content: space-between;
    font-size: 8.3px;
    color: #6b7280;
  }}
</style>
</head>
<body>
  <div class="page">
    <div class="top-bar">
      <span>{esc(theme["label"])} · Ilha {lesson["island"]:02d} · Dia {lesson["day"]:03d} ({esc(lesson["cefr"])})</span>
      <span>Seção Obrigatória · Gramática Contrastiva</span>
    </div>

    <div class="hero">
      <div class="hero-kicker">Gramática Contrastiva ({esc(code)} ↔ PT-BR)</div>
      <h1 class="hero-title">{esc(lesson["title"])} — {esc(lesson["titlePt"])}</h1>
      <div class="hero-sub">Comparação estrutural direta entre Português Brasileiro e {esc(theme["label"])} · {esc(lesson["locationLabel"])}</div>
    </div>

    <div class="section-head">1. Regras Contrastivas e Pontos-Chave da Aula</div>
    <div class="rules-grid">
      {"".join(rules_html)}
    </div>

    <div class="section-head">2. Quadro Comparativo · Português (PT-BR) × {esc(theme["label"])}</div>
    <table>
      <thead>
        <tr>
          <th>Aspecto</th>
          <th>Português (PT-BR)</th>
          <th>{esc(theme["label"])}</th>
          <th>Armadilha / Regra</th>
        </tr>
      </thead>
      <tbody>
        {rows_html}
      </tbody>
    </table>

    {f'<div class="alert"><strong>Atenção — Interferência Crítica PT-BR → {esc(code)}</strong>{esc(tip)}</div>' if tip else ''}

    <div class="footer">
      <span>{FOOTER_MARKER}{esc(code)} ↔ PT-BR)</span>
      <span>Dia {lesson["day"]:03d} · Ilha {lesson["island"]:02d} · {esc(lesson["stageLabel"])}</span>
    </div>
  </div>
</body>
</html>"""


def main() -> None:
    lessons = load_official_lessons()
    print(f"Loaded {len(lessons)} official lessons with PDF paths.")

    with tempfile.TemporaryDirectory() as tmpdir, sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        for lesson in lessons:
            key = f'{lesson["lang"]}:{lesson["day"]}'
            rel_pdf = lesson["pdfPath"].lstrip("/")
            pdf_path = PUBLIC_DIR / rel_pdf
            if not pdf_path.exists():
                raise FileNotFoundError(f"Missing PDF: {pdf_path}")

            html_doc = render_page_html(lesson)
            out_single = Path(tmpdir) / f"{lesson['lang']}_{lesson['day']:03d}_contrastive.pdf"
            page.set_content(html_doc, wait_until="load")
            page.pdf(
                path=str(out_single),
                format="A4",
                print_background=True,
                margin={"top": "0mm", "right": "0mm", "bottom": "0mm", "left": "0mm"},
            )

            injected_reader = PdfReader(str(out_single))
            if len(injected_reader.pages) != 1:
                raise RuntimeError(
                    f"Contrastive page for {key} overflowed to {len(injected_reader.pages)} pages!"
                )

            orig_reader = PdfReader(str(pdf_path))
            clean_pages = []
            for pg in orig_reader.pages:
                txt = pg.extract_text() or ""
                if FOOTER_MARKER in txt:
                    continue
                clean_pages.append(pg)

            insert_after = INSERT_AFTER_PAGE.get(key, min(2, len(clean_pages)))
            insert_idx = max(0, min(insert_after, len(clean_pages)))

            writer = PdfWriter()
            for i, pg in enumerate(clean_pages):
                if i == insert_idx:
                    writer.add_page(injected_reader.pages[0])
                writer.add_page(pg)
            if insert_idx >= len(clean_pages):
                writer.add_page(injected_reader.pages[0])

            # Preserva metadados originais
            if orig_reader.metadata:
                meta = {k: str(v) for k, v in orig_reader.metadata.items() if isinstance(k, str) and v is not None}
                writer.add_metadata(meta)

            tmp_merged = Path(tmpdir) / f"{lesson['lang']}_{lesson['day']:03d}_merged.pdf"
            with tmp_merged.open("wb") as fh:
                writer.write(fh)
            pdf_path.write_bytes(tmp_merged.read_bytes())

            print(
                f"OK {key:6s} | {pdf_path.name:50s} | {len(clean_pages)}p -> {len(clean_pages)+1}p (inserted at p{insert_idx+1})"
            )

        browser.close()

    print("ALL_20_PDFS_INJECTED_OK")


if __name__ == "__main__":
    main()
