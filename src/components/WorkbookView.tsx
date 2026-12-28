import { useMemo, useRef, useState } from "react";
import type { LangCode } from "../data/curriculum";
import { activeLang, isRtl, islandTag, localizeNames } from "../data/content";
import { getOdysseyProject } from "../data/odyssey";
import { getDriveLesson, listDriveLessonsForLang } from "../data/driveLessons";
import { downloadLessonPdf } from "../lib/pdfExport";
import { getLesson } from "../lib/lessonGenerator";
import { speak } from "../lib/speech";
import {
  countWordsForLang,
  evaluateConversationTurn,
  evaluateEssayAnswer,
  evaluateTextAnswer,
} from "../lib/evaluator";
import {
  DAYS_PER_ISLAND,
  getDayInfo,
  getDayPairs,
  ISLANDS_TOTAL,
  sessionQuestions,
} from "../lib/engine";
import {
  applyNextLetterHint,
  evaluateDictation,
  getCopybookLinesForDay,
  getLessonListeningSentences,
  getQuickCharsForLang,
  normalizeDictationChar,
  stripDictationDiacritics,
} from "../lib/listening";
import { saveFile } from "../lib/save";
import { buildSyncYamlReport } from "../lib/yamlReport";
import type {
  ClosedUnitRecord,
  ErrorQueueItem,
  UseProgressReturn,
  WrittenProductionRecord,
} from "../hooks/useProgress";
import { Icon } from "./Icons";
import { useToast } from "./Toasts";

export type UnitKind =
  | "reinforcement"
  | "mcq"
  | "text"
  | "reading"
  | "essay"
  | "listening"
  | "conversation"
  | "copybook";

export interface WorkbookItem {
  id: string;
  prompt: string;
  speaker?: string;
  hint?: string;
  options?: string[];
  correctIndex?: number;
  expectedText?: string;
  extraAccepted?: string[];
  reading?: string;
  rule: string;
  minWords?: number;
  sourceErrorId?: string;
}

export interface WorkbookUnit {
  id: string;
  day: number;
  island: number;
  kind: UnitKind;
  title: string;
  subtitle: string;
  isOfficialDrive?: boolean;
  readingPassage?: { speaker: string; target: string; pt: string }[];
  items: WorkbookItem[];
}

const NON_LATIN_LANGS = new Set<LangCode>(["zh", "ja", "ru", "fa", "ar", "el"]);

function CopyDiffStrip({ target, value }: { target: string; value: string }) {
  const cleanTarget = stripDictationDiacritics(target);
  const cleanValue = stripDictationDiacritics(value);
  return (
    <div className="mt-1.5 flex flex-wrap gap-[3px]" aria-hidden>
      {cleanTarget.split("").map((ch, i) => {
        let cls = "bg-ink/15";
        if (i < cleanValue.length) {
          const ok = normalizeDictationChar(cleanValue[i]) === normalizeDictationChar(ch);
          cls = ok ? "bg-leaf" : "bg-flame";
        }
        return <span key={i} className={`h-1.5 w-1.5 rounded-full ${cls}`} />;
      })}
    </div>
  );
}

export function buildUnitsForDay(
  day: number,
  prog: UseProgressReturn,
  langOverride?: LangCode,
): WorkbookUnit[] {
  const lang = langOverride ?? activeLang();
  const project = getOdysseyProject(lang);
  const info = getDayInfo(day, lang);
  const pairs = getDayPairs(day, lang);
  const wk = info.weekData;
  const driveLesson = getDriveLesson(lang, day);
  const fullLesson = getLesson(lang, day);
  const units: WorkbookUnit[] = [];

  // 0. Bloco R — Reforço Inédito automático sempre que houver erros de aulas anteriores na fila!
  const priorErrors = prog.progress.workbook.errorQueue.filter(
    (e) => !e.practicedInDay && e.day < day,
  );
  if (priorErrors.length > 0) {
    units.push({
      id: `d${day}_bloco_r`,
      day,
      island: info.island,
      kind: "reinforcement",
      title: `Bloco R · Reforço da Fila (${priorErrors.length})`,
      subtitle: "Erros pendentes de aulas anteriores — pratique novamente sem alterar a nota histórica.",
      items: priorErrors.slice(0, 6).map((err, i) => ({
        id: `D${day}-R${i + 1}`,
        prompt: `Reforço (${err.lesson} · ${err.itemId}): ${err.prompt}`,
        hint: `Regra-alvo: ${err.rule}`,
        expectedText: err.expected,
        rule: err.rule,
        sourceErrorId: err.id,
      })),
    });
  }

  // 1..N. Exercícios estruturados da aula (Oficiais do Drive quando disponíveis, ou gerados pelo currículo)
  if (driveLesson) {
    const passage = driveLesson.dialogue.map((line) => ({
      speaker: line.speaker,
      target: line.target,
      pt: line.pt,
    }));
    for (const u of driveLesson.units) {
      units.push({
        id: u.id,
        day: driveLesson.day,
        island: driveLesson.island,
        kind: u.kind,
        title: u.title,
        subtitle: u.subtitle,
        isOfficialDrive: true,
        readingPassage: u.kind === "reading" ? passage : undefined,
        items: u.items.map((it) => ({
          id: it.id,
          prompt: it.prompt,
          hint: it.hint,
          options: it.options,
          correctIndex: it.correctIndex,
          expectedText: it.expectedText,
          extraAccepted: it.extraAccepted,
          reading: it.reading,
          rule: it.rule,
          minWords: it.minWords,
        })),
      });
    }
  } else {
    // 1. Unidade MCQ — Gramática & Uso (ou Avaliação Final no Dia 90)
    const quizItems: WorkbookItem[] =
      !info.isFinalExam && wk.quiz.length > 0
        ? wk.quiz.map((q, idx) => ({
            id: `D${day}-G${idx + 1}`,
            prompt: q.q,
            options: q.options,
            correctIndex: q.a,
            rule: q.why,
          }))
        : sessionQuestions(info, day * 31 + 7)
            .slice(0, info.isFinalExam ? 10 : 5)
            .map((q, idx) => ({
              id: `D${day}-G${idx + 1}`,
              prompt: q.prompt,
              options: q.options,
              correctIndex: q.a,
              rule: q.why ?? `Forma esperada: ${q.options[q.a]}.`,
            }));

    units.push({
      id: `d${day}_grammar`,
      day,
      island: info.island,
      kind: "mcq",
      title: info.isFinalExam
        ? `Ex. 1 · Avaliação Final do Ciclo (${quizItems.length})`
        : `Ex. 1 · Gramática & Uso (${quizItems.length})`,
      subtitle: `${islandTag(info.island)} · ${info.blueprint.grammarPt}`,
      items: quizItems,
    });

    // 2. Unidade Texto — Tradução Ativa PT-BR -> Idioma-alvo (Ex. 2)
    const textSource =
      pairs.length > 0
        ? pairs.slice(0, 5)
        : wk.vocab.slice(0, 5).map((v, idx) => ({
            id: `${project.idPrefix}-R${idx + 1}`,
            target: v.fr,
            pt: v.pt,
            reading: v.ipa || undefined,
            note: `Vocabulário essencial da ${islandTag(info.island)}.`,
          }));

    units.push({
      id: `d${day}_translation`,
      day,
      island: info.island,
      kind: "text",
      title: `Ex. 2 · Tradução Ativa PT-BR → ${project.idPrefix} (${textSource.length})`,
      subtitle: "Digite no idioma-alvo. Variantes naturais válidas recebem pontuação integral (+1).",
      items: textSource.map((p, idx) => ({
        id: `D${day}-T${idx + 1}`,
        prompt: `Traduza para ${project.name.toLowerCase()}: “${p.pt}”`,
        hint: p.id ? `Referência oficial ${p.id}` : undefined,
        expectedText: p.target,
        reading: p.reading,
        rule: p.note ?? `Referência oficial: «${p.target}».`,
      })),
    });

    // 3. Unidade Texto — Transformação & Fixação Lexical (Ex. 3)
    const extraPairs =
      pairs.length > 5
        ? pairs.slice(5, 8)
        : wk.vocab.slice(5, 8).map((v, idx) => ({
            id: `${project.idPrefix}-X${idx + 1}`,
            target: v.fr,
            pt: v.pt,
            reading: v.ipa || undefined,
            note: `Expressão complementar da ${islandTag(info.island)}.`,
          }));
    if (extraPairs.length > 0) {
      units.push({
        id: `d${day}_transform`,
        day,
        island: info.island,
        kind: "text",
        title: `Ex. 3 · Aplicação & Expansão (${extraPairs.length})`,
        subtitle: "Escreva a frase completa em contexto comunicativo sem consulta.",
        items: extraPairs.map((p, idx) => ({
          id: `D${day}-X${idx + 1}`,
          prompt: `Como você expressa em ${project.name.toLowerCase()}: “${p.pt}”?`,
          hint: p.id ? `Par oficial ${p.id}` : undefined,
          expectedText: p.target,
          reading: p.reading,
          rule: p.note ?? `Estrutura-alvo: «${p.target}».`,
        })),
      });
    }

    // 4. Unidade Reading — Compreensão do Diálogo da Ilha (Ex. 4)
    if (wk.dialogue.length >= 2) {
      const passage = wk.dialogue.slice(0, 6).map((d) => ({
        speaker: d.who === "you" ? "Você" : (d.speaker ?? wk.localName),
        target: d.fr,
        pt: d.pt,
      }));
      const readQs: WorkbookItem[] = passage.slice(0, 3).map((line, idx) => {
        const distractors = passage
          .filter((_, j) => j !== idx)
          .map((x) => x.pt)
          .slice(0, 2);
        const opts = [line.pt, ...distractors, "Nenhuma das alternativas no diálogo"];
        const rot = (day + idx) % opts.length;
        const rotated = [...opts.slice(rot), ...opts.slice(0, rot)];
        return {
          id: `D${day}-L${idx + 1}`,
          prompt: `No diálogo acima, o que significa a fala «${line.target}»?`,
          options: rotated,
          correctIndex: rotated.indexOf(line.pt),
          rule: `Tradução contextual no diálogo: “${line.pt}”.`,
        };
      });
      units.push({
        id: `d${day}_reading`,
        day,
        island: info.island,
        kind: "reading",
        title: `Ex. 4 · Leitura & Diálogo (${readQs.length})`,
        subtitle: `${localizeNames(wk.title)} — ${wk.city}`,
        readingPassage: passage,
        items: readQs,
      });
    }

    // 5. Unidade Essay — Produção Escrita (Ex. 5 sem consulta)
    const minWords = project.cefrStart === "B1" ? 30 : 12;
    units.push({
      id: `d${day}_essay`,
      day,
      island: info.island,
      kind: "essay",
      title: `Ex. 5 · Produção Escrita`,
      subtitle: `Escrita ativa em ${project.name.toLowerCase()} (mín. ${minWords} ${lang === "zh" || lang === "ja" ? "caracteres/palavras" : "palavras"}).`,
      items: [
        {
          id: `D${day}-W1`,
          prompt: `Escreva um pequeno parágrafo em ${project.name.toLowerCase()} sobre o tema da ${islandTag(info.island)} (${info.blueprint.themePt}), usando pelo menos 2 estruturas vistas hoje.`,
          hint: `Meta: mínimo ${minWords} ${lang === "zh" || lang === "ja" ? "caracteres/palavras" : "palavras"} para destravar a conferência.`,
          rule: "Avaliação estrutural imediata no navegador + revisão estilística via Boletim YAML.",
          minWords,
        },
      ],
    });
  }

  // Atividade Exclusiva 1 — Listening & Ditado ao Vivo da Aula (estilo Clozemaster · todos os 10 idiomas)
  const listenSentences = getLessonListeningSentences(lang, day, 6);
  if (listenSentences.length > 0) {
    units.push({
      id: `d${day}_listening`,
      day,
      island: info.island,
      kind: "listening",
      title: `Listening · Ditado da Aula (${listenSentences.length})`,
      subtitle:
        "Ouça o áudio exclusivo desta aula e digite o que ouviu (letras verdes = acerto, vermelhas = erro).",
      isOfficialDrive: Boolean(driveLesson),
      items: listenSentences.map((s, idx) => ({
        id: `D${day}-LS${idx + 1}`,
        prompt: `Áudio ${idx + 1}${s.speaker ? ` · ${s.speaker}` : ""}`,
        speaker: s.speaker,
        hint: s.pt,
        expectedText: s.target,
        reading: s.reading,
        rule: `Frase original do áudio: «${s.target}» — “${s.pt}”.`,
      })),
    });
  }

  // Atividade Exclusiva 2 — Conversação Diária (5 turnos · até 10 min · todos os 10 idiomas)
  if (fullLesson.conversation.length > 0) {
    units.push({
      id: `d${day}_conversation`,
      day,
      island: info.island,
      kind: "conversation",
      title: `Conversação Diária (5 turnos · até 10 min)`,
      subtitle: `Ouça cada pergunta e escreva sua resposta pessoal em ${project.name.toLowerCase()}.`,
      isOfficialDrive: Boolean(driveLesson),
      items: fullLesson.conversation.map((q, idx) => ({
        id: `D${day}-CV${idx + 1}`,
        prompt: q.question,
        speaker: q.speaker,
        hint: `PT-BR: ${q.ptHint} · Foco: ${q.focus}`,
        rule: `Turno ${idx + 1}/5 (${q.speaker}) — Foco: ${q.focus}. Revisão pragmática completa via Boletim YAML.`,
      })),
    });
  }

  // Atividade Exclusiva 3 — Copybook (Caderno de Transcrição Manual · todos os 10 idiomas)
  const copyLines = getCopybookLinesForDay(lang, day);
  if (copyLines.length > 0) {
    units.push({
      id: `d${day}_copybook`,
      day,
      island: info.island,
      kind: "copybook",
      title: `Copybook · Transcrição (${copyLines.length})`,
      subtitle: "Transcreva cada frase modelo respeitando ortografia, acentos e pontuação.",
      isOfficialDrive: Boolean(driveLesson),
      items: copyLines.map((line) => ({
        id: line.id,
        prompt: line.target,
        hint: line.pt,
        expectedText: line.target,
        reading: line.reading,
        rule: `Modelo de transcrição: «${line.target}» — “${line.pt}”.`,
      })),
    });
  }

  return units;
}

export function WorkbookView({
  prog,
  initialDay,
  initialUnitKind,
  compact = false,
}: {
  prog: UseProgressReturn;
  initialDay?: number;
  initialUnitKind?: UnitKind;
  compact?: boolean;
}) {
  const toast = useToast();
  const lang = activeLang();
  const rtl = isRtl(lang);
  const project = getOdysseyProject(lang);
  const driveLessons = listDriveLessonsForLang(lang);
  const quickChars = getQuickCharsForLang(lang);

  const defaultDay = initialDay ?? Math.min(prog.currentDay, 90);
  const [selectedDay, setSelectedDay] = useState<number>(defaultDay);
  const activeDriveLesson = getDriveLesson(lang, selectedDay);
  const units = useMemo(() => buildUnitsForDay(selectedDay, prog, lang), [selectedDay, prog, lang]);

  const [activeUnitId, setActiveUnitId] = useState<string>(() => {
    if (initialUnitKind) {
      const found = units.find((u) => u.kind === initialUnitKind);
      if (found) return found.id;
    }
    return units[0]?.id ?? "";
  });
  const activeUnit = units.find((u) => u.id === activeUnitId) ?? units[0];

  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [showYamlPanel, setShowYamlPanel] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [showActivityHints, setShowActivityHints] = useState(false);
  const [showReadingHints, setShowReadingHints] = useState(false);
  const activeInputRef = useRef<{
    itemId: string;
    el: HTMLInputElement | HTMLTextAreaElement | null;
  }>({
    itemId: "",
    el: null,
  });

  const selectDay = (nextD: number) => {
    setSelectedDay(nextD);
    setShowAnswerKey(false);
    const nextUnits = buildUnitsForDay(nextD, prog, lang);
    setActiveUnitId(nextUnits[0]?.id ?? "");
  };

  const selectUnit = (unitId: string) => {
    setActiveUnitId(unitId);
    setShowAnswerKey(false);
  };

  const closedMap = prog.progress.workbook.closedUnits;
  const closedRecord = activeUnit ? closedMap[activeUnit.id] : undefined;
  const isClosed = Boolean(closedRecord);

  // KPIs globais em tempo real (Módulo 4 da Spec)
  const allClosed = Object.values(closedMap);
  const totalEarned = allClosed.reduce((s, u) => s + u.score, 0);
  const totalPossible = allClosed.reduce((s, u) => s + u.maxScore, 0);
  const officialPct = totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0;

  const dayClosedCount = units.filter((u) => Boolean(closedMap[u.id])).length;
  const dayPendingUnits = units.filter((u) => !closedMap[u.id]);
  const activeErrors = prog.progress.workbook.errorQueue.filter((e) => !e.practicedInDay);

  const unitDraft = activeUnit ? (drafts[activeUnit.id] ?? {}) : {};

  const getItemValue = (unit: WorkbookUnit, item: WorkbookItem, idx: number): string => {
    if (closedMap[unit.id]) {
      return closedMap[unit.id].answers[item.id] ?? "";
    }
    const dVal = drafts[unit.id]?.[item.id];
    if (dVal !== undefined) return dVal;
    if (unit.kind === "conversation") {
      return prog.progress.conversationNotes[`${unit.day}:${idx}`] ?? "";
    }
    return "";
  };

  // Cálculo da trava absoluta 100% (Regra 1 da Spec)
  const filledStatus = useMemo(() => {
    if (!activeUnit) return { filled: 0, total: 0, ready: false };
    let filled = 0;
    activeUnit.items.forEach((item, idx) => {
      const val = getItemValue(activeUnit, item, idx);
      if (activeUnit.kind === "essay") {
        const min = item.minWords ?? 12;
        if (countWordsForLang(val, lang) >= min) filled++;
      } else if (activeUnit.kind === "conversation") {
        const minLen = lang === "zh" || lang === "ja" ? 1 : 2;
        if (val.trim().length >= minLen) filled++;
      } else if (item.options) {
        if (val !== "") filled++;
      } else {
        if (val.trim().length > 0) filled++;
      }
    });
    return {
      filled,
      total: activeUnit.items.length,
      ready: activeUnit.items.length > 0 && filled === activeUnit.items.length,
    };
  }, [activeUnit, drafts, closedMap, prog.progress.conversationNotes, lang]);

  const setField = (itemId: string, value: string, convIdx?: number) => {
    if (!activeUnit || isClosed) return;
    setDrafts((prev) => ({
      ...prev,
      [activeUnit.id]: { ...(prev[activeUnit.id] ?? {}), [itemId]: value },
    }));
    if (activeUnit.kind === "conversation" && convIdx !== undefined) {
      prog.saveConversationNote(activeUnit.day, convIdx, value);
    }
  };

  const insertSpecialChar = (ch: string) => {
    if (!activeUnit || isClosed) return;
    const targetId =
      activeInputRef.current.itemId || activeUnit.items.find((it) => !it.options)?.id;
    if (!targetId) return;
    const idx = activeUnit.items.findIndex((it) => it.id === targetId);
    const current = idx >= 0 ? getItemValue(activeUnit, activeUnit.items[idx], idx) : "";
    setField(targetId, current + ch, idx >= 0 ? idx : undefined);
    activeInputRef.current.el?.focus();
  };

  const handleGradeUnit = () => {
    if (!activeUnit || isClosed || !filledStatus.ready) return;

    const answers: Record<string, string> = {};
    const results: ClosedUnitRecord["results"] = {};
    const newErrors: ErrorQueueItem[] = [];
    const practicedErrorIds: string[] = [];
    let score = 0;
    let essayRecord: WrittenProductionRecord | undefined;
    const today = new Date().toISOString().slice(0, 10);
    const lessonLabel = `${project.dayWord} ${String(activeUnit.day).padStart(3, "0")}`;

    activeUnit.items.forEach((item, idx) => {
      const raw = getItemValue(activeUnit, item, idx);
      answers[item.id] = raw;

      if (activeUnit.kind === "essay") {
        const outcome = evaluateEssayAnswer(raw, item.minWords ?? 12, lang);
        score += outcome.points;
        results[item.id] = {
          status: outcome.status,
          expected: outcome.expected,
          explanation: outcome.explanation,
          interferenceWarning: outcome.interferenceWarning,
        };
        essayRecord = {
          itemId: item.id,
          day: activeUnit.day,
          island: activeUnit.island,
          prompt: item.prompt,
          text: raw.trim(),
          wordCount: countWordsForLang(raw, lang),
          date: today,
        };
      } else if (activeUnit.kind === "conversation") {
        const outcome = evaluateConversationTurn(raw, lang, item.rule);
        score += outcome.points;
        results[item.id] = {
          status: outcome.status,
          expected: outcome.expected,
          explanation: outcome.explanation,
          interferenceWarning: outcome.interferenceWarning,
        };
        prog.saveConversationNote(activeUnit.day, idx, raw.trim());
      } else if (item.options && item.correctIndex !== undefined) {
        const picked = Number(raw);
        const correct = picked === item.correctIndex;
        const expectedOpt = item.options[item.correctIndex];
        const studentOpt = item.options[picked] ?? raw;
        if (correct) {
          score += 1;
          results[item.id] = {
            status: "exact",
            expected: expectedOpt,
            explanation: `${project.praiseExact} ${item.rule}`,
          };
        } else {
          results[item.id] = {
            status: "wrong",
            expected: expectedOpt,
            explanation: item.rule,
          };
          newErrors.push({
            id: `${activeUnit.id}:${item.id}`,
            lesson: lessonLabel,
            day: activeUnit.day,
            island: activeUnit.island,
            itemId: item.id,
            prompt: item.prompt,
            studentAnswer: studentOpt,
            expected: expectedOpt,
            rule: item.rule,
          });
        }
      } else if (item.expectedText) {
        const dictCheck =
          activeUnit.kind === "listening" || activeUnit.kind === "copybook"
            ? evaluateDictation(raw, item.expectedText)
            : null;
        const outcome =
          dictCheck && dictCheck.isComplete
            ? {
                status: "exact" as const,
                points: 1,
                expected: item.expectedText,
                explanation: `${project.praiseExact} ${item.rule}`,
                interferenceWarning: undefined,
              }
            : evaluateTextAnswer(
                raw,
                item.expectedText,
                lang,
                item.rule,
                item.reading,
                item.extraAccepted ?? [],
              );
        score += outcome.points;
        results[item.id] = {
          status: outcome.status,
          expected: outcome.expected,
          explanation: outcome.explanation,
          interferenceWarning: outcome.interferenceWarning,
        };
        if (outcome.status === "wrong") {
          const errPrompt =
            activeUnit.kind === "listening"
              ? `Ditado de escuta — traduza/escreva: “${item.hint ?? item.prompt}”`
              : activeUnit.kind === "copybook"
                ? `Copybook — transcreva: “${item.hint ?? item.expectedText}”`
                : item.prompt;
          newErrors.push({
            id: `${activeUnit.id}:${item.id}`,
            lesson: lessonLabel,
            day: activeUnit.day,
            island: activeUnit.island,
            itemId: item.id,
            prompt: errPrompt,
            studentAnswer: raw.trim(),
            expected: item.expectedText,
            rule: item.rule,
          });
        } else if (item.sourceErrorId) {
          practicedErrorIds.push(item.sourceErrorId);
        }
      }
    });

    const record: ClosedUnitRecord = {
      unitId: activeUnit.id,
      title: activeUnit.title,
      day: activeUnit.day,
      island: activeUnit.island,
      score,
      maxScore: activeUnit.items.length,
      date: today,
      answers,
      results,
    };

    const willFinishAllDayUnits =
      dayPendingUnits.length === 1 && dayPendingUnits[0].id === activeUnit.id;

    prog.closeWorkbookUnit(record, newErrors, essayRecord, practicedErrorIds);
    if (activeUnit.kind === "copybook") {
      prog.completeCopy(activeUnit.day, 0);
    }
    if (willFinishAllDayUnits) {
      const prevScore = units
        .filter((u) => u.id !== activeUnit.id && closedMap[u.id])
        .reduce((acc, u) => acc + closedMap[u.id].score, 0);
      const prevMax = units
        .filter((u) => u.id !== activeUnit.id && closedMap[u.id])
        .reduce((acc, u) => acc + closedMap[u.id].maxScore, 0);
      prog.completeDay(activeUnit.day, {
        score: prevScore + score,
        total: prevMax + activeUnit.items.length,
        xp: 25,
        date: today,
      });
    }

    toast(
      newErrors.length > 0
        ? `Unidade fechada: ${score}/${activeUnit.items.length}. ${newErrors.length} item(ns) enviados à fila de reforço.`
        : `Unidade fechada com perfeição: ${score}/${activeUnit.items.length}!`,
      newErrors.length > 0 ? "info" : "success",
    );
  };

  const yamlText = useMemo(
    () =>
      buildSyncYamlReport(
        lang,
        prog.progress,
        prog.currentIsland,
        dayPendingUnits.map((u) => u.title),
      ),
    [lang, prog.progress, prog.currentIsland, dayPendingUnits],
  );

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(yamlText);
      toast("Boletim YAML copiado! Cole no chat para sincronizar com o tutor.", "success");
    } catch {
      setShowYamlPanel(true);
      toast("Abra o painel YAML abaixo para copiar manualmente.", "info");
    }
  };

  const handleDownloadYaml = async () => {
    const filename = `boletim_${lang}_ilha${String(prog.currentIsland).padStart(2, "0")}_dia${String(selectedDay).padStart(3, "0")}.yaml`;
    try {
      await saveFile(filename, yamlText, "text/yaml");
      toast(`Boletim salvo em ${filename}`, "success");
    } catch {
      /* cancelado */
    }
  };

  const nextPendingUnit =
    dayPendingUnits.find((u) => u.id !== activeUnit?.id) ?? dayPendingUnits[0];
  const needsSpecialChars =
    activeUnit &&
    ["text", "reinforcement", "essay", "listening", "conversation", "copybook"].includes(
      activeUnit.kind,
    );
  const copyModelFont =
    lang === "zh" || lang === "ja" || rtl || lang === "ru" ? "font-sans" : "font-hand";

  return (
    <div className="flex flex-col gap-5">
      {/* Cabeçalho + 4 Cartões KPI (Módulo 4 da Spec) */}
      {!compact && (
        <section className="fade-up relative overflow-hidden rounded-xl border-2 border-ink/25 bg-navy p-5 text-ink shadow-print sm:p-6">
          <div className="paper-noise pointer-events-none absolute inset-0 opacity-[0.06]" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.24em] text-mustard uppercase">
                <Icon name="pen" size={14} strokeWidth={2.2} />
                Caderno de Atividades · {project.projectTitle}
              </p>
              <h1 className="mt-1.5 font-display text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
                Exercícios, Listening da Aula, Conversação e{" "}
                <span className="text-mustard">Copybook</span>
              </h1>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
                Toda atividade que solicita resposta do estudante fica reunida aqui com trava 100%,
                correção imediata e reciclagem automática de erros no Bloco R.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 rounded-lg border-2 border-ink/25 bg-paper/60 px-3 py-1.5 font-mono text-[11px]">
                <span className="text-ink-soft uppercase">Aula:</span>
                <select
                  value={selectedDay}
                  onChange={(e) => selectDay(Number(e.target.value))}
                  className="bg-transparent font-bold text-ink outline-none"
                >
                  {Array.from({ length: ISLANDS_TOTAL * DAYS_PER_ISLAND }, (_, i) => i + 1).map(
                    (d) => {
                      const di = getDayInfo(d, lang);
                      const hasDrive = Boolean(getDriveLesson(lang, d));
                      return (
                        <option key={d} value={d} className="bg-card text-ink">
                          {hasDrive ? "★ " : ""}
                          {project.dayWord} {String(d).padStart(3, "0")} · {islandTag(di.island)} (
                          {di.stage.label})
                          {hasDrive ? " · Drive" : ""}
                        </option>
                      );
                    },
                  )}
                </select>
              </label>
              <button
                onClick={() => void downloadLessonPdf(activeDriveLesson ?? getLesson(lang, selectedDay))}
                className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-bus/70 bg-bus px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
                title={activeDriveLesson?.pdfPath ? "Baixar PDF oficial da pasta do Drive" : "Exportar aula em PDF (A4) com Gramática Contrastiva"}
              >
                <Icon name="download" size={13} strokeWidth={2.4} />
                {activeDriveLesson?.pdfPath ? "Baixar PDF Oficial" : "Baixar PDF (A4)"}
              </button>
              <button
                onClick={handleCopyYaml}
                className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-mustard bg-mustard px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
              >
                <Icon name="download" size={13} strokeWidth={2.4} />
                Copiar Boletim (YAML)
              </button>
            </div>
          </div>

          {driveLessons.length > 0 && (
            <div className="relative mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-mustard/40 bg-paper/40 px-3 py-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-mustard uppercase">
                ★ Aulas Oficiais do Drive:
              </span>
              {driveLessons.map((dl) => {
                const active = selectedDay === dl.day;
                return (
                  <button
                    key={`${dl.lang}:${dl.day}`}
                    type="button"
                    onClick={() => selectDay(dl.day)}
                    className={`btn-press rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-bold transition-colors ${
                      active
                        ? "border-mustard bg-mustard text-paper"
                        : "border-ink/25 bg-card/80 text-ink hover:border-bus hover:text-bus"
                    }`}
                  >
                    ★ {project.dayWord} {String(dl.day).padStart(3, "0")} — {dl.title}
                  </button>
                );
              })}
            </div>
          )}

          {/* 4 KPIs obrigatórios */}
          <div className="relative mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-lg border-2 border-paper/20 bg-paper/10 p-3">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-ink-soft uppercase">
                Pontuação Oficial
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-mustard">
                {totalEarned}/{totalPossible}
                <span className="ml-1.5 font-mono text-[12px] text-ink">({officialPct}%)</span>
              </p>
            </div>
            <div className="rounded-lg border-2 border-paper/20 bg-paper/10 p-3">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-ink-soft uppercase">
                Unidades Fechadas (Aula {selectedDay})
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-leaf">
                {dayClosedCount}/{units.length}
              </p>
            </div>
            <div className="rounded-lg border-2 border-paper/20 bg-paper/10 p-3">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-ink-soft uppercase">
                Pendências da Aula Atual
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink">
                {dayPendingUnits.length}
              </p>
            </div>
            <div className="rounded-lg border-2 border-paper/20 bg-paper/10 p-3">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-ink-soft uppercase">
                Fila de Revisão → {project.dayWord}{" "}
                {String(Math.min(selectedDay + 1, 90)).padStart(3, "0")}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-bus">
                {activeErrors.length} {activeErrors.length === 1 ? "erro" : "erros"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Layout 2 colunas: Navegação & Fila de Erros | Workspace da Unidade */}
      <div className={`grid gap-5 ${compact ? "grid-cols-1" : "lg:grid-cols-[310px_1fr]"}`}>
        {/* Coluna Esquerda */}
        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border-2 border-ink/20 bg-card p-4 shadow-print-sm">
            <h2 className="font-mono text-[10.5px] font-bold tracking-[0.18em] text-ink-soft uppercase">
              Atividades — {project.dayWord} {String(selectedDay).padStart(3, "0")}
              {activeDriveLesson ? " · ★ Drive" : ""}
            </h2>
            <div className="mt-2.5 flex flex-col gap-1.5" data-testid="workbook-unit-list">
              {units.map((u) => {
                const rec = closedMap[u.id];
                const isSel = activeUnit?.id === u.id;
                const errCount = rec ? rec.maxScore - rec.score : 0;
                return (
                  <button
                    key={u.id}
                    data-unit-kind={u.kind}
                    onClick={() => selectUnit(u.id)}
                    className={`btn-press flex items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left transition-all ${
                      isSel
                        ? "border-bus bg-bus text-paper shadow-print-sm"
                        : rec
                          ? "border-leaf/40 bg-leaf/8 text-ink"
                          : "border-ink/15 bg-paper text-ink hover:border-ink/50"
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate font-display text-[13px] font-bold">
                      {u.title}
                    </span>
                    {rec ? (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold ${
                          isSel ? "bg-leaf text-card" : "bg-leaf/15 text-leaf"
                        }`}
                      >
                        {rec.score}/{rec.maxScore} ✓{errCount > 0 ? ` · ${errCount}✗` : ""}
                      </span>
                    ) : (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                          isSel ? "bg-mustard text-paper" : "bg-mustard/20 text-ink-soft"
                        }`}
                      >
                        Pendente
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fila Viva: Erros p/ Nova Prática */}
          <div className="rounded-xl border-2 border-ink/20 bg-card p-4 shadow-print-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-bus uppercase">
                Erros p/ Nova Prática ({activeErrors.length})
              </h2>
              <button
                onClick={() => setShowYamlPanel((s) => !s)}
                className="font-mono text-[10px] font-bold text-cobalt underline"
              >
                {showYamlPanel ? "Ocultar YAML" : "Ver YAML"}
              </button>
            </div>
            {activeErrors.length === 0 ? (
              <p className="mt-2 text-[12px] text-ink-soft">
                Nenhum erro pendente na fila. Quando houver um erro em qualquer atividade, ele
                aparecerá aqui e gerará o Bloco R da aula seguinte.
              </p>
            ) : (
              <ul className="mt-2.5 flex flex-col gap-2">
                {activeErrors.slice(0, 8).map((err) => (
                  <li
                    key={err.id}
                    className="rounded-lg border border-bus/30 bg-bus/6 p-2.5 text-[11.5px]"
                  >
                    <p className="font-mono text-[9.5px] font-bold text-bus uppercase">
                      {err.lesson} · {err.itemId}
                    </p>
                    <p className="mt-0.5 text-ink-soft">
                      Sua resposta: <span className="line-through">{err.studentAnswer}</span>
                    </p>
                    <p className="font-semibold text-leaf">Correto: {err.expected}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Coluna Direita: Workspace da Unidade */}
        {activeUnit && (
          <section
            className="flex flex-col gap-4 rounded-xl border-2 border-ink/20 bg-card p-5 shadow-print-sm"
            data-testid={`workbook-workspace-${activeUnit.kind}`}
          >
            <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink/10 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-soft uppercase">
                    {islandTag(activeUnit.island)} · {activeUnit.subtitle}
                  </p>
                  {activeUnit.isOfficialDrive && (
                    <span className="rounded-full border border-mustard bg-mustard/20 px-2 py-0.5 font-mono text-[9px] font-bold text-ink uppercase">
                      ★ Material Oficial do Drive
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 font-display text-xl font-extrabold tracking-tight">
                  {activeUnit.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(activeUnit.kind === "listening" ||
                  activeUnit.kind === "conversation" ||
                  activeUnit.kind === "copybook") && (
                  <button
                    type="button"
                    onClick={() => setShowActivityHints((v) => !v)}
                    className="rounded-lg border border-ink/20 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold text-ink-soft uppercase hover:border-ink/50"
                  >
                    {showActivityHints ? "Ocultar PT-BR" : "Dicas PT-BR"}
                  </button>
                )}
                {(activeUnit.kind === "listening" || activeUnit.kind === "copybook") &&
                  NON_LATIN_LANGS.has(lang) && (
                    <button
                      type="button"
                      onClick={() => setShowReadingHints((v) => !v)}
                      className="rounded-lg border border-mustard/40 bg-paper px-2.5 py-1 font-mono text-[10px] font-bold text-mustard uppercase hover:border-mustard"
                    >
                      {showReadingHints
                        ? `Ocultar ${project.readingLabel}`
                        : `Dica ${project.readingLabel}`}
                    </button>
                  )}
                <span
                  className={`rounded-full border-2 px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                    isClosed
                      ? "border-leaf bg-leaf/12 text-leaf"
                      : "border-mustard bg-mustard/15 text-ink"
                  }`}
                >
                  {isClosed
                    ? `✓ Pendência Fechada (${closedRecord!.score}/${closedRecord!.maxScore})`
                    : `Pendente · ${filledStatus.filled}/${filledStatus.total}`}
                </span>
              </div>
            </header>

            {/* Barra de inserção rápida de caracteres especiais do idioma */}
            {needsSpecialChars && !isClosed && quickChars.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-ink/15 bg-paper px-3 py-2">
                <span className="mr-1 font-mono text-[9.5px] font-bold tracking-wider text-ink-soft uppercase">
                  Caracteres {project.idPrefix}:
                </span>
                {quickChars.map((ch, cIdx) => (
                  <button
                    key={`${ch}-${cIdx}`}
                    type="button"
                    onClick={() => insertSpecialChar(ch)}
                    className="btn-press rounded border border-ink/25 bg-card px-2 py-0.5 font-mono text-[12px] font-bold hover:border-ink hover:bg-mustard/20"
                  >
                    {ch === "\u200c" ? "ZWNJ" : ch}
                  </button>
                ))}
              </div>
            )}

            {/* Quadro de texto de referência para unidades de Leitura */}
            {activeUnit.readingPassage && (
              <div className="rounded-lg border-2 border-ink/15 bg-paper p-4">
                <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] text-cobalt uppercase">
                  Texto de referência — Diálogo da aula
                </p>
                <div className="mt-2 space-y-1.5">
                  {activeUnit.readingPassage.map((line, idx) => (
                    <p key={idx} className="text-[13.5px] leading-snug">
                      <strong className="font-mono text-[11px] text-cobalt uppercase">
                        {line.speaker}:
                      </strong>{" "}
                      <span className="font-display font-semibold">{line.target}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Todos os campos da unidade simultaneamente */}
            <div className="flex flex-col gap-4">
              {activeUnit.items.map((item, idx) => {
                const val = getItemValue(activeUnit, item, idx);
                const res = closedRecord?.results[item.id];
                const dictEval =
                  (activeUnit.kind === "listening" || activeUnit.kind === "copybook") &&
                  item.expectedText
                    ? evaluateDictation(val, item.expectedText)
                    : null;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border-2 p-4 transition-colors ${
                      !res
                        ? "border-ink/15 bg-paper"
                        : res.status === "wrong"
                          ? "border-bus/50 bg-bus/5"
                          : "border-leaf/50 bg-leaf/6"
                    }`}
                  >
                    {/* --- MODO 1: LISTENING · DITADO DA AULA (Clozemaster verde/vermelho) --- */}
                    {activeUnit.kind === "listening" && item.expectedText && dictEval ? (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-display text-[14.5px] font-bold">
                            <span className="mr-1.5 font-mono text-[11px] text-ink-soft">
                              {idx + 1}. [{item.id}]
                            </span>
                            {item.prompt}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => speak(item.expectedText!, project.iso, 0.95)}
                              className="btn-press flex items-center gap-1 rounded-lg border-2 border-teal bg-teal px-2.5 py-1 font-mono text-[10.5px] font-bold text-paper uppercase"
                              data-testid={`wb-listen-play-${idx}`}
                            >
                              <Icon name="volume" size={13} strokeWidth={2.3} />
                              Ouvir
                            </button>
                            <button
                              type="button"
                              onClick={() => speak(item.expectedText!, project.iso, 0.68)}
                              className="btn-press flex items-center gap-1 rounded-lg border border-teal/50 bg-card px-2 py-1 font-mono text-[10px] font-bold text-teal uppercase"
                            >
                              0.7×
                            </button>
                            {!isClosed && (
                              <button
                                type="button"
                                disabled={dictEval.isComplete}
                                onClick={() => {
                                  const next = applyNextLetterHint(val, item.expectedText!);
                                  setField(item.id, next);
                                }}
                                className="rounded-lg border border-mustard/60 bg-mustard/15 px-2 py-1 font-mono text-[10px] font-bold text-mustard uppercase disabled:opacity-35"
                              >
                                +1 letra
                              </button>
                            )}
                          </div>
                        </div>

                        {showActivityHints && item.hint && (
                          <p className="mt-1.5 text-[12px] text-ink-soft italic">
                            PT-BR: “{item.hint}”
                          </p>
                        )}
                        {showReadingHints && item.reading && (
                          <p className="mt-1 font-mono text-[11.5px] text-mustard">
                            {project.readingLabel}: {item.reading}
                          </p>
                        )}

                        <div
                          dir={rtl ? "rtl" : "ltr"}
                          data-testid={`wb-listen-feedback-${idx}`}
                          className="mt-2.5 min-h-[42px] rounded-lg border border-ink/20 bg-card px-3 py-2 font-mono text-[14.5px] leading-relaxed tracking-wide break-words"
                        >
                          {dictEval.chars.map((c, ci) => (
                            <span
                              key={ci}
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
                          {!dictEval.isComplete && (
                            <span className="text-ink/25 select-none">
                              {dictEval.remainingMask}
                            </span>
                          )}
                        </div>

                        <input
                          type="text"
                          dir={rtl ? "rtl" : "ltr"}
                          value={val}
                          disabled={isClosed}
                          onFocus={(e) => {
                            activeInputRef.current = { itemId: item.id, el: e.currentTarget };
                          }}
                          onChange={(e) => setField(item.id, e.target.value)}
                          placeholder={`Ouça o áudio ${idx + 1} e digite em ${project.name.toLowerCase()}…`}
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="off"
                          spellCheck={false}
                          data-testid={`wb-listen-input-${idx}`}
                          className={`mt-2 w-full rounded-lg border-2 bg-card px-3 py-2 font-mono text-[13.5px] text-ink outline-none transition disabled:opacity-65 ${
                            dictEval.isComplete
                              ? "border-leaf"
                              : dictEval.wrongCount > 0
                                ? "border-flame"
                                : "border-ink/25 focus:border-teal"
                          }`}
                        />
                      </div>
                    ) : activeUnit.kind === "conversation" ? (
                      /* --- MODO 2: CONVERSAÇÃO DIÁRIA (5 TURNOS · ATÉ 10 MIN) --- */
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-cobalt uppercase">
                              Turno {idx + 1}/{activeUnit.items.length} · [{item.id}]
                              {item.speaker ? ` · ${item.speaker}` : ""}
                            </p>
                            <p
                              className="mt-1 font-display text-[15px] leading-snug font-bold text-ink"
                              dir={rtl ? "rtl" : "ltr"}
                            >
                              {item.prompt}
                            </p>
                            {showActivityHints && item.hint && (
                              <p className="mt-1 text-[12px] text-ink-soft italic">{item.hint}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speak(item.prompt, project.iso, 0.95)}
                            className="btn-press flex shrink-0 items-center gap-1 rounded-lg border-2 border-bus/50 bg-card px-2.5 py-1.5 font-mono text-[10px] font-bold text-bus uppercase hover:border-bus"
                            title="Ouvir pergunta"
                          >
                            <Icon name="volume" size={13} strokeWidth={2.2} />
                            Ouvir
                          </button>
                        </div>

                        <textarea
                          rows={2}
                          dir={rtl ? "rtl" : "ltr"}
                          value={val}
                          disabled={isClosed}
                          onFocus={(e) => {
                            activeInputRef.current = { itemId: item.id, el: e.currentTarget };
                          }}
                          onChange={(e) => setField(item.id, e.target.value, idx)}
                          placeholder={`Sua resposta oral/escrita em ${project.name.toLowerCase()}…`}
                          data-testid={`wb-conv-input-${idx}`}
                          className="mt-2.5 w-full rounded-lg border-2 border-ink/25 bg-card px-3 py-2 font-sans text-[14px] text-ink outline-none focus:border-bus disabled:bg-ink/5 disabled:text-ink-soft"
                        />
                      </div>
                    ) : activeUnit.kind === "copybook" && item.expectedText && dictEval ? (
                      /* --- MODO 3: COPYBOOK · TRANSCRIÇÃO MANUAL --- */
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-ink-soft uppercase">
                              Linha {idx + 1}/{activeUnit.items.length} · [{item.id}]
                            </p>
                            {(NON_LATIN_LANGS.has(lang) ? showReadingHints : Boolean(item.reading)) &&
                              item.reading && (
                                <p className="mt-1 font-mono text-[12px] text-mustard">
                                  {project.readingLabel}: {item.reading}
                                </p>
                              )}
                            <p
                              dir={rtl ? "rtl" : "ltr"}
                              className={`mt-1 ${copyModelFont} text-[22px] leading-snug font-medium ${
                                dictEval.isComplete ? "text-leaf" : "text-cobalt"
                              }`}
                            >
                              {dictEval.isComplete && (
                                <span className="mr-1.5 inline-block align-middle">
                                  <Icon name="check" size={16} strokeWidth={3} />
                                </span>
                              )}
                              {item.expectedText}
                            </p>
                            {showActivityHints && item.hint && (
                              <p className="mt-0.5 text-[12px] text-ink-soft italic">
                                PT-BR: “{item.hint}”
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speak(item.expectedText!, project.iso, 0.95)}
                            className="btn-press grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-ink/20 bg-card text-ink-soft hover:border-cobalt hover:text-cobalt"
                            title="Ouvir frase modelo"
                          >
                            <Icon name="volume" size={14} strokeWidth={2.2} />
                          </button>
                        </div>

                        <input
                          type="text"
                          dir={rtl ? "rtl" : "ltr"}
                          value={val}
                          disabled={isClosed}
                          onFocus={(e) => {
                            activeInputRef.current = { itemId: item.id, el: e.currentTarget };
                          }}
                          onChange={(e) => setField(item.id, e.target.value)}
                          placeholder="Transcreva a frase acima com exatidão…"
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="off"
                          spellCheck={false}
                          data-testid={`wb-copy-input-${idx}`}
                          className={`mt-2.5 w-full rounded-lg border-2 bg-card px-3 py-2 font-sans text-[15px] text-ink outline-none transition disabled:opacity-65 ${
                            dictEval.isComplete
                              ? "border-leaf"
                              : dictEval.wrongCount > 0
                                ? "border-flame"
                                : "border-cobalt/50 focus:border-cobalt"
                          }`}
                        />
                        <CopyDiffStrip target={item.expectedText} value={val} />
                      </div>
                    ) : (
                      /* --- MODOS PADRÃO: MCQ, TEXTO, REFORÇO, LEITURA, REDAÇÃO --- */
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-[15px] leading-snug font-bold">
                            <span className="mr-1.5 font-mono text-[11px] text-ink-soft">
                              {idx + 1}. [{item.id}]
                            </span>
                            {item.prompt}
                          </p>
                        </div>
                        {item.hint && (
                          <p className="mt-0.5 font-mono text-[10.5px] text-ink-soft">{item.hint}</p>
                        )}

                        {/* Campo Múltipla Escolha */}
                        {item.options && (
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {item.options.map((opt, oi) => {
                              const selected = val === String(oi);
                              return (
                                <button
                                  key={`${item.id}-${oi}`}
                                  type="button"
                                  disabled={isClosed}
                                  onClick={() => setField(item.id, String(oi))}
                                  className={`btn-press rounded-lg border-2 px-3 py-2 text-left text-[13.5px] font-semibold transition-all disabled:cursor-not-allowed ${
                                    selected
                                      ? "border-bus bg-navy text-ink shadow-print-sm"
                                      : "border-ink/20 bg-card text-ink hover:border-ink/60"
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Campo Texto Aberto */}
                        {!item.options && activeUnit.kind !== "essay" && (
                          <input
                            type="text"
                            dir={rtl ? "rtl" : "ltr"}
                            value={val}
                            disabled={isClosed}
                            onFocus={(e) => {
                              activeInputRef.current = { itemId: item.id, el: e.currentTarget };
                            }}
                            onChange={(e) => setField(item.id, e.target.value)}
                            placeholder={`Digite sua resposta em ${project.name.toLowerCase()}…`}
                            className="mt-3 w-full rounded-lg border-2 border-ink/25 bg-card px-3 py-2 font-sans text-[14px] outline-none focus:border-ink disabled:bg-ink/5 disabled:text-ink-soft"
                          />
                        )}

                        {/* Campo Produção Escrita (Essay) */}
                        {activeUnit.kind === "essay" && (
                          <div className="mt-3">
                            <textarea
                              rows={4}
                              dir={rtl ? "rtl" : "ltr"}
                              value={val}
                              disabled={isClosed}
                              onFocus={(e) => {
                                activeInputRef.current = {
                                  itemId: item.id,
                                  el: e.currentTarget,
                                };
                              }}
                              onChange={(e) => setField(item.id, e.target.value)}
                              placeholder={`Escreva em ${project.name.toLowerCase()} sem consulta…`}
                              className="w-full rounded-lg border-2 border-ink/25 bg-card px-3 py-2 font-sans text-[14px] outline-none focus:border-ink disabled:bg-ink/5 disabled:text-ink-soft"
                            />
                            <p className="mt-1 font-mono text-[10.5px] font-semibold text-ink-soft">
                              Contador ao vivo:{" "}
                              <span
                                className={
                                  countWordsForLang(val, lang) >= (item.minWords ?? 12)
                                    ? "text-leaf"
                                    : "text-bus"
                                }
                              >
                                {countWordsForLang(val, lang)} / {item.minWords ?? 12}
                              </span>{" "}
                              {lang === "zh" || lang === "ja"
                                ? "caracteres/palavras"
                                : "palavras mínimas"}
                            </p>
                          </div>
                        )}
                      </>
                    )}

                    {/* Caixa de Correção Imediata (exibida logo abaixo do campo após conferência) */}
                    {res && (
                      <div className="mt-3 rounded-lg border border-ink/15 bg-card p-3 text-[12.5px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              res.status === "wrong"
                                ? "bg-bus/15 text-bus"
                                : "bg-leaf/15 text-leaf"
                            }`}
                          >
                            {res.status === "exact"
                              ? "✓ Correta (+1)"
                              : res.status === "variant"
                                ? "✓ Aceitável / Variante (+1)"
                                : res.status === "open_ok"
                                  ? "✓ Produção Registrada (+1)"
                                  : "✗ Erro (0 pt → Fila Próxima Aula)"}
                          </span>
                        </div>
                        <p className="mt-1.5 text-ink-soft">
                          <strong className="text-ink">Sua resposta:</strong>{" "}
                          {item.options ? (item.options[Number(val)] ?? val) : val}
                        </p>
                        <p className="mt-0.5 text-ink-soft">
                          <strong className="text-ink">Referência:</strong> {res.expected}
                        </p>
                        <p className="mt-1 leading-snug text-ink">{res.explanation}</p>
                        {res.interferenceWarning && (
                          <p className="mt-1.5 rounded border border-mustard/60 bg-mustard/15 px-2.5 py-1 text-[12px] font-semibold text-ink">
                            ⚠ {res.interferenceWarning}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Rodapé de Ação com Trava Absoluta 100% */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/15 pt-4">
              {!isClosed ? (
                <button
                  type="button"
                  disabled={!filledStatus.ready}
                  onClick={handleGradeUnit}
                  className="btn-press flex items-center gap-2 rounded-lg border-2 border-bus bg-bus px-5 py-2.5 font-mono text-[11.5px] font-bold tracking-wide text-paper uppercase shadow-print-sm disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Icon name="check" size={14} strokeWidth={2.6} />
                  {filledStatus.ready
                    ? "Conferir preenchidos"
                    : `Preencha todos (${filledStatus.filled}/${filledStatus.total})`}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[11px] font-bold text-leaf uppercase">
                    ✓ Unidade conferida e imutável ({closedRecord!.score}/{closedRecord!.maxScore})
                  </span>
                  {nextPendingUnit && (
                    <button
                      type="button"
                      onClick={() => selectUnit(nextPendingUnit.id)}
                      className="btn-press flex items-center gap-1.5 rounded-lg border-2 border-bus/60 bg-navy px-4 py-2 font-mono text-[11px] font-bold tracking-wide text-ink uppercase shadow-print-sm"
                    >
                      Próxima atividade pendente
                      <Icon name="arrowRight" size={13} strokeWidth={2.5} />
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnswerKey((v) => !v)}
                  className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3 py-2 font-mono text-[10.5px] font-bold uppercase hover:border-ink"
                  title="Gabarito isolado — só abra após concluir sua tentativa"
                >
                  {showAnswerKey ? "Ocultar Anexo (Gabarito)" : "Anexo: Gabarito de Referência"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyYaml}
                  className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3 py-2 font-mono text-[10.5px] font-bold uppercase hover:border-ink"
                >
                  Copiar YAML
                </button>
                <button
                  type="button"
                  onClick={handleDownloadYaml}
                  className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3 py-2 font-mono text-[10.5px] font-bold uppercase hover:border-ink"
                >
                  Baixar .yaml
                </button>
              </div>
            </footer>

            {/* Anexo Isolado — Gabarito de Referência (sempre recolhido por padrão) */}
            {showAnswerKey && (
              <div className="rounded-xl border-2 border-dashed border-ink/30 bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-cobalt uppercase">
                    Anexo Isolado — Gabarito de Referência · {activeUnit.title}
                  </p>
                  {!isClosed && (
                    <span className="rounded-full bg-mustard/25 px-2 py-0.5 font-mono text-[9.5px] font-bold text-ink">
                      Dica pedagógica: tente responder antes de consultar
                    </span>
                  )}
                </div>
                <ul className="mt-3 space-y-2 text-[12.5px]">
                  {activeUnit.items.map((item, idx) => {
                    const expected =
                      item.options && item.correctIndex !== undefined
                        ? item.options[item.correctIndex]
                        : (item.expectedText ??
                          (activeUnit.kind === "conversation"
                            ? "Resposta aberta no idioma estudado"
                            : `Produção livre (>= ${item.minWords ?? 12} palavras)`));
                    return (
                      <li key={item.id} className="rounded-lg border border-ink/15 bg-card p-2.5">
                        <p className="font-mono text-[10px] font-bold text-ink-soft">
                          {idx + 1}. [{item.id}]
                        </p>
                        <p className="mt-0.5 font-display text-[13.5px] font-bold text-leaf">
                          {expected}
                        </p>
                        {item.extraAccepted && item.extraAccepted.length > 0 && (
                          <p className="mt-0.5 text-[11.5px] text-cobalt">
                            Variantes aceitas (+1): {item.extraAccepted.join(" · ")}
                          </p>
                        )}
                        <p className="mt-0.5 text-[12px] text-ink-soft">{item.rule}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Painel de Exportação Boletim YAML */}
            {showYamlPanel && (
              <div className="rounded-lg border-2 border-bus/40 bg-navy p-4 text-ink">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-mustard uppercase">
                    Exportar Boletim YAML · sync_caderno_interativo
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyYaml}
                    className="rounded border border-bus/40 bg-card px-2 py-0.5 font-mono text-[10px] text-ink hover:border-bus"
                  >
                    Copiar
                  </button>
                </div>
                <pre className="max-h-64 overflow-auto font-mono text-[11px] leading-relaxed text-ink">
                  {yamlText}
                </pre>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
