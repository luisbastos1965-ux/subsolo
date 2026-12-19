"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Factory,
  Leaf,
  Pickaxe,
  Droplets,
  AlertTriangle,
} from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";

type NodeState = "idle" | "raw" | "transformed" | "reclaimed";

interface SiteConfig {
  id: string;
  name: string;
  unit: string;
  kind: "metallic" | "ornamental" | "industrial" | "litio" | "water";
  rawRevenue: number; // M€/ciclo
  transformedRevenue: number;
  reclaimedRevenue: number;
  rawEnv: number;
  transformedEnv: number;
  reclaimedEnv: number;
  drainRate: number; // % reserva perdida por ciclo quando ativa
  renewable?: boolean;
  conceptKey: keyof typeof import("@/lib/glossary").MB1_T2_GLOSSARY;
  x: number;
  y: number;
}

const SITES: SiteConfig[] = [
  {
    id: "neves-corvo",
    name: "Neves-Corvo (Cobre/Zinco)",
    unit: "Maciço Hespérico",
    kind: "metallic",
    rawRevenue: 14,
    transformedRevenue: 24,
    reclaimedRevenue: 6,
    rawEnv: 16,
    transformedEnv: 20,
    reclaimedEnv: -8,
    drainRate: 3,
    conceptKey: "macico_hesperico",
    x: 198,
    y: 235,
  },
  {
    id: "panasqueira",
    name: "Panasqueira (Volfrâmio)",
    unit: "Maciço Hespérico",
    kind: "metallic",
    rawRevenue: 12,
    transformedRevenue: 21,
    reclaimedRevenue: 5,
    rawEnv: 14,
    transformedEnv: 18,
    reclaimedEnv: -7,
    drainRate: 2.5,
    conceptKey: "jazida",
    x: 215,
    y: 122,
  },
  {
    id: "estremoz",
    name: "Estremoz (Mármore)",
    unit: "Maciço Hespérico",
    kind: "ornamental",
    rawRevenue: 10,
    transformedRevenue: 18,
    reclaimedRevenue: 4,
    rawEnv: 10,
    transformedEnv: 12,
    reclaimedEnv: -5,
    drainRate: 2,
    conceptKey: "industria_extrativa",
    x: 224,
    y: 188,
  },
  {
    id: "tejo-cimento",
    name: "Bacia do Tejo (Calcário/Argila)",
    unit: "Bacia Sedimentar",
    kind: "industrial",
    rawRevenue: 7,
    transformedRevenue: 13,
    reclaimedRevenue: 3,
    rawEnv: 11,
    transformedEnv: 14,
    reclaimedEnv: -4,
    drainRate: 2,
    conceptKey: "recursos_endogenos",
    x: 158,
    y: 178,
  },
  {
    id: "litio-norte",
    name: "Norte (Lítio a Céu Aberto)",
    unit: "Maciço Hespérico",
    kind: "litio",
    rawRevenue: 19,
    transformedRevenue: 30,
    reclaimedRevenue: 6,
    rawEnv: 28,
    transformedEnv: 32,
    reclaimedEnv: -10,
    drainRate: 4,
    conceptKey: "jazida",
    x: 195,
    y: 65,
  },
  {
    id: "sao-pedro-sul",
    name: "S. Pedro do Sul (Termas/Águas)",
    unit: "Maciço Hespérico",
    kind: "water",
    rawRevenue: 8,
    transformedRevenue: 14,
    reclaimedRevenue: 12,
    rawEnv: 2,
    transformedEnv: 3,
    reclaimedEnv: -9,
    drainRate: 0,
    renewable: true,
    conceptKey: "termalismo",
    x: 182,
    y: 105,
  },
];

export function SubsoloSim() {
  const [siteState, setSiteState] = useState<Record<string, NodeState>>({
    "neves-corvo": "raw",
    estremoz: "raw",
    "sao-pedro-sul": "reclaimed",
  });
  const [reserves, setReserves] = useState<Record<string, number>>(() =>
    Object.fromEntries(SITES.map((s) => [s.id, 100]))
  );
  const [selectedId, setSelectedId] = useState<string>("neves-corvo");
  const [isRunning, setIsRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [showReport, setShowReport] = useState(false);

  // Avança o tempo e consome reservas finitas
  useEffect(() => {
    if (!isRunning || showReport) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      setReserves((prev) => {
        const next = { ...prev };
        SITES.forEach((s) => {
          if (s.renewable) return;
          const st = siteState[s.id] ?? "idle";
          if (st === "raw" || st === "transformed") {
            const mult = st === "transformed" ? 1.25 : 1;
            next[s.id] = Math.max(0, Math.round((next[s.id] - s.drainRate * mult) * 10) / 10);
          }
        });
        return next;
      });
    }, 1200);
    return () => window.clearInterval(id);
  }, [isRunning, showReport, siteState]);

  const setNodeState = (id: string, next: NodeState) => {
    setSiteState((prev) => ({ ...prev, [id]: next }));
  };

  const sim = useMemo(() => {
    let revenue = 0;
    let tension = 12;
    let nonRenewableSum = 0;
    let nonRenewableCount = 0;
    let exhaustedCount = 0;

    SITES.forEach((s) => {
      const st = siteState[s.id] ?? "idle";
      const res = reserves[s.id] ?? 100;

      if (!s.renewable) {
        nonRenewableSum += res;
        nonRenewableCount += 1;
        if (res <= 0 && st !== "reclaimed") {
          exhaustedCount += 1;
          tension += 12; // mina esgotada e abandonada contamina solos/águas
        }
      }

      if (res <= 0 && (st === "raw" || st === "transformed") && !s.renewable) {
        return;
      }

      if (st === "raw") {
        revenue += s.rawRevenue;
        tension += s.rawEnv;
      } else if (st === "transformed") {
        revenue += s.transformedRevenue;
        tension += s.transformedEnv;
      } else if (st === "reclaimed") {
        revenue += s.reclaimedRevenue;
        tension += s.reclaimedEnv;
      }
    });

    const avgReserves = Math.round(nonRenewableSum / Math.max(1, nonRenewableCount));
    tension = Math.min(100, Math.max(0, tension));

    const tenStatus: "ok" | "warn" | "danger" =
      tension <= 35 ? "ok" : tension <= 65 ? "warn" : "danger";
    const resStatus: "ok" | "warn" | "danger" =
      avgReserves >= 50 ? "ok" : avgReserves >= 25 ? "warn" : "danger";

    return { revenue, tension, avgReserves, exhaustedCount, tenStatus, resStatus };
  }, [siteState, reserves]);

  const selected = SITES.find((s) => s.id === selectedId) ?? SITES[0];
  const selectedState = siteState[selected.id] ?? "idle";
  const selectedReserve = reserves[selected.id] ?? 100;

  if (showReport) {
    const summary: ScenarioSummary[] = SITES.map((s) => {
      const st = siteState[s.id] ?? "idle";
      const label =
        st === "raw"
          ? "Em bruto"
          : st === "transformed"
          ? "Transformada"
          : st === "reclaimed"
          ? "Requalificada"
          : "Inativa";
      return {
        id: s.id,
        title: s.name,
        rockType: s.unit,
        finalRunoffPct: Math.round(reserves[s.id] ?? 100),
        finalInfiltrationPct: Math.max(0, 100 - sim.tension),
        riskLabel: label,
      };
    });
    return (
      <ReportScreen
        gameTitle="SUBSOLO"
        results={summary}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const metrics: [HudMetric, HudMetric, HudMetric] = [
    {
      label: "Receita Local",
      value: `${sim.revenue} M€`,
      status: sim.revenue >= 30 ? "ok" : "warn",
    },
    {
      label: "Reservas Médias",
      value: `${sim.avgReserves}%`,
      status: sim.resStatus,
    },
    {
      label: "Tensão Ambiental",
      value: `${sim.tension}%`,
      status: sim.tenStatus,
    },
  ];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => {
          setSiteState({
            "neves-corvo": "raw",
            estremoz: "raw",
            "sao-pedro-sul": "reclaimed",
          });
          setReserves(Object.fromEntries(SITES.map((s) => [s.id, 100])));
          setTick(0);
        }}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-4 space-y-4">
        {sim.exhaustedCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              {sim.exhaustedCount} jazida(s) esgotada(s) sem requalificação estão a contaminar solos e águas. Requalifica-as!
            </span>
          </div>
        )}

        {/* Mapa das Unidades Morfoestruturais */}
        <div className="rounded-2xl border border-stone-800 bg-stone-900 p-3">
          <div className="mb-2 flex items-center justify-between text-xs text-stone-400">
            <span>
              Toca numa jazida para gerir o ciclo{" "}
              <CurricularTooltip conceptKey="macico_hesperico" />
            </span>
            <span className="tabular-nums text-stone-500">Ciclo {tick}</span>
          </div>

          <svg viewBox="0 0 320 285" className="w-full max-h-[290px] mx-auto block">
            {/* Silhueta esquemática Portugal Continental */}
            <path
              d="M 168 26 L 235 36 L 252 115 L 246 200 L 232 260 L 175 268 L 155 245 L 145 190 L 160 110 Z"
              fill="#1c1917"
              stroke="#44403c"
              strokeWidth="2"
            />

            {SITES.map((s) => {
              const st = siteState[s.id] ?? "idle";
              const isSelected = s.id === selectedId;
              const res = reserves[s.id] ?? 100;
              const fill =
                res <= 0 && !s.renewable && st !== "reclaimed"
                  ? "#e11d48"
                  : st === "raw"
                  ? "#f59e0b"
                  : st === "transformed"
                  ? "#fb923c"
                  : st === "reclaimed"
                  ? "#10b981"
                  : "#292524";

              return (
                <g
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={isSelected ? 12 : 8.5}
                    fill={fill}
                    stroke={isSelected ? "#fef3c7" : "#fafaf9"}
                    strokeWidth={isSelected ? 2.5 : 1}
                  />
                  <text
                    x={s.x + 14}
                    y={s.y + 3}
                    fill={isSelected ? "#fef3c7" : "#a8a29e"}
                    fontSize="8.5"
                    fontWeight={isSelected ? "700" : "500"}
                  >
                    {s.name.split(" (")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Painel do Nó Selecionado */}
        <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-stone-100">{selected.name}</h2>
              <p className="text-[11px] text-stone-400">
                {selected.unit} ·{" "}
                <CurricularTooltip conceptKey={selected.conceptKey} />
              </p>
            </div>
            <span className="rounded-md bg-stone-800 px-2 py-0.5 text-xs font-semibold text-amber-300 tabular-nums">
              {selected.renewable ? "Renovável" : `Reserva: ${Math.round(selectedReserve)}%`}
            </span>
          </div>

          {!selected.renewable && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
              <div
                className={`h-full transition-all ${
                  selectedReserve > 45
                    ? "bg-amber-400"
                    : selectedReserve > 15
                    ? "bg-orange-500"
                    : "bg-rose-500"
                }`}
                style={{ width: `${selectedReserve}%` }}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setNodeState(selected.id, "idle")}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                selectedState === "idle"
                  ? "border-stone-500 bg-stone-700 text-stone-100"
                  : "border-stone-800 bg-stone-950 text-stone-400"
              }`}
            >
              Inativa
            </button>

            <button
              type="button"
              disabled={!selected.renewable && selectedReserve <= 0}
              onClick={() => setNodeState(selected.id, "raw")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:opacity-40 ${
                selectedState === "raw"
                  ? "border-amber-500 bg-amber-500/20 text-amber-200"
                  : "border-stone-800 bg-stone-950 text-stone-400"
              }`}
            >
              <Pickaxe className="h-3.5 w-3.5" />
              Em bruto
            </button>

            <button
              type="button"
              disabled={!selected.renewable && selectedReserve <= 0}
              onClick={() => setNodeState(selected.id, "transformed")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:opacity-40 ${
                selectedState === "transformed"
                  ? "border-orange-500 bg-orange-500/20 text-orange-200"
                  : "border-stone-800 bg-stone-950 text-stone-400"
              }`}
            >
              <Factory className="h-3.5 w-3.5" />
              Transformar
            </button>

            <button
              type="button"
              onClick={() => setNodeState(selected.id, "reclaimed")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                selectedState === "reclaimed"
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
                  : "border-stone-800 bg-stone-950 text-stone-400"
              }`}
            >
              {selected.renewable ? (
                <Droplets className="h-3.5 w-3.5" />
              ) : (
                <Leaf className="h-3.5 w-3.5" />
              )}
              {selected.renewable ? "Termalismo" : "Requalificar"}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400 transition"
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </main>
    </div>
  );
}
