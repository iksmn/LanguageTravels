import type { LangCode } from "../data/curriculum";
import { getOdysseyProject } from "../data/odyssey";
import type { LangProgress } from "../hooks/useProgress";

function yamlEsc(value: string): string {
  return JSON.stringify(value);
}

/**
 * Gera o Boletim YAML oficial (`sync_caderno_interativo`) conforme a Seção 5 de
 * Language_Odyssey_Interactive_UI_Spec_LLM.md para sincronização transparente
 * entre o navegador (localStorage) e qualquer sessão/tutor LLM, incluindo
 * unidades objetivas, Listening, Copybook, Produções Escritas e Conversação Diária.
 */
export function buildSyncYamlReport(
  lang: LangCode,
  progress: LangProgress,
  currentIsland: number,
  pendingUnitLabels: string[],
): string {
  const project = getOdysseyProject(lang);
  const closedList = Object.values(progress.workbook.closedUnits).sort((a, b) =>
    a.day !== b.day ? a.day - b.day : a.unitId.localeCompare(b.unitId),
  );
  const activeErrors = progress.workbook.errorQueue.filter((e) => !e.practicedInDay);
  const essays = Object.values(progress.workbook.essays);
  const closedConversations = closedList.filter((u) => u.unitId.endsWith("_conversation"));

  const lines: string[] = [
    "sync_caderno_interativo:",
    `  projeto: ${yamlEsc(project.projectTitle)}`,
    `  idioma_alvo: ${yamlEsc(project.iso)}`,
    `  ilha_atual: ${currentIsland}`,
    `  gerado_em: ${yamlEsc(new Date().toISOString().slice(0, 10))}`,
  ];

  if (closedList.length === 0) {
    lines.push("  unidades_fechadas: []");
  } else {
    lines.push("  unidades_fechadas:");
    for (const u of closedList) {
      const dayLabel = `${project.dayWord} ${String(u.day).padStart(3, "0")}`;
      lines.push(
        `    - ${u.unitId}: { day: ${yamlEsc(dayLabel)}, score: "${u.score}/${u.maxScore}", status: "closed", date: "${u.date}" }`,
      );
    }
  }

  if (pendingUnitLabels.length === 0) {
    lines.push("  pendencias_restantes: []");
  } else {
    lines.push("  pendencias_restantes:");
    for (const label of pendingUnitLabels) {
      lines.push(`    - ${yamlEsc(label)}`);
    }
  }

  if (activeErrors.length === 0) {
    lines.push("  fila_erros_para_proxima_aula: []");
  } else {
    lines.push("  fila_erros_para_proxima_aula:");
    for (const err of activeErrors) {
      lines.push(`    - lesson: ${yamlEsc(err.lesson)}`);
      lines.push(`      item: ${yamlEsc(err.itemId)}`);
      lines.push(`      student_answer: ${yamlEsc(err.studentAnswer)}`);
      lines.push(`      expected: ${yamlEsc(err.expected)}`);
      lines.push(`      rule: ${yamlEsc(err.rule)}`);
    }
  }

  if (essays.length === 0) {
    lines.push("  producoes_escritas: {}");
  } else {
    lines.push("  producoes_escritas:");
    for (const es of essays) {
      lines.push(`    ${es.itemId}: |`);
      for (const l of es.text.split("\n")) {
        lines.push(`      ${l}`);
      }
    }
  }

  if (closedConversations.length === 0) {
    lines.push("  conversacao_diaria: {}");
  } else {
    lines.push("  conversacao_diaria:");
    for (const conv of closedConversations) {
      lines.push(`    ${conv.unitId}:`);
      for (const [itemId, ans] of Object.entries(conv.answers)) {
        lines.push(`      ${itemId}: ${yamlEsc(ans)}`);
      }
    }
  }

  return lines.join("\n") + "\n";
}
