import { useState } from "react";
import { LANGUAGES } from "../data/curriculum";
import { ODYSSEY_PROJECTS } from "../data/odyssey";
import { Flag } from "./Flag";
import { Icon } from "./Icons";
import { useToast } from "./Toasts";

const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];

export function LangGate({ onPick }: { onPick: (code: string) => void }) {
  const toast = useToast();
  const [pickHover, setPickHover] = useState<string | null>(null);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* fundo ambiente */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(700px 460px at 12% -8%, rgba(36,69,124,0.09), transparent 62%), radial-gradient(760px 500px at 96% 104%, rgba(215,38,61,0.08), transparent 62%), radial-gradient(520px 380px at 78% -6%, rgba(232,147,12,0.07), transparent 66%)",
          }}
        />
        <div className="spin-slower absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full border-2 border-dashed border-ink/10" />
        <div
          className="spin-slower absolute -right-32 -bottom-32 h-[420px] w-[420px] rounded-full border-2 border-dashed border-bus/15"
          style={{ animationDirection: "reverse" }}
        />
        <div className="absolute top-24 right-[12%] hidden text-bus/25 lg:block">
          <Icon name="plane" size={90} strokeWidth={1.2} />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1260px] flex-col px-4 py-8 sm:px-6">
        {/* topo */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink bg-bus text-card shadow-print">
              <Icon name="compass" size={22} strokeWidth={2} />
            </span>
            <div className="leading-none">
              <p className="font-display text-2xl font-extrabold tracking-tight">
                RUMO · Odisseia das Ilhas
              </p>
              <p className="mt-1 font-mono text-[9.5px] font-semibold tracking-[0.22em] text-ink-soft uppercase">
                15 ilhas linguísticas · 90 dias · elenco 31+ · atlas real osm
              </p>
            </div>
          </div>
          <p className="hidden font-mono text-[11px] tracking-[0.16em] text-ink-soft uppercase md:block">
            {LANGUAGES.filter((l) => l.available).length} idiomas · 600 pares/idioma
          </p>
        </header>

        {/* chamada */}
        <div className="mt-12 max-w-3xl sm:mt-16">
          <p className="fade-up flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.22em] text-bus uppercase">
            <span className="h-2 w-2 rounded-full bg-bus" />
            Método das Ilhas Linguísticas · Padrão Multilíngue 2.1
          </p>
          <h1
            className="fade-up mt-3 font-display text-4xl leading-[1.03] font-extrabold tracking-tight sm:text-[54px]"
            style={{ animationDelay: "80ms" }}
          >
            Escolha a odisseia da sua
            <span className="relative inline-block px-2 text-bus">
              próxima ilha
              <svg
                className="absolute -bottom-1 left-0 w-full"
                viewBox="0 0 200 10"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M2 7 C 60 2, 140 10, 198 4"
                  stroke="#d7263d"
                  strokeWidth="3.5"
                  fill="none"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </svg>
            </span>
          </h1>
          <p
            className="fade-up mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft"
            style={{ animationDelay: "160ms" }}
          >
            Cada idioma segue o ciclo oficial de <strong className="font-semibold text-ink">15 ilhas × 6 dias (90 sessões)</strong>,
            com <strong className="font-semibold text-ink">600 pares bilíngues oficiais</strong>,{" "}
            <strong className="font-semibold text-ink">elenco adulto 31+</strong>,{" "}
            <strong className="font-semibold text-ink">mapas reais OpenStreetMap em 4 escalas</strong>,{" "}
            <strong className="font-semibold text-ink">Caderno Interativo com Boletim YAML</strong> e{" "}
            <strong className="font-semibold text-ink">exportação Anki CSV (;)</strong>.
          </p>
        </div>

        {/* passaportes */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {LANGUAGES.map((l, i) => {
            const proj = ODYSSEY_PROJECTS[l.code];
            return (
              <button
                key={l.code}
                onClick={() =>
                  l.available
                    ? onPick(l.code)
                    : toast(`${l.name} chega em breve à rota!`, "info")
                }
                onMouseEnter={() => setPickHover(l.code)}
                onMouseLeave={() => setPickHover(null)}
                className={`fade-up group relative flex flex-col overflow-hidden rounded-xl border-2 p-4 text-left transition-all duration-300 ${TILT[i % TILT.length]} ${
                  l.available
                    ? "border-ink bg-navy text-paper shadow-print hover:-translate-y-2 hover:rotate-0"
                    : "cursor-not-allowed border-ink/20 bg-card/80 text-ink/50 hover:-translate-y-1"
                }`}
                style={{ animationDelay: `${220 + i * 70}ms` }}
              >
                <div className="paper-noise pointer-events-none absolute inset-0 opacity-[0.06]" />
                <div className="relative flex items-start justify-between">
                  <Flag code={l.flag} size={34} />
                  <span className="flex items-center gap-1 rounded-full bg-bus px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-card uppercase">
                    <span className="blink-dot h-1.5 w-1.5 rounded-full bg-card" />
                    {proj.cefrGoal}
                  </span>
                </div>
                <p className="relative mt-4 font-display text-xl font-extrabold tracking-tight">
                  {l.name}
                </p>
                <p className="relative truncate font-mono text-[10.5px] tracking-wide text-paper/75">
                  {proj.projectTitle}
                </p>
                <p className="relative mt-2.5 font-display text-[13.5px] leading-snug font-semibold text-mustard italic">
                  “{proj.motto}”
                </p>
                <div className="relative mt-auto flex items-center justify-between border-t border-paper/20 pt-3 font-mono text-[9.5px] tracking-[0.12em] uppercase">
                  <span className="text-paper/70">15 ilhas · 90d</span>
                  <span
                    className={`flex items-center gap-1 font-bold text-card transition-transform duration-200 ${
                      pickHover === l.code ? "translate-x-1" : ""
                    }`}
                  >
                    Embarcar <Icon name="arrowRight" size={12} strokeWidth={2.6} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* rodapé do portão */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/10 pt-5 sm:mt-14">
          <p className="font-mono text-[11px] text-ink/55">
            100% offline-first no navegador (<span className="font-semibold text-ink">localStorage</span> + backup JSON/YAML/Anki CSV).
          </p>
          <p className="font-mono text-[11px] tracking-[0.14em] text-ink/55 uppercase">
            Todos os 10 idiomas ativos · 3 fases · 15 ilhas × 6 dias
          </p>
        </div>
      </div>
    </div>
  );
}
