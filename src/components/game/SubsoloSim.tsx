"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Factory,
  Leaf,
  Pickaxe,
  Droplets,
  AlertTriangle,
  Trophy,
  Target,
  SlidersHorizontal,
  CheckCircle2,
  Circle,
  ArrowRight,
  Lightbulb,
  Flame,
} from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";
import { TitleScreen } from "@/components/shared/TitleScreen";

type NodeState = "idle" | "raw" | "transformed" | "reclaimed";

type MissionId =
  | "valor"
  | "litio"
  | "termal"
  | "marmore"
  | "energia"
  | "equilibrio"
  | "sandbox";

const MISSION_IDS: MissionId[] = [
  "valor",
  "litio",
  "termal",
  "marmore",
  "energia",
  "equilibrio",
];

const SHORT_LABELS: Record<MissionId, string> = {
  valor: "1. Valor",
  litio: "2. Lítio",
  termal: "3. Termas",
  marmore: "4. Mármore",
  energia: "5. Energia",
  equilibrio: "6. Equilíbrio",
  sandbox: "Livre",
};

interface SiteConfig {
  id: string;
  name: string;
  shortName: string;
  unit: string;
  kind: "metallic" | "ornamental" | "industrial" | "litio" | "water" | "energy";
  rawRevenue: number; // M€/ciclo
  transformedRevenue: number;
  reclaimedRevenue: number;
  rawEnv: number;
  transformedEnv: number;
  reclaimedEnv: number;
  drainRate: number; // % reserva perdida por ciclo quando ativa
  renewable?: boolean;
  reclaimedLabel?: string;
  conceptKey: keyof typeof import("@/lib/glossary").MB1_T2_GLOSSARY;
  x: number;
  y: number;
  labelSide?: "left" | "right";
}

const SITES: SiteConfig[] = [
    {
    id: "acores-geotermia",
    name: "Açores (Geotermia)",
    shortName: "Geotermia",
    unit: "Vulcanismo · S. Miguel / Terceira",
    kind: "energy",
    rawRevenue: 8,
    transformedRevenue: 15,
    reclaimedRevenue: 14,
    rawEnv: 3,
    transformedEnv: 4,
    reclaimedEnv: -10,
    drainRate: 0,
    renewable: true,
    reclaimedLabel: "Geotermia",
    conceptKey: "energia_geotermica",
    x: -10,
    y: 54,
    labelSide: "right",

  },

  {
    id: "litio-norte",
    name: "Norte (Lítio a Céu Aberto)",
    shortName: "Lítio Norte",
    unit: "Maciço Hespérico",
    kind: "litio",
    rawRevenue: 19,
    transformedRevenue: 30,
    reclaimedRevenue: 6,
    rawEnv: 28,
    transformedEnv: 32,
    reclaimedEnv: -10,
    drainRate: 3,
    conceptKey: "jazida",
    x: 186,
    y: 52,
    labelSide: "right",
  },
  {
    id: "sao-pedro-sul",
    name: "S. Pedro do Sul (Termas/Águas)",
    shortName: "S. Pedro Sul",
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
    reclaimedLabel: "Termalismo",
    conceptKey: "termalismo",
    x: 156,
    y: 94,
    labelSide: "left",
  },
  {
    id: "panasqueira",
    name: "Panasqueira (Volfrâmio)",
    shortName: "Panasqueira",
    unit: "Maciço Hespérico",
    kind: "metallic",
    rawRevenue: 12,
    transformedRevenue: 21,
    reclaimedRevenue: 5,
    rawEnv: 14,
    transformedEnv: 18,
    reclaimedEnv: -7,
    drainRate: 2,
    conceptKey: "jazida",
    x: 182,
    y: 126,
    labelSide: "right",
  },
  {
    id: "tejo-cimento",
    name: "Bacia do Tejo (Calcário/Argila)",
    shortName: "Bacia do Tejo",
    unit: "Bacia Sedimentar",
    kind: "industrial",
    rawRevenue: 7,
    transformedRevenue: 13,
    reclaimedRevenue: 3,
    rawEnv: 11,
    transformedEnv: 14,
    reclaimedEnv: -4,
    drainRate: 1.6,
    conceptKey: "recursos_endogenos",
    x: 138,
    y: 174,
    labelSide: "left",
  },
  {
    id: "estremoz",
    name: "Estremoz (Mármore)",
    shortName: "Estremoz",
    unit: "Maciço Hespérico",
    kind: "ornamental",
    rawRevenue: 10,
    transformedRevenue: 18,
    reclaimedRevenue: 4,
    rawEnv: 10,
    transformedEnv: 12,
    reclaimedEnv: -5,
    drainRate: 1.6,
    conceptKey: "industria_extrativa",
    x: 198,
    y: 184,
    labelSide: "right",
  },
  {
    id: "sines-energia",
    name: "Sines (Petróleo / Gás Importado)",
    shortName: "Sines (Imp.)",
    unit: "Recurso Exógeno · Importação",
    kind: "energy",
    rawRevenue: 20,
    transformedRevenue: 28,
    reclaimedRevenue: 4,
    rawEnv: 26,
    transformedEnv: 34,
    reclaimedEnv: -6,
    drainRate: 2.5,
    reclaimedLabel: "Reduzir / Transição",
    conceptKey: "recursos_exogenos",
    x: 138,
    y: 222,
    labelSide: "left",
  },
  {
    id: "neves-corvo",
    name: "Neves-Corvo (Cobre/Zinco)",
    shortName: "Neves-Corvo",
    unit: "Maciço Hespérico",
    kind: "metallic",
    rawRevenue: 14,
    transformedRevenue: 24,
    reclaimedRevenue: 6,
    rawEnv: 16,
    transformedEnv: 20,
    reclaimedEnv: -8,
    drainRate: 2.2,
    conceptKey: "macico_hesperico",
    x: 172,
    y: 244,
    labelSide: "right",
  },
];

interface MissionConfig {
  id: MissionId;
  step?: string;
  label: string;
  context: string;
  hint: string;
  synthesis: string;
  initialState: Record<string, NodeState>;
  initialFocus: string;
  nextId?: MissionId;
}

const MISSIONS: MissionConfig[] = [
  {
    id: "valor",
    step: "1/6",
    label: "Valor Acrescentado",
    context:
      "Em Neves-Corvo, exportar minério em bruto gera pouco retorno. Transforma o minério localmente mantendo a tensão ambiental controlada.",
    hint: "Seleciona Neves-Corvo e passa para 'Transformar' (+20%). Para baixar a tensão para ≤ 18%, compensa noutro local (ex.: 'Termalismo' em S. Pedro do Sul ou 'Geotermia' nos Açores).",
    synthesis:
      "Transformar os recursos minerais em Portugal aumenta o valor acrescentado e a receita local, mas exige compensação ambiental para não degradar o território.",
    initialState: {
      "neves-corvo": "raw",
      estremoz: "idle",
      "sao-pedro-sul": "idle",
    },
    initialFocus: "neves-corvo",
    nextId: "litio",
  },
  {
    id: "litio",
    step: "2/6",
    label: "O Dilema do Lítio",
    context:
      "A mina a céu aberto no Norte dá muita receita, mas dispara o impacto ambiental. Requalifica a zona ou compensa com renováveis sem perder receita.",
    hint: "Requalificar o Lítio Norte desce logo a tensão; para manter a receita ≥ 30 M€, ativa Neves-Corvo em 'Transformar' e S. Pedro do Sul ou Açores.",
    synthesis:
      "A exploração de lítio a céu aberto é estratégica para a transição energética, mas gera forte conflito ambiental e paisagístico que exige gestão cuidada.",
    initialState: {
      "litio-norte": "transformed",
      "neves-corvo": "idle",
      "sao-pedro-sul": "idle",
    },
    initialFocus: "litio-norte",
    nextId: "termal",
  },
  {
    id: "termal",
    step: "3/6",
    label: "Recurso Renovável",
    context:
      "As águas termais não esgotam. Ativa o Termalismo em S. Pedro do Sul e mantém a tensão ambiental do país abaixo de 25%.",
    hint: "Seleciona S. Pedro do Sul e escolhe 'Termalismo'. Podes manter as outras minas inativas ou requalificadas.",
    synthesis:
      "Os recursos hidrominerais (termas) são endógenos e renováveis: geram riqueza e turismo com baixíssimo impacto ambiental.",
    initialState: {
      "sao-pedro-sul": "idle",
      estremoz: "raw",
      panasqueira: "raw",
    },
    initialFocus: "sao-pedro-sul",
    nextId: "marmore",
  },
  {
    id: "marmore",
    step: "4/6",
    label: "Maciço vs. Bacia",
    context:
      "Explora Estremoz (mármore no Maciço Hespérico) e a Bacia do Tejo (calcário/argila) com transformação, mantendo a tensão ≤ 35%.",
    hint: "Coloca Estremoz e Bacia do Tejo em 'Transformar', depois ativa 'Geotermia' nos Açores ou 'Requalificar' outra jazida para baixar a tensão.",
    synthesis:
      "O Maciço Hespérico concentra minerais metálicos e rochas ornamentais; as Bacias Sedimentares fornecem rochas industriais essenciais à construção.",
    initialState: {
      estremoz: "raw",
      "tejo-cimento": "raw",
      "sao-pedro-sul": "idle",
    },
    initialFocus: "estremoz",
    nextId: "energia",
  },
  {
    id: "energia",
    step: "5/6",
    label: "Transição Energética",
    context:
      "Portugal importa petróleo e gás natural por Sines (dependência de 70%–90%). Ativa a Geotermia nos Açores e reduz a dependência fóssil em Sines mantendo a tensão ≤ 20%.",
    hint: "Seleciona os Açores e escolhe 'Geotermia'. Depois seleciona Sines e muda para 'Inativa' ou 'Reduzir / Transição'.",
    synthesis:
      "Apostar em recursos energéticos renováveis e endógenos (como a geotermia nos Açores) reduz a dependência externa e as emissões poluentes dos combustíveis fósseis importados.",
    initialState: {
      "sines-energia": "raw",
      "acores-geotermia": "idle",
      "neves-corvo": "idle",
    },
    initialFocus: "acores-geotermia",
    nextId: "equilibrio",
  },
  {
    id: "equilibrio",
    step: "6/6",
    label: "Gestão Nacional",
    context:
      "Desafio final: alcança uma receita ≥ 50 M€/ciclo com tensão ambiental ≤ 35% e sem nenhuma jazida esgotada ao abandono.",
    hint: "Combina 'Geotermia' nos Açores + 'Termalismo' em S. Pedro do Sul com 2 ou 3 jazidas transformadas e 'Reduzir / Transição' em Sines.",
    synthesis:
      "Uma política sustentável de recursos do subsolo equilibra crescimento económico, uso racional de reservas finitas, transição energética e requalificação ambiental.",
    initialState: {
      "neves-corvo": "raw",
      panasqueira: "raw",
      "sines-energia": "raw",
      "acores-geotermia": "idle",
      "sao-pedro-sul": "reclaimed",
    },
    initialFocus: "neves-corvo",
    nextId: "sandbox",
  },
  {
    id: "sandbox",
    label: "Modo Livre",
    context:
      "Explora livremente todas as jazidas continentais, a energia importada em Sines e a geotermia nos Açores.",
    hint: "Deixa uma mina ativa até esgotar (0%) para ver o efeito da contaminação — depois clica em 'Requalificar'.",
    synthesis:
      "A gestão do subsolo português exige equilibrar a finitude das jazidas minerais, a dependência energética externa e o aproveitamento dos recursos endógenos renováveis.",
    initialState: {
      "neves-corvo": "raw",
      "sines-energia": "raw",
      "acores-geotermia": "reclaimed",
      "sao-pedro-sul": "reclaimed",
    },
    initialFocus: "neves-corvo",
  },
];

interface GoalCheck {
  label: string;
  done: boolean;
}

function playSuccessChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.08 + 0.35
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.36);
    });
  } catch {
    // Sem suporte ou áudio bloqueado pelo browser
  }
}

export function SubsoloSim() {
  const [started, setStarted] = useState(false);
  const [missionId, setMissionId] = useState<MissionId>("valor");
  const [siteState, setSiteState] = useState<Record<string, NodeState>>(
    MISSIONS[0].initialState
  );
  const [reserves, setReserves] = useState<Record<string, number>>(() =>
    Object.fromEntries(SITES.map((s) => [s.id, 100]))
  );
  const [selectedId, setSelectedId] = useState<string>(MISSIONS[0].initialFocus);
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [holdProgress, setHoldProgress] = useState(0);

  const [isRunning, setIsRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [showReport, setShowReport] = useState(false);

  const activeMission =
    MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];

  const selectMission = (id: MissionId) => {
    const cfg = MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
    setMissionId(id);
    setSiteState({ ...cfg.initialState });
    setReserves(Object.fromEntries(SITES.map((s) => [s.id, 100])));
    setSelectedId(cfg.initialFocus);
    setShowHint(false);
    setHoldProgress(0);
    setTick(0);
  };

  const setNodeState = (id: string, next: NodeState) => {
    setSiteState((prev) => ({ ...prev, [id]: next }));
  };

  const sim = useMemo(() => {
    let revenue = 0;
    let tension = 0; // Base 0% para transparência total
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
          tension += 12;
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

    const avgReserves = Math.round(
      nonRenewableSum / Math.max(1, nonRenewableCount)
    );
    tension = Math.min(100, Math.max(0, tension));

    let checks: GoalCheck[] = [];
    if (missionId === "valor") {
      checks = [
        {
          label: "Neves-Corvo em 'Transformar'",
          done: siteState["neves-corvo"] === "transformed",
        },
        {
          label: `Tensão ≤ 18% (atual: ${tension}%)`,
          done: tension <= 18,
        },
      ];
    } else if (missionId === "litio") {
      checks = [
        {
          label: `Receita ≥ 30 M€ (atual: ${revenue} M€)`,
          done: revenue >= 30,
        },
        {
          label: `Tensão ≤ 35% (atual: ${tension}%)`,
          done: tension <= 35,
        },
      ];
    } else if (missionId === "termal") {
      checks = [
        {
          label: "S. Pedro do Sul em 'Termalismo'",
          done: siteState["sao-pedro-sul"] === "reclaimed",
        },
        {
          label: `Tensão ≤ 25% (atual: ${tension}%)`,
          done: tension <= 25,
        },
      ];
    } else if (missionId === "marmore") {
      checks = [
        {
          label: "Estremoz + Tejo em 'Transformar'",
          done:
            siteState["estremoz"] === "transformed" &&
            siteState["tejo-cimento"] === "transformed",
        },
        {
          label: `Tensão ≤ 35% (atual: ${tension}%)`,
          done: tension <= 35,
        },
      ];
    } else if (missionId === "energia") {
      const sinesReduced =
        (siteState["sines-energia"] ?? "idle") === "idle" ||
        siteState["sines-energia"] === "reclaimed";
      checks = [
        {
          label: "Açores em 'Geotermia'",
          done: siteState["acores-geotermia"] === "reclaimed",
        },
        {
          label: "Sines reduzida / inativa",
          done: sinesReduced,
        },
        {
          label: `Tensão ≤ 20% (atual: ${tension}%)`,
          done: tension <= 20,
        },
      ];
    } else if (missionId === "equilibrio") {
      checks = [
        {
          label: `Receita ≥ 50 M€ (atual: ${revenue} M€)`,
          done: revenue >= 50,
        },
        {
          label: `Tensão ≤ 35% (atual: ${tension}%)`,
          done: tension <= 35,
        },
        {
          label: "0 jazidas abandonadas",
          done: exhaustedCount === 0,
        },
      ];
    }

    const checksAllDone =
      missionId !== "sandbox" &&
      checks.length > 0 &&
      checks.every((c) => c.done);

    const tenStatus: "ok" | "warn" | "danger" =
      tension <= 35 ? "ok" : tension <= 65 ? "warn" : "danger";
    const resStatus: "ok" | "warn" | "danger" =
      avgReserves >= 50 ? "ok" : avgReserves >= 25 ? "warn" : "danger";

    return {
      revenue,
      tension,
      avgReserves,
      exhaustedCount,
      tenStatus,
      resStatus,
      checks,
      checksAllDone,
    };
  }, [siteState, reserves, missionId]);

  useEffect(() => {
    if (!started || !isRunning || showReport) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      setReserves((prev) => {
        const next = { ...prev };
        SITES.forEach((s) => {
          if (s.renewable) return;
          const st = siteState[s.id] ?? "idle";
          if (st === "raw" || st === "transformed") {
            const mult = st === "transformed" ? 1.2 : 1;
            next[s.id] = Math.max(
              0,
              Math.round((next[s.id] - s.drainRate * mult) * 10) / 10
            );
          }
        });
        return next;
      });

      if (sim.checksAllDone) {
        setHoldProgress((p) => Math.min(100, p + 40));
      } else {
        setHoldProgress((p) => Math.max(0, p - 40));
      }
    }, 1200);
    return () => window.clearInterval(id);
  }, [started, isRunning, showReport, siteState, sim.checksAllDone]);

  const missionMet =
    Boolean(completed[missionId]) ||
    (sim.checksAllDone && holdProgress >= 100);

  useEffect(() => {
    if (sim.checksAllDone && holdProgress >= 100 && !completed[missionId]) {
      setCompleted((prev) => ({ ...prev, [missionId]: true }));
      playSuccessChime();
    }
  }, [sim.checksAllDone, holdProgress, missionId, completed]);

  const completedCount = MISSION_IDS.filter((id) => completed[id]).length;
  const selected = SITES.find((s) => s.id === selectedId) ?? SITES[0];
  const selectedState = siteState[selected.id] ?? "idle";
  const selectedReserve = reserves[selected.id] ?? 100;
  const selectedReclaimedLabel = selected.reclaimedLabel ?? "Requalificar";

  if (!started) {
    return (
      <TitleScreen
        title="SUBSOLO"
        subtitle="Recursos Endógenos · Energia · Requalificação"
        description="Gere as principais jazidas minerais e termais de Portugal Continental, a importação energética em Sines e a geotermia nos Açores. Decide onde extrair, transformar, reduzir a dependência externa e requalificar."
        features={[
          {
            title: "1. Toca nas jazidas",
            description:
              "Explora o Maciço Hespérico, a Bacia do Tejo, Sines e o encarte dos Açores.",
          },
          {
            title: "2. Supera 6 missões",
            description:
              "Do valor acrescentado em Neves-Corvo à transição energética e equilíbrio nacional.",
          },
          {
            title: "3. Regista a evidência",
            description:
              "Gera o relatório final com nota de 0 a 20 e síntese causa-efeito.",
          },
        ]}
        onStart={() => setStarted(true)}
      />
    );
  }

  if (showReport) {
    const summary: ScenarioSummary[] = SITES.map((s) => {
      const st = siteState[s.id] ?? "idle";
      const label =
        st === "raw"
          ? "Em bruto"
          : st === "transformed"
          ? "Transformada"
          : st === "reclaimed"
          ? s.reclaimedLabel ?? "Requalificada"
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
        completedMissions={completedCount}
        totalMissions={MISSION_IDS.length}
        missionLog={MISSION_IDS.map((id) => ({
          id,
          label: SHORT_LABELS[id],
          done: Boolean(completed[id]),
        }))}
        synthesisNote={activeMission.synthesis}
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
      label: "Reservas",
      value: `${sim.avgReserves}%`,
      status: sim.resStatus,
    },
    {
      label: "Tensão Amb.",
      value: `${sim.tension}%`,
      status: sim.tenStatus,
    },
  ];

  const selectedRevenue =
    selectedState === "raw"
      ? selected.rawRevenue
      : selectedState === "transformed"
      ? selected.transformedRevenue
      : selectedState === "reclaimed"
      ? selected.reclaimedRevenue
      : 0;

  const selectedEnv =
    selectedState === "raw"
      ? selected.rawEnv
      : selectedState === "transformed"
      ? selected.transformedEnv
      : selectedState === "reclaimed"
      ? selected.reclaimedEnv
      : 0;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => selectMission(missionId)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4 pb-24 space-y-4">
        {/* Seletor de Missões */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MISSIONS.map((m) => {
            const active = m.id === missionId;
            const isDone = Boolean(completed[m.id]);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMission(m.id)}
                className={`inline-flex shrink-0 sm:flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium transition ${
                  active
                    ? "bg-amber-500 text-stone-950 font-semibold shadow-[0_0_16px_rgba(245,158,11,0.22)]"
                    : isDone
                    ? "bg-emerald-950/50 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-950/80"
                    : "bg-stone-900/90 text-stone-400 border border-stone-800/90 hover:border-stone-700 hover:text-stone-200"
                }`}
              >
                {m.id === "sandbox" ? (
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                ) : isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : null}
                <span>{SHORT_LABELS[m.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Card de Missão Ativa */}
        <div
          className={`relative overflow-hidden rounded-2xl border p-4 transition ${
            missionMet
              ? "border-emerald-500/40 bg-gradient-to-br from-emerald-950/40 via-stone-900/80 to-stone-950"
              : "border-stone-800/90 bg-gradient-to-br from-stone-900/95 via-stone-900/75 to-stone-950"
          }`}
        >
          <div
            className={`absolute inset-y-0 left-0 w-1 ${
              missionMet ? "bg-emerald-400" : "bg-amber-500"
            }`}
          />

          <div className="flex flex-col gap-3 pl-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                      missionMet
                        ? "bg-emerald-500/15 text-emerald-400 animate-pulse"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {missionMet ? (
                      <Trophy className="h-4 w-4" />
                    ) : (
                      <Target className="h-4 w-4" />
                    )}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-sm font-bold text-stone-100">
                      {activeMission.label}
                    </h2>
                    {activeMission.step && (
                      <span className="text-[11px] font-medium text-stone-500 tabular-nums">
                        Missão {activeMission.step}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                    showHint
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                      : "border-stone-700/80 bg-stone-950/80 text-amber-300 hover:bg-stone-800"
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showHint ? "Fechar dica" : "Dica"}
                </button>
              </div>

              <p className="text-xs leading-relaxed text-stone-400">
                {activeMission.context}
              </p>

              {showHint && (
                <p className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-3 py-2 text-[11px] leading-relaxed text-amber-200">
                  {activeMission.hint}
                </p>
              )}

              {missionMet && (
                <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/35 px-3 py-2 text-[11px] leading-relaxed text-emerald-200">
                  {activeMission.synthesis}
                </p>
              )}

              {sim.checks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {sim.checks.map((chk, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        chk.done
                          ? "border-emerald-500/40 bg-emerald-950/45 text-emerald-300"
                          : "border-amber-500/30 bg-amber-950/20 text-amber-200"
                      }`}
                    >
                      {chk.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-amber-400/70" />
                      )}
                      {chk.label}
                    </span>
                  ))}
                </div>
              )}

              {sim.checksAllDone && !missionMet && (
                <div className="pt-1 space-y-1">
                  <div className="flex justify-between text-[10px] font-medium text-emerald-300">
                    <span>A validar equilíbrio…</span>
                    <span>{Math.round(holdProgress)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-950">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${holdProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {missionMet && activeMission.nextId && (
              <button
                type="button"
                onClick={() => selectMission(activeMission.nextId!)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-stone-950 transition hover:bg-emerald-400"
              >
                {activeMission.nextId === "sandbox"
                  ? "Modo Livre"
                  : "Próxima Missão"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Alerta de jazida abandonada */}
        {sim.exhaustedCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              {sim.exhaustedCount} jazida(s) esgotada(s) sem requalificação
              estão a contaminar solos e águas. Requalifica-as!
            </span>
          </div>
        )}

        {/* Layout lado a lado: Mapa (esq) + Painel da Jazida (dir) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          {/* Mapa de Portugal Continental + Encarte Açores */}
          <div className="overflow-hidden rounded-2xl border border-stone-800/80 bg-stone-900 shadow-xl lg:col-span-7">
            <div className="flex items-center justify-between border-b border-stone-800/70 px-4 py-2.5 text-xs text-stone-400">
              <span>
                Portugal · <CurricularTooltip conceptKey="macico_hesperico" />
              </span>
              <span className="tabular-nums text-[11px] text-stone-500">
                Ciclo {tick}
              </span>
            </div>

              <svg
              viewBox="-55 0 395 290"
              className="mx-auto block w-full max-h-[340px] py-2 select-none"
            >
              {/* Encarte RA Açores (Geotermia) */}
              <rect
                x="-42"
                y="24"
                width="102"
                height="56"
                rx="8"
                fill="#1c1917"
                fillOpacity="0.85"
                stroke="#44403c"
                strokeDasharray="3 2"
                strokeWidth="1"
              />
              <text
                x="-34"
                y="37"
                fill="#a8a29e"
                fontSize="8"
                fontWeight="600"
              >
                RA AÇORES
              </text>
              <path
                d="M -34 56 Q -26 49 -19 56 Q -26 61 -34 56 Z"
                fill="#292524"
                stroke="#57534e"
                strokeWidth="0.9"
              />

              {/* Contorno simplificado real de Portugal Continental */}
              <path
                d="
                  M 148 22
                  L 168 18 L 195 24 L 222 22 L 226 40
                  L 218 58 L 224 76 L 214 96 L 220 116
                  L 212 134 L 218 156 L 222 174 L 214 196
                  L 206 218 L 210 236 L 204 252 L 212 266
                  L 184 268 L 164 274 L 146 270 L 142 254
                  L 148 232 L 138 214 L 136 198 L 122 192
                  L 126 178 L 118 172 L 124 156 L 132 132
                  L 136 106 L 142 78 L 138 52 Z
                "
                fill="#1c1917"
                stroke="#57534e"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              {/* Bacia Sedimentar do Tejo */}
              <ellipse
                cx="144"
                cy="176"
                rx="22"
                ry="28"
                fill="#292524"
                fillOpacity="0.7"
                stroke="#78716c"
                strokeDasharray="3 3"
                strokeWidth="1"
              />

              {SITES.map((s) => {
                const st = siteState[s.id] ?? "idle";
                const isSelected = s.id === selectedId;
                const res = reserves[s.id] ?? 100;
                const isExhausted =
                  res <= 0 && !s.renewable && st !== "reclaimed";

                const fill = isExhausted
                  ? "#e11d48"
                  : st === "raw"
                  ? "#f59e0b"
                  : st === "transformed"
                  ? "#38bdf8"
                  : st === "reclaimed"
                  ? "#10b981"
                  : "#292524";

                const ringR = isSelected ? 13 : 10;
                const ringCirc = 2 * Math.PI * ringR;
                const ringDash = s.renewable
                  ? ringCirc
                  : (res / 100) * ringCirc;

                const isLeft = s.labelSide === "left";
                const textX = isLeft ? s.x - 16 : s.x + 15;
                const textAnchor = isLeft ? "end" : "start";

                return (
                  <g
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={17}
                        fill={fill}
                        fillOpacity="0.18"
                      />
                    )}

                    {/* Anel de progresso da reserva */}
                    {!s.renewable && (
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={ringR}
                        fill="none"
                        stroke={res <= 25 ? "#fb7185" : "#44403c"}
                        strokeWidth="1.5"
                        strokeDasharray={`${ringDash} ${ringCirc}`}
                        transform={`rotate(-90 ${s.x} ${s.y})`}
                        opacity={0.85}
                      />
                    )}

                    <circle
                      cx={s.x}
                      cy={s.y}
                      r={isSelected ? 9 : 7}
                      fill={fill}
                      stroke={isSelected ? "#fef3c7" : "#fafaf9"}
                      strokeWidth={isSelected ? 2 : 1}
                    />

                    <text
                      x={textX}
                      y={s.y - 1}
                      fill={isSelected ? "#fef3c7" : "#d6d3d1"}
                      fontSize="9"
                      fontWeight={isSelected ? "700" : "500"}
                      textAnchor={textAnchor}
                    >
                      {s.shortName}
                    </text>
                    <text
                      x={textX}
                      y={s.y + 9}
                      fill={
                        s.renewable
                          ? "#34d399"
                          : res <= 25
                          ? "#fb7185"
                          : "#78716c"
                      }
                      fontSize="7.5"
                      textAnchor={textAnchor}
                    >
                      {s.renewable ? "Renovável" : `${Math.round(res)}%`}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Legenda visual com cores bem distintas */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-stone-800/70 bg-stone-950/60 px-4 py-2 text-[10px] text-stone-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Em bruto
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                Transformada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Requalificada / Renovável
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Esgotada
              </span>
            </div>
          </div>

          {/* Painel da Jazida Selecionada */}
          <div className="rounded-2xl border border-stone-800/80 bg-stone-900/85 p-4 space-y-4 lg:col-span-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-stone-100">
                  {selected.name}
                </h2>
                <p className="text-[11px] text-stone-400">
                  <CurricularTooltip
                    conceptKey={selected.conceptKey}
                    label={selected.unit}
                  />
                </p>
              </div>
              <span
                className={`rounded-md px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                  selected.renewable
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                    : selectedReserve <= 25
                    ? "bg-rose-950/60 text-rose-300 border border-rose-500/30"
                    : "bg-stone-800 text-amber-300"
                }`}
              >
                {selected.renewable
                  ? "Renovável"
                  : `Reserva: ${Math.round(selectedReserve)}%`}
              </span>
            </div>

            {!selected.renewable && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
                <div
                  className={`h-full transition-all duration-500 ${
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

            {/* Resumo rápido de impacto da jazida */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 px-3 py-2">
                <span className="block text-[10px] text-stone-500">
                  Receita atual
                </span>
                <span className="font-semibold text-amber-300 tabular-nums">
                  {selectedRevenue} M€/ciclo
                </span>
              </div>
              <div className="rounded-xl border border-stone-800 bg-stone-950/80 px-3 py-2">
                <span className="block text-[10px] text-stone-500">
                  Impacto ambiental
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    selectedEnv < 0
                      ? "text-emerald-400"
                      : selectedEnv > 15
                      ? "text-rose-400"
                      : "text-stone-200"
                  }`}
                >
                  {selectedEnv > 0 ? `+${selectedEnv}` : selectedEnv}% tensão
                </span>
              </div>
            </div>

            {/* Ações */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNodeState(selected.id, "idle")}
                className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  selectedState === "idle"
                    ? "border-stone-500 bg-stone-700 text-stone-100"
                    : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                }`}
              >
                Inativa
              </button>

              <button
                type="button"
                disabled={!selected.renewable && selectedReserve <= 0}
                onClick={() => setNodeState(selected.id, "raw")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition disabled:opacity-40 ${
                  selectedState === "raw"
                    ? "border-amber-500 bg-amber-500/20 text-amber-200"
                    : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                }`}
              >
                <Pickaxe className="h-3.5 w-3.5" />
                Em bruto
              </button>

              <button
                type="button"
                disabled={!selected.renewable && selectedReserve <= 0}
                onClick={() => setNodeState(selected.id, "transformed")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition disabled:opacity-40 ${
                  selectedState === "transformed"
                    ? "border-sky-400 bg-sky-500/20 text-sky-200"
                    : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                }`}
              >
                <Factory className="h-3.5 w-3.5" />
                Transformar
              </button>

              <button
                type="button"
                onClick={() => setNodeState(selected.id, "reclaimed")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  selectedState === "reclaimed"
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
                    : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                }`}
              >
                {selected.id === "acores-geotermia" ? (
                  <Flame className="h-3.5 w-3.5" />
                ) : selected.renewable ? (
                  <Droplets className="h-3.5 w-3.5" />
                ) : (
                  <Leaf className="h-3.5 w-3.5" />
                )}
                {selectedReclaimedLabel}
              </button>
            </div>

            {/* Comparação direta das opções para esta jazida */}
            <div className="rounded-xl border border-stone-800/90 bg-stone-950/70 p-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                Previsão por estado
              </p>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-lg bg-stone-900/90 px-2 py-1.5">
                  <span className="block text-[10px] text-amber-400 font-medium">
                    Em bruto
                  </span>
                  <span className="text-stone-200 tabular-nums">
                    {selected.rawRevenue} M€
                  </span>
                  <span className="block text-[10px] text-stone-500 tabular-nums">
                    +{selected.rawEnv}% tensão
                  </span>
                </div>
                <div className="rounded-lg bg-stone-900/90 px-2 py-1.5">
                  <span className="block text-[10px] text-sky-400 font-medium">
                    Transformar
                  </span>
                  <span className="text-stone-200 tabular-nums">
                    {selected.transformedRevenue} M€
                  </span>
                  <span className="block text-[10px] text-stone-500 tabular-nums">
                    +{selected.transformedEnv}% tensão
                  </span>
                </div>
                <div className="rounded-lg bg-stone-900/90 px-2 py-1.5">
                  <span className="block text-[10px] text-emerald-400 font-medium">
                    {selectedReclaimedLabel}
                  </span>
                  <span className="text-stone-200 tabular-nums">
                    {selected.reclaimedRevenue} M€
                  </span>
                  <span className="block text-[10px] text-emerald-400/90 tabular-nums">
                    {selected.reclaimedEnv}% tensão
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-800/80 bg-stone-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-end px-4 py-3">
          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-amber-400"
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </footer>
    </div>
  );
}
