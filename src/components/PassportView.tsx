import { useRef, useState } from "react";
import { activeLang, islandTag } from "../data/content";
import { getIslandGeo } from "../data/geo";
import { ISLAND_BLUEPRINTS, getOdysseyProject } from "../data/odyssey";
import { ISLANDS_TOTAL, TOTAL_DAYS, islandStampDay, levelTitle } from "../lib/engine";
import { buildSyncYamlReport } from "../lib/yamlReport";
import { saveFile } from "../lib/save";
import type { UseProgressReturn } from "../hooks/useProgress";
import { Icon } from "./Icons";
import { useToast } from "./Toasts";

function formatDate(iso: string) {
  try {
    return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return iso;
  }
}

export function PassportView({
  prog,
  onReset,
  onResetAll,
}: {
  prog: UseProgressReturn;
  onReset: () => void;
  onResetAll: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [confirmingAll, setConfirmingAll] = useState(false);
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const lang = activeLang();
  const project = getOdysseyProject(lang);
  const done = Object.keys(prog.progress.days).length;
  const pct = Math.round((done / TOTAL_DAYS) * 100);
  const activeErrors = prog.progress.workbook.errorQueue.filter((e) => !e.practicedInDay);

  const handleExportJson = async () => {
    try {
      await saveFile("odyssey-progresso.json", prog.exportStore(), "application/json");
      toast("Backup JSON salvo em odyssey-progresso.json", "success");
    } catch {
      /* cancelado */
    }
  };

  const handleExportYaml = async () => {
    const yaml = buildSyncYamlReport(lang, prog.progress, prog.currentIsland, []);
    try {
      await saveFile(`boletim_${lang}_ilha${String(prog.currentIsland).padStart(2, "0")}.yaml`, yaml, "text/yaml");
      toast("Boletim YAML exportado com sucesso!", "success");
    } catch {
      /* cancelado */
    }
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const ok = prog.restoreStore(text);
      toast(
        ok ? "Progresso restaurado com sucesso!" : "Arquivo inválido — use um backup JSON do aplicativo.",
        ok ? "success" : "lock",
      );
    } catch {
      toast("Não foi possível ler o arquivo.", "lock");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-5">
      {/* capa do passaporte */}
      <div className="fade-up relative overflow-hidden rounded-xl border-2 border-ink bg-navy p-6 text-paper shadow-print sm:p-7">
        <div className="paper-noise pointer-events-none absolute inset-0 opacity-[0.06]" />
        <div className="spin-slower absolute -top-24 -right-24 h-72 w-72 rounded-full border-2 border-dashed border-paper/15" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-mustard text-mustard">
            <Icon name="passport" size={30} strokeWidth={1.6} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-mustard uppercase">
              {project.passportSubtitle}
            </p>
            <h1 className="mt-1 font-display text-[26px] leading-tight font-extrabold tracking-tight sm:text-3xl">
              {project.projectTitle} · {project.cefrGoal}
            </h1>
            <p className="mt-1 text-[13px] text-paper/75">
              {done} de {TOTAL_DAYS} sessões · {prog.progress.xp.toLocaleString("pt-BR")} XP ·{" "}
              {levelTitle(prog.progress.xp)}
            </p>
            <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-paper/15">
              <div className="bar-grow h-full rounded-full bg-mustard" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-2 text-center font-mono sm:grid-cols-1 sm:gap-1.5">
            <div>
              <p className="flex items-center justify-center gap-1 text-lg font-bold text-paper sm:justify-start">
                <Icon name="flame" size={15} strokeWidth={2.2} className="text-flame" />
                {prog.progress.streak}
              </p>
              <p className="text-[9px] tracking-[0.18em] text-paper/60 uppercase">sequência</p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-lg font-bold text-paper sm:justify-start">
                <Icon name="check" size={15} strokeWidth={2.4} className="text-leaf" />
                {prog.islandStamps.length}/{ISLANDS_TOTAL}
              </p>
              <p className="text-[9px] tracking-[0.18em] text-paper/60 uppercase">ilhas</p>
            </div>
            <div>
              <p
                className={`flex items-center justify-center gap-1 text-lg font-bold sm:justify-start ${
                  prog.certificateEarned ? "text-mustard" : "text-paper/40"
                }`}
              >
                <Icon name="cap" size={15} strokeWidth={2.2} />
                {prog.certificateEarned ? project.cefrGoal : "—"}
              </p>
              <p className="text-[9px] tracking-[0.18em] text-paper/60 uppercase">diploma</p>
            </div>
          </div>
        </div>
      </div>

      {/* carimbos das 15 ilhas */}
      <div>
        <div className="mb-3 flex items-baseline justify-between px-1">
          <h2 className="font-display text-lg font-bold tracking-tight">
            Carimbos das 15 Ilhas Linguísticas
          </h2>
          <p className="font-mono text-[10px] tracking-[0.14em] text-ink-soft uppercase">
            1 carimbo no Dia 6 (Immersion) de cada ilha
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {ISLAND_BLUEPRINTS.map((bp, i) => {
            const stampDay = islandStampDay(bp.num)!;
            const rec = prog.progress.days[stampDay];
            const earned = Boolean(rec);
            const geo = getIslandGeo(lang, bp.num);
            return (
              <div
                key={bp.num}
                className={`fade-up flex aspect-square flex-col items-center justify-center rounded-full border-4 p-2 text-center transition-transform duration-300 ${
                  earned
                    ? "border-double hover:scale-105"
                    : "border-dashed border-ink/20 bg-card/60"
                } ${earned ? (i % 2 === 0 ? "-rotate-3" : "rotate-2") : ""}`}
                style={
                  earned
                    ? { borderColor: bp.color, color: bp.color, background: `${bp.color}0d` }
                    : undefined
                }
                title={
                  earned
                    ? `${bp.themePt} (${geo.city}) — ${rec!.date}`
                    : `${islandTag(bp.num)}: conclua o Dia ${stampDay} (Immersion) para carimbar`
                }
              >
                {earned ? (
                  <>
                    <Icon name="compass" size={18} strokeWidth={2} />
                    <p className="mt-1 font-display text-[11.5px] leading-tight font-extrabold uppercase">
                      {geo.city.split(" · ")[0]}
                    </p>
                    <p className="font-mono text-[8.5px] font-bold tracking-[0.16em]">
                      I{String(bp.num).padStart(2, "0")}
                    </p>
                    <p className="mt-0.5 font-mono text-[8.5px] opacity-75">
                      {formatDate(rec!.date)}
                    </p>
                  </>
                ) : (
                  <>
                    <Icon name="lock" size={14} strokeWidth={2} className="text-ink/25" />
                    <p className="mt-1 font-mono text-[8.5px] font-semibold tracking-[0.12em] text-ink/40 uppercase">
                      {islandTag(bp.num)}
                    </p>
                    <p className="truncate px-1 text-[9.5px] text-ink/35">
                      {geo.city.split(" · ")[0]}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* diploma */}
      <div className="rounded-xl border-2 border-ink/20 bg-card p-5 shadow-print-sm">
        <h2 className="font-display text-lg font-extrabold tracking-tight">{project.diplomaTitle}</h2>
        <p className="mt-1 text-[13px] text-ink-soft">
          {prog.certificateEarned
            ? `Conquistado! Você completou as 15 ilhas de ${project.projectTitle} (${project.cefrGoal}) com ${prog.progress.xp.toLocaleString("pt-BR")} XP.`
            : `Conclua o Dia 90 (Immersion final da ${islandTag(15)}) para desbloquear o certificado do 1.º ciclo (${project.cefrGoal}).`}
        </p>
      </div>

      {/* Backup JSON + Boletim YAML */}
      <div className="rounded-xl border-2 border-ink/20 bg-card p-5 shadow-print-sm">
        <h2 className="font-display text-lg font-extrabold tracking-tight">
          Backup Local & Sincronização YAML
        </h2>
        <p className="mt-1 text-[12.5px] text-ink-soft">
          Exporte todo o progresso em JSON (inclui histórico, cartões Leitner e Caderno Interativo)
          ou gere o Boletim YAML (<span className="font-mono text-[11px]">sync_caderno_interativo</span> ·{" "}
          {activeErrors.length} erro(s) na fila de reforço).
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={handleExportJson}
            className="btn-press rounded-lg border-2 border-ink bg-teal px-3.5 py-2 font-mono text-[11px] font-bold text-card uppercase shadow-print-sm"
          >
            Exportar JSON
          </button>
          <button
            onClick={handleExportYaml}
            className="btn-press rounded-lg border-2 border-ink bg-mustard px-3.5 py-2 font-mono text-[11px] font-bold text-ink uppercase shadow-print-sm"
          >
            Exportar Boletim YAML
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-press rounded-lg border-2 border-ink/25 bg-paper px-3.5 py-2 font-mono text-[11px] font-bold uppercase hover:border-ink"
          >
            Importar JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => handleImportFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {/* Reset controlado */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-bus/30 bg-bus/5 p-4">
        <p className="text-[12.5px] text-ink-soft">
          Zerar progresso (confirmação em dois cliques para evitar perda acidental).
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              if (!confirming) {
                setConfirming(true);
                window.setTimeout(() => setConfirming(false), 4000);
              } else {
                setConfirming(false);
                onReset();
              }
            }}
            className="btn-press rounded-lg border-2 border-bus bg-card px-3 py-1.5 font-mono text-[10.5px] font-bold text-bus uppercase"
          >
            {confirming ? `Confirmar zerar ${project.name}` : `Zerar ${project.name}`}
          </button>
          <button
            onClick={() => {
              if (!confirmingAll) {
                setConfirmingAll(true);
                window.setTimeout(() => setConfirmingAll(false), 4000);
              } else {
                setConfirmingAll(false);
                onResetAll();
              }
            }}
            className="btn-press rounded-lg border-2 border-bus bg-bus px-3 py-1.5 font-mono text-[10.5px] font-bold text-card uppercase"
          >
            {confirmingAll ? "Confirmar zerar TUDO" : "Zerar curso inteiro"}
          </button>
        </div>
      </div>
    </section>
  );
}
