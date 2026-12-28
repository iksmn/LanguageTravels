/**
 * Gerador determinístico (100% offline) de lições no formato oficial.
 * Garante que TODOS os 90 dias × 10 idiomas exponham a mesma estrutura:
 * objetivos, controle lexical, gramática contrastiva, diálogo 31+,
 * Ex. 1–5, conversação de 5 turnos, missão, Anki CSV (;) e Wikipedia no idioma estudado (fallback EN).
 * Lições oficiais do Drive têm prioridade; as demais são derivadas do currículo.
 */
import type { LangCode } from "../data/curriculum";
import { getDriveLesson, type DriveOfficialLesson } from "../data/driveLessons";
import { getContrastiveForLesson } from "../data/contrastiveGrammar";
import { resolveSpeaker } from "../data/content";
import { getIslandGeo } from "../data/geo";
import { wikiLabel } from "./wiki";
import { getOdysseyProject } from "../data/odyssey";
import { getDayInfo, getDayPairs } from "./engine";

export type LessonSource = "official" | "generated";
export type AnyLesson = DriveOfficialLesson & { source: LessonSource };

function speakerLabel(name: string): string {
  const ch = resolveSpeaker(name);
  return ch ? `${ch.name.split(" ")[0]} (${ch.age})` : name;
}

export function generateLesson(lang: LangCode, day: number): AnyLesson {
  const info = getDayInfo(day, lang);
  const project = getOdysseyProject(lang);
  const geo = getIslandGeo(lang, info.island);
  const wk = info.weekData;
  const pairs = getDayPairs(day, lang);
  const idPrefix = project.idPrefix;
  const range = info.cardRange ? ` (${info.cardRange.label})` : "";
  const contrastive = getContrastiveForLesson(lang, info.day, info.island);

  const lexSrc = pairs.length > 0
    ? pairs.map((p) => ({ lemma: p.target, pos: p.id, pt: p.pt, rank: "não verificado", note: p.note }))
    : wk.vocab.slice(0, 8).map((v) => ({ lemma: v.fr, pos: "vocab", pt: v.pt, rank: "não verificado", note: v.ipa || undefined }));

  const dialogue = wk.dialogue.map((d) => ({
    speaker: d.who === "you" ? "Você" : speakerLabel(d.speaker ?? wk.localName),
    target: d.fr,
    pt: d.pt,
    reading: d.py,
  }));

  const convSrc = pairs.length >= 3
    ? pairs.slice(0, 5).map((p) => ({ q: p.target, pt: p.pt, f: p.id }))
    : wk.dialogue.slice(0, 5).map((d) => ({ q: d.fr, pt: d.pt, f: info.blueprint.grammarPt }));
  const localSpeaker = speakerLabel(wk.localName);

  const expr = pairs[0] ?? null;

  return {
    source: "generated",
    lang,
    day: info.day,
    island: info.island,
    title: `${geo.landmark} — ${wk.title}`,
    titlePt: info.blueprint.themePt,
    stageLabel: info.stage.label,
    cefr: project.cefrGoal,
    locationLabel: `${geo.landmark} — ${geo.city}`,
    wikiUrl: geo.wikiUrl,
    expressionOfDay: expr ? { target: expr.target, pt: expr.pt } : undefined,
    objectives: [
      `Dominar os pares oficiais do dia${range} em contexto de ${geo.city}.`,
      `Aplicar o foco gramatical: ${info.blueprint.grammarPt}.`,
      `Ler e reencenar o diálogo 31+ de ${geo.landmark} com áudio nativo.`,
      `Conversar 5 turnos (até 10 min) e fechar o Caderno Interativo com 100%.`,
    ],
    lexicalSource: `Pares oficiais ${idPrefix}${range} — posição de frequência ainda não verificada (consultar Controle Lexical no chat do idioma).`,
    lexicalAudit: lexSrc,
    grammarRules: [
      {
        title: `Foco da Ilha ${String(info.island).padStart(2, "0")}: ${info.blueprint.grammarPt}`,
        summary: wk.tip,
        examples: lexSrc.slice(0, 3).map((r) => `${r.lemma} — ${r.pt}`),
      },
      ...(contrastive.extraRules ?? []),
    ],
    contrastiveTable: contrastive.rows,
    interferenceTip: contrastive.interferenceTip,
    dialogueTitle: wk.title,
    dialogueContext: wk.story,
    dialogue,
    units: [
      { id: `g${day}_ex1`, kind: "mcq", title: "Ex. 1 · Gramática & Uso", subtitle: info.blueprint.grammarPt, items: [] },
      { id: `g${day}_ex2`, kind: "text", title: "Ex. 2 · Tradução Ativa", subtitle: "PT-BR → idioma-alvo", items: [] },
      { id: `g${day}_ex3`, kind: "text", title: "Ex. 3 · Aplicação & Expansão", subtitle: "Frases em contexto", items: [] },
      { id: `g${day}_ex4`, kind: "reading", title: "Ex. 4 · Leitura do Diálogo", subtitle: geo.landmark, items: [] },
      { id: `g${day}_ex5`, kind: "essay", title: "Ex. 5 · Produção Escrita", subtitle: "Texto livre guiado", items: [] },
    ],
    conversation: convSrc.map((c) => ({ speaker: localSpeaker, question: c.q, ptHint: c.pt, focus: c.f })),
    missionChecklist: [
      `Baixar e importar o arquivo Anki CSV (;) desta aula${range}.`,
      `Ler os pares oficiais e o diálogo de ${geo.city} em voz alta com áudio nativo.`,
      `Resolver as unidades Ex. 1–5 do Caderno Interativo (trava 100%) e revisar o Bloco R.`,
      `Completar os 5 turnos de Conversação Diária e exportar o Boletim YAML se desejar.`,
      `Abrir a página da ${wikiLabel(geo.wikiUrl, lang)} sobre ${geo.landmark}: ${geo.wikiUrl}`,
    ],
  };
}

/** Lição oficial do Drive quando existir; senão, gerada pelo currículo. */
export function getLesson(lang: LangCode, day: number): AnyLesson {
  const official = getDriveLesson(lang, day);
  return official ? { ...official, source: "official" } : generateLesson(lang, day);
}

export function lessonToMarkdown(l: AnyLesson): string {
  const L: string[] = [];
  L.push(`# ${l.title} (${l.titlePt})`, "");
  L.push(`**Dia ${l.day} · Ilha ${l.island} · ${l.stageLabel} · ${l.cefr}**  `);
  L.push(`Local: ${l.locationLabel} — [${wikiLabel(l.wikiUrl, l.lang)}](${l.wikiUrl})`, "");
  L.push("## Objetivos", ...l.objectives.map((o) => `- ${o}`), "");
  if (l.expressionOfDay) L.push("## Expressão do dia", `> ${l.expressionOfDay.target} — ${l.expressionOfDay.pt}`, "");
  L.push("## Controle Lexical", l.lexicalSource, "", "| Lema | Classe | PT-BR | Rank |", "|---|---|---|---|");
  for (const r of l.lexicalAudit) L.push(`| ${r.lemma} | ${r.pos} | ${r.pt} | ${r.rank} |`);
  L.push("", `## Gramática Contrastiva (${l.lang.toUpperCase()} ↔ PT-BR)`);
  for (const g of l.grammarRules) L.push(`### ${g.title}`, g.summary, ...g.examples.map((e) => `- ${e}`), "");
  if (l.contrastiveTable?.length) {
    L.push("### Quadro Contrastivo (PT-BR ↔ Idioma-alvo)", "| Aspecto | Português (PT-BR) | Idioma-alvo | Armadilha / Regra |", "|---|---|---|---|");
    for (const row of l.contrastiveTable) {
      L.push(`| ${row.aspect} | ${row.ptBr} | ${row.target} | ${row.trap} |`);
    }
    L.push("");
  }
  if (l.interferenceTip) L.push(`> **Atenção (Interferência PT-BR):** ${l.interferenceTip}`, "");
  L.push(`## Diálogo — ${l.dialogueTitle}`, `_${l.dialogueContext}_`, "");
  for (const d of l.dialogue) L.push(`- **${d.speaker}:** ${d.target} — _${d.pt}_`);
  L.push("", "## Conversação Diária (5 turnos)");
  l.conversation.forEach((c, i) => L.push(`${i + 1}. **${c.speaker}:** ${c.question} (${c.ptHint})`));
  L.push("", "## Missão", ...l.missionChecklist.map((m) => `- [ ] ${m}`), "");
  return L.join("\n");
}
