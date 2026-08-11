/**
 * One-page live dashboard for soft launch + art + KPI.
 * Open at /ops — share with publishers / internal.
 */
import { useCallback, useMemo, useState } from "react";
import {
  buildLiveDashboard,
  dashboardMarkdown,
  loadUaPaste,
  saveUaPaste,
  type UaPaste,
} from "../lib/ops/liveDashboard";
import { GAME_IDENTITY } from "../game/config";
import { paintOpsShareCard } from "../game/systems/deep10Pack";
import { softKpiTruth, paintStoreFrame, PACK_AB } from "../game/systems/packAB";
import { uaRunbookMarkdown, paintUaRunbookCard, UA_RUNBOOK, AUDIT_PACK } from "../game/systems/auditPackP012";
import {
  SOFT_OPS,
  STORE_LISTING_EN,
  softMarketBoard,
  soft14DayPlan,
  softOpsSummary,
  storeListingMarkdown,
  SOFT_SMOKE,
  runSoftSmokeAuto,
} from "../game/systems/softOpsV360";
import {
  VAL_LIFT,
  loadSoftLivePastes,
  saveSoftLivePaste,
  evaluateSoftPhLive,
  softPhDayChecklist,
  ASO_VIDEO,
  asoVideoScript,
  PROD_ART,
  valuationChecklist,
  type SoftLivePaste,
} from "../game/systems/valuationLiftV363";

// valuation lift helpers used in Soft PH Live panel

function SoftPhLivePanel() {
  const [pastes, setPastes] = useState(() => loadSoftLivePastes());
  const [spend, setSpend] = useState(100);
  const [installs, setInstalls] = useState(200);
  const [cpi, setCpi] = useState(0.8);
  const [d1, setD1] = useState(42);
  const [boss, setBoss] = useState(38);
  const light = evaluateSoftPhLive(pastes);
  return (
    <div className="mt-2 space-y-2">
      <div className={`rounded-xl px-3 py-2 text-sm font-black ${
        light.label === "GREEN" ? "bg-emerald-500/25 text-emerald-100" :
        light.label === "YELLOW" ? "bg-amber-500/25 text-amber-100" : "bg-rose-500/25 text-rose-100"
      }`}>
        {light.label} · score {light.score} · {light.scaleAdvice}
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <label className="flex flex-col gap-0.5">Spend $<input className="rounded bg-black/40 px-2 py-1" type="number" value={spend} onChange={(e) => setSpend(+e.target.value)} /></label>
        <label className="flex flex-col gap-0.5">Installs<input className="rounded bg-black/40 px-2 py-1" type="number" value={installs} onChange={(e) => setInstalls(+e.target.value)} /></label>
        <label className="flex flex-col gap-0.5">CPI $<input className="rounded bg-black/40 px-2 py-1" type="number" step="0.01" value={cpi} onChange={(e) => setCpi(+e.target.value)} /></label>
        <label className="flex flex-col gap-0.5">D1 %<input className="rounded bg-black/40 px-2 py-1" type="number" value={d1} onChange={(e) => setD1(+e.target.value)} /></label>
        <label className="flex flex-col gap-0.5">Boss S1 %<input className="rounded bg-black/40 px-2 py-1" type="number" value={boss} onChange={(e) => setBoss(+e.target.value)} /></label>
      </div>
      <button
        type="button"
        className="min-h-10 w-full rounded-xl bg-amber-400/90 text-xs font-black text-slate-900"
        onClick={() => {
          const row: SoftLivePaste = {
            date: new Date().toISOString().slice(0, 10),
            spendUsd: spend,
            installs,
            cpi,
            d1Rate: d1 / 100,
            bossS1Reach: boss / 100,
          };
          setPastes(saveSoftLivePaste(row));
        }}
      >
        PASTE DAY METRICS
      </button>
      <div className="space-y-1">
        {light.gates.map((g) => (
          <div key={g.id} className="flex justify-between text-[11px]">
            <span>{g.ok ? "✓" : "✗"} {g.id}</span>
            <span className="text-white/60">{g.value} · target {g.target}</span>
          </div>
        ))}
      </div>
      <div className="text-[11px] text-white/65">
        {light.next.map((n) => <div key={n}>→ {n}</div>)}
      </div>
      {pastes[0] && (
        <div className="text-[10px] text-white/45">Latest {pastes[0].date} · ${pastes[0].cpi} CPI · {(pastes[0].d1Rate*100).toFixed(0)}% D1</div>
      )}
    </div>
  );
}


export function LiveDashboardPage() {
  const [ua, setUa] = useState<UaPaste>(() => loadUaPaste());
  const [tick, setTick] = useState(0);
  const [shareCard, setShareCard] = useState<string | null>(null);
  const model = useMemo(() => buildLiveDashboard(ua), [ua, tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const setField = (key: keyof UaPaste, raw: string) => {
    const n = raw === "" ? undefined : Number(raw);
    const next = { ...ua, [key]: Number.isFinite(n as number) ? n : undefined };
    setUa(next);
    saveUaPaste(next);
  };

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(dashboardMarkdown(model));
    } catch {
      /* */
    }
  };

  const labelColor =
    model.soft.label === "GREEN" ? "#34d399" : model.soft.label === "YELLOW" ? "#fbbf24" : "#f87171";

  return (
    <div className="min-h-screen bg-[#0c1210] text-[#f2f5f0] antialiased">
      <div className="mx-auto max-w-3xl px-4 py-6 pb-16">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="text-[10px] font-black tracking-[0.25em] text-cyan-400">LIVE DASHBOARD</div>
            <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
              {model.title}
            </h1>
            <p className="mt-1 text-sm text-white/55">
              v{model.version} · {model.build} · soft markets PH/ID/BR/TR/MX
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div
              className="rounded-2xl px-4 py-2 text-center font-black ring-2"
              style={{ color: labelColor, borderColor: labelColor, background: "rgba(0,0,0,0.4)" }}
            >
              <div className="text-[10px] tracking-widest opacity-80">SOFT VERDICT</div>
              <div className="text-xl">
                {model.soft.label} · {model.soft.score}
              </div>
              <div className="text-[10px] font-bold opacity-90">
                GREEN LIGHT {model.soft.greenLight ? "YES" : "NO"}
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href="/"
                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold ring-1 ring-white/15"
              >
                ← Game
              </a>
              <button
                type="button"
                onClick={refresh}
                className="rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-200 ring-1 ring-cyan-400/30"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => void copyMd()}
                className="rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-100 ring-1 ring-amber-400/30"
              >
                Copy MD
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    const url = paintOpsShareCard({
                      label: model.soft.label,
                      score: model.soft.score,
                      green: model.soft.greenLight,
                      markets: model.soft.markets.map((m) => m.code).join("·"),
                      version: model.version,
                    });
                    setShareCard(url);
                  } catch { /* */ }
                }}
                className="rounded-xl bg-fuchsia-500/20 px-3 py-2 text-xs font-bold text-fuchsia-100 ring-1 ring-fuchsia-400/30"
              >
                Share Card
              </button>
            </div>
          </div>
        </header>

        
        
        {/* Valuation Lift · Soft PH Live */}
        <section className="mt-5 rounded-2xl bg-amber-950/40 p-4 ring-1 ring-amber-400/35">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-amber-300">
            SOFT PH LIVE · {VAL_LIFT.version}
          </h2>
          <p className="mt-1 text-sm text-white/80">
            Paste CPI / D1 / Boss S1 · spend ${VAL_LIFT.spendUsd.min}–${VAL_LIFT.spendUsd.max} · market {VAL_LIFT.market}
          </p>
          <SoftPhLivePanel />
          <div className="mt-3 grid gap-1">
            {softPhDayChecklist().map((d) => (
              <div key={d.day} className="flex justify-between text-[11px] text-white/70">
                <span>D{d.day} {d.task}</span>
                <span className="text-amber-200/80">{d.metric}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-black/30 p-2 text-[11px] text-white/70">
            <div className="font-black text-accent">{PROD_ART.label}</div>
            <div className="mt-1">ASO video: {ASO_VIDEO.paths.mp4}</div>
            <video className="mt-2 max-h-40 w-full rounded-lg" src={ASO_VIDEO.paths.mp4} poster={ASO_VIDEO.paths.poster} controls playsInline />
            <button
              type="button"
              className="mt-2 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold"
              onClick={() => void navigator.clipboard.writeText(asoVideoScript())}
            >
              Copy ASO script
            </button>
          </div>
          <ul className="mt-2 space-y-0.5 text-[11px] text-white/60">
            {valuationChecklist().map((c) => (
              <li key={c.id}>{c.ok ? "✓" : "○"} {c.label}</li>
            ))}
          </ul>
        </section>

        {/* Soft Ops v3.60 */}
        <section className="mt-5 rounded-2xl bg-cyan-950/35 p-4 ring-1 ring-cyan-400/30">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-cyan-300">SOFT OPS · {SOFT_OPS.version}</h2>
          <p className="mt-1 text-sm text-white/80">
            Markets {SOFT_OPS.marketsPriority.join(" → ")} · spend ${SOFT_OPS.testSpendUsd.min}–${SOFT_OPS.testSpendUsd.max}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-xl bg-cyan-500/25 px-3 py-2 text-xs font-bold"
              onClick={() => void navigator.clipboard.writeText(storeListingMarkdown())}
            >
              Copy Listing EN
            </button>
            <button
              type="button"
              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold"
              onClick={async () => {
                const r = await runSoftSmokeAuto();
                alert(`Smoke ${r.passed}/${r.total} green=${r.green}`);
              }}
            >
              Run Smoke Auto
            </button>
          </div>
          <div className="mt-3 grid gap-1">
            {softMarketBoard().map((m) => (
              <div key={m.code} className="flex items-center justify-between rounded-lg bg-black/30 px-2 py-1 text-[11px]">
                <span className="font-black">{m.code} · {m.priority}</span>
                <span className="text-white/60">{m.why}</span>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <div className="text-[9px] font-black tracking-widest text-muted">14-DAY PLAN</div>
            <ol className="mt-1 max-h-40 list-decimal space-y-0.5 overflow-y-auto pl-4 text-[11px] text-white/65">
              {soft14DayPlan().slice(0, 7).map((d) => (
                <li key={d.day}>D{d.day} {d.focus} · <span className="text-cyan-200/80">{d.gate}</span></li>
              ))}
            </ol>
          </div>
          <div className="mt-3">
            <div className="text-[9px] font-black tracking-widest text-muted">SMOKE CHECKLIST</div>
            <ul className="mt-1 space-y-0.5 text-[11px] text-white/65">
              {SOFT_SMOKE.filter((s) => s.critical).map((s) => (
                <li key={s.id}>☐ {s.label}</li>
              ))}
            </ul>
          </div>
          <div className="mt-2 text-[10px] text-white/50">Screens: {STORE_LISTING_EN.screenshots.length} · {STORE_LISTING_EN.subtitle}</div>
        </section>

        {/* Soft KPI Truth */}
        <section className="mt-5 rounded-2xl bg-emerald-950/30 p-4 ring-1 ring-emerald-400/25">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-emerald-300">SOFT KPI TRUTH · {PACK_AB.version}</h2>
          {(() => {
            const tr = softKpiTruth(ua);
            return (
              <div className="mt-2 space-y-1">
                <div className="text-sm font-bold">{tr.label} · {tr.score}/100 · green {tr.green ? "YES" : "NO"}</div>
                {tr.lines.map((l) => (
                  <div key={l} className="text-[12px] text-white/70">{l}</div>
                ))}
              </div>
            );
          })()}
        </section>

        {/* P2 UA Runbook */}
        <section className="mt-4 rounded-2xl bg-amber-950/30 p-4 ring-1 ring-amber-400/30">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-amber-200">UA RUNBOOK · {AUDIT_PACK.version}</h2>
          <p className="mt-1 text-sm text-white/70">Markets {UA_RUNBOOK.markets.join(" · ")} · {UA_RUNBOOK.days}d · gates D1≥40% D7≥15%</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-xl bg-amber-500/25 px-3 py-2 text-xs font-bold text-amber-50"
              onClick={() => void navigator.clipboard.writeText(uaRunbookMarkdown())}
            >
              Copy Runbook MD
            </button>
            <button
              type="button"
              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold"
              onClick={() => {
                try { setShareCard(paintUaRunbookCard()); } catch { /* */ }
              }}
            >
              Runbook Card
            </button>
          </div>
          <ol className="mt-2 list-decimal space-y-0.5 pl-4 text-[11px] text-white/60">
            {UA_RUNBOOK.daily.slice(0, 3).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ol>
        </section>

        {/* Store frames B */}
        <section className="mt-4 rounded-2xl bg-fuchsia-950/30 p-4 ring-1 ring-fuchsia-400/25">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-fuchsia-200">STORE FRAMES · DESIRE</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["hero", "echo", "fair"] as const).map((k) => (
              <button
                key={k}
                type="button"
                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold capitalize"
                onClick={() => {
                  try {
                    const url = paintStoreFrame(k);
                    setShareCard(url);
                  } catch { /* */ }
                }}
              >
                Frame · {k}
              </button>
            ))}
          </div>
        </section>

        {/* UA paste */}
        <section className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-amber-200">UA PASTE (unlocks green light)</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(
              [
                ["cpi", "CPI $"],
                ["roasD7", "D7 ROAS"],
                ["d1Rate", "D1 (0–1)"],
                ["d7Rate", "D7 (0–1)"],
                ["spend", "Spend $"],
                ["revenue", "Revenue $"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-[10px] font-bold text-white/50">
                {label}
                <input
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-2 py-2 text-sm text-white"
                  inputMode="decimal"
                  placeholder="—"
                  value={ua[key] ?? ""}
                  onChange={(e) => setField(key, e.target.value)}
                />
              </label>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-white/40">
            Local device metrics alone never flip full GREEN — paste real UA after soft spend.
          </p>
        </section>

        {/* Gates */}
        <section className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-cyan-300">14-DAY GATES</h2>
          <div className="mt-3 space-y-2">
            {model.soft.gates.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2 ring-1 ring-white/5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold">{g.label}</div>
                  <div className="text-[11px] text-white/45">
                    target {g.target} · {g.actual}
                  </div>
                </div>
                <div
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black ${
                    g.ok ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-white/50"
                  }`}
                >
                  {g.ok ? "PASS" : "WAIT"}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Markets + checklist */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <h2 className="text-[11px] font-black tracking-[0.2em] text-violet-300">SOFT MARKETS</h2>
            <ul className="mt-2 space-y-1.5">
              {model.soft.markets.map((m) => (
                <li key={m.code} className="flex justify-between text-sm">
                  <span className="font-bold">
                    {m.code} · {m.name}
                  </span>
                  <span className="text-white/50">CPI~${m.cpi}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <h2 className="text-[11px] font-black tracking-[0.2em] text-pink-300">CHECKLIST</h2>
            <ul className="mt-2 space-y-1">
              {model.soft.checklist.map((c) => (
                <li key={c.id} className="flex gap-2 text-sm">
                  <span>{c.done ? "✅" : "⬜"}</span>
                  <span className={c.done ? "text-white/90" : "text-white/45"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Art desire */}
        <section className="mt-4 rounded-2xl bg-gradient-to-br from-cyan-950/50 to-fuchsia-950/40 p-4 ring-1 ring-cyan-400/20">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-cyan-200">
            ART DESIRE PACK · {model.art.version}
          </h2>
          <p className="mt-1 text-sm text-white/70">{model.art.promise}</p>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2">
            {model.art.checklist.map((c) => (
              <li key={c.id} className="text-sm">
                {c.ok ? "✅" : "❌"} {c.label}
              </li>
            ))}
          </ul>
        </section>

        {/* KPI + mon + systems */}
        <section className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-emerald-300">LOCAL KPI / MON PROXY</h2>
          <p className="mt-2 text-sm text-white/70">{model.kpiLine}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            <Stat label="Sessions" value={String(model.revenueProxy.sessions)} />
            <Stat label="Ad rewards" value={String(model.revenueProxy.adRewards)} />
            <Stat label="Starter views" value={String(model.revenueProxy.starterViews)} />
            <Stat label="Starter buys" value={String(model.revenueProxy.starterBuys)} />
          </div>
          <p className="mt-2 text-[11px] text-white/40">{model.revenueProxy.note}</p>
        </section>

        <section className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-white/60">LIVE SYSTEMS</h2>
          <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            <div>Style R4: <strong>{model.style}</strong></div>
            <div>Threat R2: <strong>{model.threat}</strong></div>
            <div>Ecology: <strong>{model.ecology}</strong></div>
            <div>Museum: <strong>{model.museumCount}</strong> almosts</div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {model.systems.map((s) => (
              <li
                key={s.name}
                className="rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-bold text-white/70 ring-1 ring-white/10"
              >
                {s.name} {s.version}
              </li>
            ))}
          </ul>
        </section>

        {/* Next actions */}
        <section className="mt-4 rounded-2xl bg-amber-500/10 p-4 ring-1 ring-amber-400/25">
          <h2 className="text-[11px] font-black tracking-[0.2em] text-amber-200">NEXT ACTIONS</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {model.soft.nextActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </section>

        {shareCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-[#152028] ring-2 ring-cyan-400/30">
              <img src={shareCard} alt="Ops card" className="w-full" />
              <div className="flex gap-2 p-3">
                <button type="button" className="min-h-11 flex-1 rounded-xl bg-white/10 font-bold" onClick={() => setShareCard(null)}>Close</button>
                <a href={shareCard} download="mnemora-ops-card.png" className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-cyan-500/30 font-bold text-cyan-50">Download</a>
              </div>
            </div>
          </div>
        )}
        <footer className="mt-8 text-center text-[11px] text-white/35">
          {GAME_IDENTITY.title} · {GAME_IDENTITY.tagline} · Internal ops · not player-facing
          <div className="mt-1">{model.generatedAt}</div>
        </footer>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-black/35 px-2 py-2 ring-1 ring-white/5">
      <div className="text-[9px] font-bold text-white/45">{label}</div>
      <div className="font-display text-lg font-black text-white">{value}</div>
    </div>
  );
}
