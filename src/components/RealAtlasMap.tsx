import { useMemo, useState } from "react";
import { activeLang, castList, islandTag } from "../data/content";
import {
  LINGUISTIC_SPACE_VIEW,
  getAllGeoSpots,
  getIslandGeo,
  type IslandGeoSpot,
} from "../data/geo";
import { getIslandBlueprint, getOdysseyProject, ISLANDS_TOTAL } from "../data/odyssey";
import type { UseProgressReturn } from "../hooks/useProgress";
import { Icon } from "./Icons";
import { wikiLabel } from "../lib/wiki";

type ScaleKey = 1 | 2 | 3 | 4;

const SCALE_TABS: { id: ScaleKey; label: string; short: string; zoomHint: string; metric: string }[] = [
  { id: 1, label: "1. Rua & Quarteirão", short: "1. Rua", zoomHint: "z=17", metric: "100 m" },
  { id: 2, label: "2. Bairro & Distrito", short: "2. Bairro", zoomHint: "z=13", metric: "2 km" },
  { id: 3, label: "3. Cidade & Estado/Região", short: "3. Região", zoomHint: "z=8", metric: "25 km" },
  { id: 4, label: "4. País & Espaço · Elenco 31+", short: "4. País 31+", zoomHint: "z=5", metric: "200 km" },
];

/* ------------------ Projeção Web Mercator (EPSG:3857) ------------------ */

const TILE_SIZE = 256;

function lonLatToGlobalPx(lon: number, lat: number, z: number): { x: number; y: number } {
  const n = Math.pow(2, z);
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const x = ((lon + 180) / 360) * n * TILE_SIZE;
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n * TILE_SIZE;
  return { x, y };
}

interface TileItem {
  key: string;
  url: string;
  left: number;
  top: number;
}

function buildViewportTiles(
  centerLon: number,
  centerLat: number,
  z: number,
  vpW: number,
  vpH: number,
): { tiles: TileItem[]; project: (lon: number, lat: number) => { x: number; y: number } } {
  const center = lonLatToGlobalPx(centerLon, centerLat, z);
  const minX = center.x - vpW / 2;
  const minY = center.y - vpH / 2;
  const maxX = center.x + vpW / 2;
  const maxY = center.y + vpH / 2;

  const maxTile = Math.pow(2, z);
  const txMin = Math.floor(minX / TILE_SIZE);
  const txMax = Math.floor(maxX / TILE_SIZE);
  const tyMin = Math.max(0, Math.floor(minY / TILE_SIZE));
  const tyMax = Math.min(maxTile - 1, Math.floor(maxY / TILE_SIZE));

  const tiles: TileItem[] = [];
  for (let tx = txMin; tx <= txMax; tx++) {
    for (let ty = tyMin; ty <= tyMax; ty++) {
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
      tiles.push({
        key: `${z}-${tx}-${ty}`,
        url: `https://tile.openstreetmap.org/${z}/${wrappedX}/${ty}.png`,
        left: tx * TILE_SIZE - minX,
        top: ty * TILE_SIZE - minY,
      });
    }
  }

  const project = (lon: number, lat: number) => {
    const p = lonLatToGlobalPx(lon, lat, z);
    return { x: p.x - minX, y: p.y - minY };
  };

  return { tiles, project };
}

function formatWgs84(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lon).toFixed(4)}° ${ew}`;
}

interface SelectedMarker {
  title: string;
  subtitle: string;
  hierarchy: string;
  lat: number;
  lon: number;
  castText?: string;
  islandNum?: number;
  wikiUrl?: string;
}

export function RealAtlasMap({
  prog,
  islandOverride,
  compact = false,
  onSelectIsland,
  onGoPlan,
}: {
  prog: UseProgressReturn;
  islandOverride?: number;
  compact?: boolean;
  onSelectIsland?: (island: number) => void;
  onGoPlan?: () => void;
}) {
  const lang = activeLang();
  const project = getOdysseyProject(lang);
  const spots = useMemo(() => getAllGeoSpots(lang), [lang]);
  const spaceView = LINGUISTIC_SPACE_VIEW[lang];
  const cast = useMemo(() => castList(), [lang]);

  const initialIsland = islandOverride ?? prog.currentIsland;
  const [selectedIsland, setSelectedIsland] = useState<number>(initialIsland);
  const [scale, setScale] = useState<ScaleKey>(compact ? 1 : 4);
  const [tileErrors, setTileErrors] = useState<number>(0);
  const [pickedMarker, setPickedMarker] = useState<SelectedMarker | null>(null);

  const activeIslandNum = islandOverride ?? selectedIsland;
  const spot: IslandGeoSpot = getIslandGeo(lang, activeIslandNum);
  const blueprint = getIslandBlueprint(activeIslandNum);

  const vpW = 680;
  const vpH = compact ? 260 : 340;

  const zoom =
    scale === 1 ? 17 : scale === 2 ? 13 : scale === 3 ? 8 : spaceView.zoom;
  const centerLat = scale === 4 ? spaceView.centerLat : spot.lat;
  const centerLon = scale === 4 ? spaceView.centerLon : spot.lon;

  const { tiles, project: proj } = useMemo(
    () => buildViewportTiles(centerLon, centerLat, zoom, vpW, vpH),
    [centerLon, centerLat, zoom, vpW, vpH],
  );

  const mainPt = proj(spot.lon, spot.lat);

  // Vetor da rua (Escala 1) ou anel do bairro (Escala 2) ou rota entre ilhas (Escalas 3 e 4)
  const streetSvgPath = useMemo(() => {
    if (!spot.streetLine || spot.streetLine.length < 2) return "";
    return spot.streetLine
      .map(([la, lo], i) => {
        const pt = proj(lo, la);
        return `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(" ");
  }, [spot, proj]);

  const routeSvgPath = useMemo(() => {
    if (scale < 3) return "";
    return spots
      .map((s, i) => {
        const pt = proj(s.lon, s.lat);
        return `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(" ");
  }, [spots, proj, scale]);

  const activeInfo: SelectedMarker = pickedMarker ?? {
    title: `${islandTag(spot.island)} · ${spot.landmark}`,
    subtitle: `${blueprint.themePt} (${blueprint.titles[lang] ?? blueprint.themePt})`,
    hierarchy: `${spot.street} (${spot.postalCode}) → ${spot.neighborhood} → ${spot.city} → ${spot.region} → ${spot.country}`,
    lat: spot.lat,
    lon: spot.lon,
    castText: cast.slice(0, 3).map((c) => `${c.name} (${c.age})`).join(" · "),
    islandNum: spot.island,
    wikiUrl: spot.wikiUrl,
  };

  const scaleMeta = SCALE_TABS[scale - 1];
  const osmUrl = `https://www.openstreetmap.org/?mlat=${activeInfo.lat.toFixed(6)}&mlon=${activeInfo.lon.toFixed(6)}#map=${zoom}/${centerLat.toFixed(6)}/${centerLon.toFixed(6)}`;

  const openOsmAt = (lat: number, lon: number) => {
    window.open(
      `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=${Math.max(zoom, 15)}/${lat.toFixed(6)}/${lon.toFixed(6)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const openOsmSite = () => {
    window.open(osmUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="flex flex-col gap-3">
      {!compact && (
        <div className="fade-up flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-ink-soft uppercase">
              Atlas Cartográfico Real · OpenStreetMap EPSG:3857 · {project.linguisticSpace}
            </p>
            <h1 className="mt-1 font-display text-2xl leading-[1.08] font-extrabold tracking-tight sm:text-[28px]">
              {project.projectTitle} — <span className="text-bus">4 escalas reais</span>
            </h1>
          </div>
          {onGoPlan && (
            <button
              onClick={onGoPlan}
              className="btn-press flex items-center gap-2 rounded-lg border-2 border-ink bg-bus px-3.5 py-2 font-mono text-[11px] font-semibold tracking-wide text-card uppercase shadow-print-sm"
            >
              Plano das 15 Ilhas
              <Icon name="arrowRight" size={14} strokeWidth={2.4} />
            </button>
          )}
        </div>
      )}

      {/* seletor de ilhas (somente no modo completo) */}
      {!compact && (
        <div className="flex flex-wrap gap-1.5">
          {spots.map((s) => {
            const stamped = prog.islandStamps.includes(s.island);
            const active = s.island === activeIslandNum;
            const unlocked = prog.unlockedDay((s.island - 1) * 6 + 1);
            return (
              <button
                key={s.island}
                onClick={() => {
                  setSelectedIsland(s.island);
                  setPickedMarker(null);
                  setTileErrors(0);
                }}
                className={`btn-press flex items-center gap-1 rounded-full border-2 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide uppercase transition-colors ${
                  active
                    ? "border-bus bg-bus text-paper shadow-print-sm"
                    : stamped
                      ? "border-leaf/50 bg-leaf/10 text-leaf"
                      : unlocked
                        ? "border-ink/20 bg-card text-ink-soft hover:border-ink"
                        : "border-ink/10 bg-paper text-ink/45 hover:border-ink/30"
                }`}
                title={`${islandTag(s.island)} · ${s.city} (${s.country})`}
              >
                <span>{String(s.island).padStart(2, "0")}</span>
                <span className="hidden sm:inline">· {s.city.split(" · ")[0]}</span>
                {stamped && <Icon name="check" size={10} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      )}

      {/* cartão principal do Atlas 4 escalas */}
      <div className="overflow-hidden rounded-xl border-2 border-ink/25 bg-card shadow-print-sm">
        {/* abas das 4 escalas obrigatórias */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/12 bg-paper px-3 py-2">
          <div className="flex flex-wrap gap-1">
            {SCALE_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setScale(t.id);
                  setPickedMarker(null);
                  setTileErrors(0);
                }}
                className={`btn-press rounded-md border-2 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide uppercase transition-colors ${
                  scale === t.id
                    ? "border-bus bg-bus text-paper shadow-print-sm"
                    : "border-ink/20 bg-card text-ink-soft hover:border-bus/60 hover:text-ink"
                }`}
              >
                {compact ? t.short : t.label}{" "}
                <span className="opacity-70">({t.id === 4 ? `z=${spaceView.zoom}` : t.zoomHint})</span>
              </button>
            ))}
          </div>
          <span className="font-mono text-[9.5px] font-semibold tracking-wider text-ink-soft uppercase">
            WGS84 · {formatWgs84(activeInfo.lat, activeInfo.lon)}
          </span>
        </div>

        {/* viewport Web Mercator (EPSG:3857) com tiles OSM + vetores SVG subpixel — clicável para abrir OpenStreetMap */}
        <div
          className="group relative w-full cursor-pointer overflow-hidden bg-[#dce8e2]"
          style={{ aspectRatio: `${vpW} / ${vpH}`, maxHeight: compact ? "260px" : "420px" }}
          onClick={openOsmSite}
          onDoubleClick={openOsmSite}
          title="Clique (ou dê dois cliques) sobre o mapa para abrir este local no OpenStreetMap"
        >
          {/* fallback cartográfico offline sutil */}
          <div className="paper-grid pointer-events-none absolute inset-0 opacity-70" />

          {/* camada raster oficial OpenStreetMap + marcadores clicáveis */}
          <div className="absolute inset-0">
            <svg
              viewBox={`0 0 ${vpW} ${vpH}`}
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label={`Mapa cartográfico real de ${spot.city}, ${spot.country} (${scaleMeta.label}) — clique para abrir no OpenStreetMap`}
            >
              {/* Tiles OSM posicionados em coordenadas exatas Web Mercator */}
              <g opacity={0.94}>
                {tiles.map((tile) => (
                  <image
                    key={tile.key}
                    href={tile.url}
                    x={tile.left}
                    y={tile.top}
                    width={TILE_SIZE}
                    height={TILE_SIZE}
                    preserveAspectRatio="none"
                    onError={() => setTileErrors((n) => n + 1)}
                  />
                ))}
              </g>

              {/* suavização editorial leve (conforme Spec 3.2: soften 0.08) */}
              <rect width={vpW} height={vpH} fill="#f7f1e8" opacity={0.08} />

              {/* Escala 1: eixo da rua destacado */}
              {scale === 1 && streetSvgPath && (
                <path
                  d={streetSvgPath}
                  fill="none"
                  stroke="#d7263d"
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              )}

              {/* Escala 2: área do bairro / distrito */}
              {scale === 2 && (
                <circle
                  cx={mainPt.x}
                  cy={mainPt.y}
                  r={66}
                  fill="#1d3557"
                  fillOpacity={0.12}
                  stroke="#1d3557"
                  strokeWidth={2.2}
                  strokeDasharray="6 4"
                />
              )}

              {/* Escala 3: círculo regional + trilha entre paradas */}
              {scale === 3 && (
                <circle
                  cx={mainPt.x}
                  cy={mainPt.y}
                  r={74}
                  fill="#d4af37"
                  fillOpacity={0.14}
                  stroke="#7b1e1e"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}

              {/* Rota conectando as 15 Ilhas nas escalas 3 e 4 */}
              {scale >= 3 && routeSvgPath && (
                <path
                  d={routeSvgPath}
                  fill="none"
                  stroke="#1d3557"
                  strokeWidth={2.2}
                  strokeDasharray="6 5"
                  opacity={0.75}
                />
              )}

              {/* Escala 4: marcadores das 15 Ilhas da rota */}
              {scale === 4 &&
                spots.map((s) => {
                  const pt = proj(s.lon, s.lat);
                  if (pt.x < -12 || pt.x > vpW + 12 || pt.y < -12 || pt.y > vpH + 12) return null;
                  const isCurrent = s.island === activeIslandNum;
                  const stamped = prog.islandStamps.includes(s.island);
                  return (
                    <g
                      key={s.island}
                      transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
                      className="cursor-pointer"
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        openOsmAt(s.lat, s.lon);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!islandOverride) setSelectedIsland(s.island);
                        setPickedMarker({
                          title: `${islandTag(s.island)} · ${s.city}`,
                          subtitle: `${getIslandBlueprint(s.island).themePt} · ${s.landmark}`,
                          hierarchy: `${s.street} (${s.postalCode}) → ${s.neighborhood} → ${s.city} → ${s.region} → ${s.country}`,
                          lat: s.lat,
                          lon: s.lon,
                          islandNum: s.island,
                          wikiUrl: s.wikiUrl,
                        });
                      }}
                    >
                      <circle
                        r={isCurrent ? 9 : 6}
                        fill={isCurrent ? "#d7263d" : stamped ? "#4a9c2f" : "#1d3557"}
                        stroke="#fffdf4"
                        strokeWidth={2}
                      />
                      <text
                        y={3}
                        textAnchor="middle"
                        fontSize={isCurrent ? 8 : 6.5}
                        fontWeight={800}
                        fill="#fffdf4"
                        fontFamily="'IBM Plex Mono', monospace"
                      >
                        {s.island}
                      </text>
                    </g>
                  );
                })}

              {/* Escala 4: marcadores clicáveis das cidades de origem do Elenco 31+ */}
              {scale === 4 &&
                cast.map((c) => {
                  const pt = proj(c.lon, c.lat);
                  if (pt.x < 8 || pt.x > vpW - 8 || pt.y < 8 || pt.y > vpH - 8) return null;
                  return (
                    <g
                      key={c.id}
                      transform={`translate(${pt.x.toFixed(1)}, ${(pt.y - 14).toFixed(1)})`}
                      className="cursor-pointer"
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        openOsmAt(c.lat, c.lon);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPickedMarker({
                          title: `${c.name} (${c.age} ${project.ageUnit} · Elenco 31+)`,
                          subtitle: `${c.profPt} · ${c.city}`,
                          hierarchy: `Origem do elenco 31+ → ${c.city} · ${project.linguisticSpace}`,
                          lat: c.lat,
                          lon: c.lon,
                          castText: `“${c.quote.fr}”`,
                        });
                      }}
                    >
                      <rect
                        x={-34}
                        y={-11}
                        width={68}
                        height={15}
                        rx={7}
                        fill="#1d3557"
                        stroke="#d4af37"
                        strokeWidth={1.3}
                      />
                      <text
                        y={-1}
                        textAnchor="middle"
                        fontSize={7}
                        fontWeight={700}
                        fill="#fffdf4"
                        fontFamily="'IBM Plex Mono', monospace"
                      >
                        {c.name.split(" ")[0]} ({c.age})
                      </text>
                    </g>
                  );
                })}

              {/* Marcador principal da cena atual (Escalas 1, 2 e 3) */}
              {scale < 4 && (
                <g
                  transform={`translate(${mainPt.x.toFixed(1)}, ${mainPt.y.toFixed(1)})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    openOsmSite();
                  }}
                >
                  <circle r={16} fill="#d7263d" opacity={0.22} />
                  <circle r={7} fill="#d7263d" stroke="#fffdf4" strokeWidth={2.4} />
                  <rect
                    x={12}
                    y={-14}
                    width={Math.min(230, Math.max(120, spot.landmark.length * 6.4 + 22))}
                    height={24}
                    rx={6}
                    fill="#1d3557"
                    stroke="#d4af37"
                    strokeWidth={1.4}
                  />
                  <text
                    x={20}
                    y={1}
                    fontSize={9.5}
                    fontWeight={700}
                    fill="#fffdf4"
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {spot.landmark.slice(0, 32)}
                  </text>
                </g>
              )}

              {/* Seta Norte + Barra de Escala Métrica */}
              <g transform="translate(16, 16)">
                <rect width={30} height={30} rx={6} fill="#1d3557" fillOpacity={0.88} stroke="#d4af37" strokeWidth={1.2} />
                <text x={15} y={13} textAnchor="middle" fontSize={9} fontWeight={800} fill="#d4af37" fontFamily="'IBM Plex Mono', monospace">
                  N
                </text>
                <path d="M15 24 L15 16 M11.5 19.5 L15 15.5 L18.5 19.5" stroke="#fffdf4" strokeWidth={1.6} fill="none" strokeLinecap="round" />
              </g>

              <g transform={`translate(16, ${vpH - 28})`}>
                <rect width={84} height={18} rx={4} fill="#fffdf4" fillOpacity={0.9} stroke="#1d3557" strokeWidth={1} />
                <line x1={8} y1={12} x2={44} y2={12} stroke="#1d3557" strokeWidth={2.2} />
                <text x={50} y={13} fontSize={8.5} fontWeight={700} fill="#1d3557" fontFamily="'IBM Plex Mono', monospace">
                  {scaleMeta.metric}
                </text>
              </g>

              {/* Atribuição Obrigatória OpenStreetMap */}
              <g transform={`translate(${vpW - 198}, ${vpH - 22})`}>
                <rect width={190} height={16} rx={4} fill="#fffdf4" fillOpacity={0.92} />
                <text x={95} y={11} textAnchor="middle" fontSize={8} fontWeight={600} fill="#1d3557" fontFamily="'IBM Plex Mono', monospace">
                  © OpenStreetMap contributors • ODbL
                </text>
              </g>
            </svg>
          </div>

          {/* Selo interativo no topo direito: abrir no OpenStreetMap */}
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md border-2 border-ink bg-card/95 px-2.5 py-1 font-mono text-[9.5px] font-bold text-ink uppercase shadow-print-sm transition-transform group-hover:scale-[1.03] hover:bg-mustard"
          >
            <Icon name="globe" size={12} strokeWidth={2.2} />
            Abrir no OpenStreetMap ↗
          </a>

          {tileErrors >= tiles.length && tiles.length > 0 && (
            <div className="absolute top-12 right-3 rounded-md border border-ink/25 bg-card/95 px-2.5 py-1 font-mono text-[9.5px] font-semibold text-ink-soft">
              Modo offline: grade vetorial EPSG:3857 ativa
            </div>
          )}
        </div>

        {/* Barra inferior interativa: hierarquia completa + elenco 31+ + links externos + ação */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/12 bg-paper px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[14px] font-extrabold leading-tight text-ink">
              {activeInfo.title}
            </p>
            <p className="mt-0.5 text-[11.5px] text-ink-soft">{activeInfo.hierarchy}</p>
            {activeInfo.castText && (
              <p className="mt-0.5 font-mono text-[10px] font-semibold text-navy">
                Elenco 31+: {activeInfo.castText}
              </p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <a
                href={osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-navy underline decoration-navy/40 hover:decoration-navy"
              >
                <Icon name="pin" size={11} strokeWidth={2.2} />
                OpenStreetMap (site do mapa ↗)
              </a>
              {activeInfo.wikiUrl && (
                <a
                  href={activeInfo.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cobalt underline decoration-cobalt/40 hover:decoration-cobalt"
                >
                  <Icon name="globe" size={11} strokeWidth={2.2} />
                  {wikiLabel(activeInfo.wikiUrl, activeLang())}: página do local
                </a>
              )}
            </div>
          </div>
          {!compact && onSelectIsland && (
            <button
              onClick={() => onSelectIsland(activeInfo.islandNum ?? activeIslandNum)}
              className="btn-press flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-ink bg-navy px-3 py-1.5 font-mono text-[10.5px] font-bold tracking-wide text-paper uppercase shadow-print-sm"
            >
              Abrir {islandTag(activeInfo.islandNum ?? activeIslandNum)}
              <Icon name="arrowRight" size={12} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
