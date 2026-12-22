import { useEffect, useRef, useState } from "react";
import { useProgress } from "./hooks/useProgress";
import { ToastProvider, useToast } from "./components/Toasts";
import { Header, type AppView } from "./components/Header";
import { LangGate } from "./components/LangGate";
import { PlanView } from "./components/PlanView";
import { RealAtlasMap } from "./components/RealAtlasMap";
import { WorkbookView, type UnitKind } from "./components/WorkbookView";
import { OfflineView } from "./components/OfflineView";
import { PassportView } from "./components/PassportView";
import { CastView } from "./components/CastView";
import { VerbsView } from "./components/VerbsView";
import { FlashcardsView } from "./components/FlashcardsView";
import { SessionModal } from "./components/SessionModal";
import { DAYS_PER_ISLAND, getDayInfo, TOTAL_DAYS } from "./lib/engine";
import { islandTag, langMeta, setLang } from "./data/content";
import { getOdysseyProject } from "./data/odyssey";
import { GeneratorView } from "./components/GeneratorView";
import { ListeningView } from "./components/ListeningView";
import { getDriveLesson } from "./data/driveLessons";

function Ambient() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(720px 480px at 88% -8%, rgba(56,189,248,0.16), transparent 64%), radial-gradient(780px 520px at -8% 92%, rgba(124,58,237,0.18), transparent 64%), radial-gradient(560px 420px at 54% 115%, rgba(251,191,36,0.10), transparent 70%)",
        }}
      />
      <div className="spin-slower absolute -top-44 -right-44 h-[520px] w-[520px] rounded-full border border-dashed border-bus/20" />
      <div className="float-y absolute -bottom-24 -left-24 h-72 w-72 rounded-full border border-dashed border-plum/25" />
    </div>
  );
}

function Shell() {
  const prog = useProgress();
  const toast = useToast();
  const [view, setView] = useState<AppView>("plan");
  const [sessionDay, setSessionDay] = useState<number | null>(null);
  const [workbookDay, setWorkbookDay] = useState<number | undefined>(undefined);
  const [workbookUnitKind, setWorkbookUnitKind] = useState<UnitKind | undefined>(undefined);
  const [mapIsland, setMapIsland] = useState<number | undefined>(undefined);
  const firstLoad = useRef(true);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    if (prog.lang) {
      setView("plan");
      setWorkbookDay(undefined);
      setWorkbookUnitKind(undefined);
      setMapIsland(undefined);
    }
  }, [prog.lang]);

  if (!prog.lang) {
    return <LangGate onPick={prog.chooseLanguage} />;
  }

  setLang(prog.lang);
  const project = getOdysseyProject(prog.lang);
  const activeErrorsCount = prog.progress.workbook.errorQueue.filter(
    (e) => !e.practicedInDay,
  ).length;

  const openDay = (d: number) => {
    if (d < 1 || d > TOTAL_DAYS) return;
    const hasOfficialDrive = Boolean(getDriveLesson(prog.lang!, d));
    if (!prog.unlockedDay(d) && !hasOfficialDrive) {
      const currentIsl = getDayInfo(Math.min(prog.currentDay, TOTAL_DAYS), prog.lang!).island;
      toast(
        `Dia bloqueado: conclua antes a ${islandTag(currentIsl)} seguindo a sequência pedagógica.`,
        "lock",
      );
      return;
    }
    setSessionDay(d);
  };

  const finishDay = (day: number, xp: number, score?: number, total?: number): number => {
    return prog.completeDay(day, {
      score,
      total,
      date: new Date().toISOString().slice(0, 10),
      xp,
    });
  };

  const activeRecord = sessionDay ? prog.progress.days[sessionDay] : undefined;

  return (
    <div className="relative min-h-screen">
      <Ambient />
      <div className="relative z-10">
        <Header
          view={view}
          onView={setView}
          xp={prog.progress.xp}
          streak={prog.progress.streak}
          day={prog.currentDay}
          lang={prog.lang}
          errorCount={activeErrorsCount}
          onLanguages={() => prog.backToGate()}
        />

        <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6">
          {view === "plan" && (
            <PlanView
              prog={prog}
              onOpenDay={openDay}
              onOpenWorkbook={(day) => {
                setWorkbookDay(day);
                setWorkbookUnitKind(undefined);
                setView("workbook");
              }}
              onPassport={() => setView("passport")}
              onGenerate={() => setView("generator")}
            />
          )}
          {view === "generator" && (
            <GeneratorView
              prog={prog}
              onOpenDay={openDay}
              onOpenWorkbook={(day) => {
                setWorkbookDay(day);
                setWorkbookUnitKind(undefined);
                setView("workbook");
              }}
            />
          )}
          {view === "listening" && (
            <ListeningView
              key={`listening-tab-${prog.lang}`}
              prog={prog}
              onOpenDay={openDay}
              onOpenWorkbook={(day, kind) => {
                setWorkbookDay(day);
                setWorkbookUnitKind(kind);
                setView("workbook");
              }}
            />
          )}
          {view === "workbook" && (
            <WorkbookView
              key={`${prog.lang}-${workbookDay ?? prog.currentDay}-${workbookUnitKind ?? "default"}`}
              prog={prog}
              initialDay={workbookDay}
              initialUnitKind={workbookUnitKind}
            />
          )}
          {view === "map" && (
            <RealAtlasMap
              key={`${prog.lang}-${mapIsland ?? prog.currentIsland}`}
              prog={prog}
              islandOverride={undefined}
              onSelectIsland={(island) => {
                const firstDay = (island - 1) * DAYS_PER_ISLAND + 1;
                if (prog.unlockedDay(firstDay)) setSessionDay(firstDay);
                else
                  toast(
                    `${islandTag(island)} ainda está bloqueada — avance pelas ilhas em ordem.`,
                    "lock",
                  );
              }}
              onGoPlan={() => setView("plan")}
            />
          )}
          {view === "cast" && (
            <CastView
              onOpenWeek={(island) => {
                setMapIsland(island);
                setView("map");
                toast(`${islandTag(island)} aberta no Atlas Cartográfico Real.`, "info");
              }}
            />
          )}
          {view === "verbs" && <VerbsView prog={prog} />}
          {view === "cards" && <FlashcardsView prog={prog} />}
          {view === "offline" && <OfflineView prog={prog} />}
          {view === "passport" && (
            <PassportView
              prog={prog}
              onReset={() => {
                prog.resetActive();
                toast(`Progresso de ${langMeta().name.toLowerCase()} apagado. Boa nova odisseia!`, "info");
              }}
              onResetAll={() => {
                prog.resetAll();
                toast("Progresso de todos os idiomas apagado. Boa nova jornada!", "info");
              }}
            />
          )}
        </main>

        <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 border-t-2 border-ink/10 px-4 py-5 font-mono text-[11px] text-ink/50 sm:px-6">
          <p>
            <span className="font-semibold text-ink">{project.projectTitle}</span> · 15 ilhas × 6
            dias (90 sessões) · {project.cefrGoal} — “{project.motto}”
          </p>
          <p className="tracking-[0.12em] uppercase">
            {project.methodTitle} · Elenco 31+ · Atlas OSM
          </p>
        </footer>
      </div>

      {sessionDay !== null && (
        <SessionModal
          key={`${prog.lang}-${sessionDay}`}
          day={sessionDay}
          dayDone={Boolean(activeRecord)}
          totalXp={prog.progress.xp}
          prog={prog}
          onClose={() => setSessionDay(null)}
          onFinish={finishDay}
          onOpenWorkbook={(d) => {
            setSessionDay(null);
            setWorkbookDay(d);
            setWorkbookUnitKind(undefined);
            setView("workbook");
          }}
          onExamFail={() =>
            toast("Não foi dessa vez — a avaliação pode ser refeita com novas questões.", "info")
          }
          onCertificate={() => {
            setSessionDay(null);
            setView("passport");
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
