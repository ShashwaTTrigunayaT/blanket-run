import React from 'react';
import TonightsFlowMap from '../components/TonightsFlowMap';
import RoleAvatar from '../components/RoleAvatar';

const STATUS_META = {
  suggested: { label: 'Open', cls: 'bg-primary-tint text-on-primary-tint border-primary/20', icon: 'radio_button_unchecked', dot: 'bg-primary' },
  claimed: { label: 'Assigned', cls: 'bg-surface-subtle text-on-surface border-border', icon: 'person', dot: 'bg-outline' },
  collected: { label: 'On the way', cls: 'bg-warning-tint text-warning border-warning/20', icon: 'two_wheeler', dot: 'bg-warning' },
  delivered: { label: 'Done', cls: 'bg-success-tint text-success border-success/20', icon: 'check_circle', dot: 'bg-success' },
};

export default function TonightPage({
  tonight, stock, needs, sites, session, t,
  selectedPickup, setSelectedPickupId,
  showWhatIf, setShowWhatIf,
  onClaim, onAction, onOpenBoard,
}) {
  const pickups = tonight.pickups || [];
  const summary = tonight.summary || {};
  const available = summary.available ?? 0;
  const needed = summary.needed ?? 0;
  const unmet = summary.unmet ?? 0;
  const hasOverclaim = Boolean(tonight.overclaimedAlerts?.length);

  const coveragePct = needed > 0 ? Math.min(100, Math.round((available / needed) * 100)) : 0;
  const plannedPct = needed > 0 ? Math.max(0, Math.min(100, Math.round(((needed - unmet) / needed) * 100))) : 0;
  const unmetPct = needed > 0 ? Math.min(100, Math.round((unmet / needed) * 100)) : 0;

  const stats = [
    {
      label: 'Available Stock',
      value: available,
      hint: 'Ready to dispatch',
      icon: 'inventory_2',
      chip: 'bg-success-tint text-success',
      valueCls: 'text-on-surface',
      bar: 'bg-success',
      pct: coveragePct,
      barLabel: needed > 0 ? `${coveragePct}% of need covered` : 'No needs logged',
      bg: '/stat-stock.jpg',
    },
    {
      label: 'Total Needed',
      value: needed,
      hint: 'Across active sites',
      icon: 'assignment_late',
      chip: 'bg-primary-tint text-primary',
      valueCls: 'text-on-surface',
      bar: 'bg-primary',
      pct: plannedPct,
      barLabel: `${plannedPct}% already in the plan`,
      bg: '/stat-need.jpg',
    },
    {
      label: 'Unmet Need',
      value: unmet,
      hint: 'Still uncovered',
      icon: 'warning',
      chip: 'bg-error-tint text-error',
      valueCls: 'text-error',
      bar: 'bg-error',
      pct: unmetPct,
      barLabel: unmet > 0 ? `${unmetPct}% of total need` : 'Nothing left uncovered',
      bg: '/stat-unmet.jpg',
    },
  ];

  const status = STATUS_META[selectedPickup?.status] || {
    label: selectedPickup?.status || '',
    cls: 'bg-surface-subtle text-on-surface border-border',
    icon: 'info',
    dot: 'bg-outline',
  };
  const progressPos = selectedPickup?.status === 'delivered' ? 100 : selectedPickup?.status === 'collected' ? 68 : 28;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-card border border-white/15 shadow-card animate-rise">
        <img
          src="/signin-hero.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 ${
            hasOverclaim
              ? 'bg-gradient-to-r from-[#3A1220]/95 via-[#7A1F2B]/88 to-[#B3261E]/70'
              : 'bg-gradient-to-r from-[#2E1230]/95 via-[#6B346B]/88 to-[#D473D4]/65'
          }`}
        />
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-primary/30 blur-3xl pointer-events-none" />

        <div className="relative p-lg sm:p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-start justify-between gap-lg">
            <div className="flex items-start gap-md max-w-2xl">
              <span className="w-12 h-12 rounded-card bg-primary text-on-primary inline-flex items-center justify-center shadow-glow shrink-0">
                <span className="material-symbols-outlined text-[25px]">{hasOverclaim ? 'error' : 'nights_stay'}</span>
              </span>
              <div className="flex flex-col gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-2 w-fit px-2.5 py-1 rounded-full bg-white/15 border border-white/20 font-badge text-[11px] uppercase tracking-wide text-white/90">
                  <span className={`w-1.5 h-1.5 rounded-full ${hasOverclaim ? 'bg-[#FCA5A5]' : 'bg-[#4ADE80]'} animate-pulse`} />
                  {hasOverclaim ? 'Attention needed' : 'Cold night relief live'}
                </span>
                <h2 className="font-title text-[26px] sm:text-[34px] leading-tight text-white">
                  Tonight's blanket run
                </h2>
                <p className="font-small text-small-sm text-white/80 max-w-xl">
                  Plan v{tonight.planVersion} · {pickups.length} active line{pickups.length === 1 ? '' : 's'} · min-cost flow recalculates as needs change.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-sm">
              {session.role === 'coordinator' ? (
                <>
                  <button
                    onClick={() => onAction('/plan/replan', {}, 'Plan updated')}
                    className="min-h-[44px] px-lg rounded-button bg-primary text-on-primary font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] inline-flex items-center gap-1.5 transition"
                  >
                    <span className="material-symbols-outlined text-[18px]">auto_mode</span>
                    {t.replanNow}
                  </button>
                  <button
                    onClick={() => onAction('/demo/reset', {}, 'Dataset reset')}
                    className="min-h-[44px] px-md rounded-button bg-white/15 border border-white/25 text-white font-small text-small-sm hover:bg-white/25 active:scale-[0.99] transition"
                  >
                    {t.resetDemo}
                  </button>
                </>
              ) : (
                <button
                  onClick={onOpenBoard}
                  className="min-h-[44px] px-lg rounded-button bg-primary text-on-primary font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] inline-flex items-center gap-1.5 transition"
                >
                  Open Board
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              )}
            </div>
          </div>

          {hasOverclaim && (
            <button
              onClick={onOpenBoard}
              className="self-start min-h-[44px] px-md rounded-button bg-white/95 text-error font-label text-label-md shadow-card hover:bg-white inline-flex items-center gap-1.5 transition"
            >
              <span className="material-symbols-outlined text-[19px]">error</span>
              Overclaim alert active — review Board
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          )}
        </div>
      </section>

      {/* Metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md lg:gap-lg">
        {stats.map((s, idx) => (
          <div
            key={s.label}
            style={{ animationDelay: `${idx * 50}ms` }}
            className="group relative overflow-hidden bg-surface border border-border rounded-card p-lg sm:p-xl shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 animate-rise"
          >
            <img
              src={s.bg}
              alt=""
              aria-hidden="true"
              className="absolute inset-y-0 right-0 h-full w-1/2 object-cover pointer-events-none transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/92 to-surface/10 pointer-events-none" />
            <div className="relative z-10 flex flex-col justify-between gap-5 min-h-[148px]">
              <div className="flex items-center gap-sm">
                <span className={`w-9 h-9 rounded-button inline-flex items-center justify-center shrink-0 ${s.chip}`}>
                  <span className="material-symbols-outlined text-[19px]">{s.icon}</span>
                </span>
                <span className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">{s.label}</span>
              </div>
              <div className="flex flex-col gap-1 max-w-[70%]">
                <span className={`font-title text-[36px] leading-none font-extrabold tabular-nums ${s.valueCls}`}>{s.value}</span>
                <span className="font-small text-[12px] text-on-surface-variant">{s.hint}</span>
                <div className="mt-2 h-1.5 w-full max-w-[160px] rounded-full bg-surface-subtle overflow-hidden">
                  <div className={`h-full rounded-full ${s.bar} transition-all duration-700`} style={{ width: `${s.pct}%` }} />
                </div>
                <span className="font-badge text-[10px] uppercase tracking-wide text-on-surface-variant/90">{s.barLabel}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Map + side column */}
      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <TonightsFlowMap
          pickups={pickups}
          stock={stock}
          needs={needs}
          sites={sites}
          selectedPickup={selectedPickup}
          onSelectPickup={(p) => setSelectedPickupId(p.pickupId)}
        />

        <div className="col-span-12 xl:col-span-4 min-w-0 flex flex-col gap-lg">
          {/* Selected line */}
          <aside className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between gap-sm">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-badge text-badge-sm text-[#3B1A3B]/65 uppercase tracking-wide">Selected line</span>
                <h3 className="font-section text-section-md leading-snug truncate">
                  {selectedPickup ? `${selectedPickup.fromSiteName} → ${selectedPickup.toSiteName}` : 'No active line'}
                </h3>
              </div>
              <span className="w-9 h-9 rounded-button bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[19px]">route</span>
              </span>
            </div>

            {selectedPickup ? (
              <div className="p-lg flex flex-col gap-md">
                <div className="flex flex-wrap items-center gap-sm">
                  <span className="px-sm py-1 rounded-button bg-background border border-border font-badge text-badge-sm text-on-surface inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-on-surface-variant">inventory_2</span>
                    {selectedPickup.qty} {selectedPickup.itemType}
                  </span>
                  <span className={`px-sm py-1 rounded-full border font-badge text-badge-sm inline-flex items-center gap-1 ${status.cls}`}>
                    <span className="material-symbols-outlined text-[14px]">{status.icon}</span>
                    {status.label}
                  </span>
                  <span className="px-sm py-1 rounded-button bg-surface-subtle font-badge text-badge-sm inline-flex items-center gap-1 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px]">near_me</span>
                    {(selectedPickup.distanceUnits / 10).toFixed(1)} km
                  </span>
                </div>

                <div className="flex items-center justify-between gap-sm bg-background border border-border rounded-button px-md py-sm font-small text-small-sm">
                  <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px]">storefront</span>
                    Pickup
                  </span>
                  <span className="text-border">→</span>
                  <span className="inline-flex items-center gap-1.5 text-on-surface-variant capitalize">
                    <span className="material-symbols-outlined text-[16px]">favorite</span>
                    {selectedPickup.targetGroup}
                  </span>
                </div>

                {selectedPickup.status === 'suggested' ? (
                  <div className="flex flex-col gap-sm">
                    <button
                      onClick={() => onClaim(selectedPickup)}
                      className="min-h-[48px] w-full px-lg bg-primary text-on-primary rounded-button font-label text-label-lg shadow-glow hover:brightness-105 active:scale-[0.99] inline-flex items-center justify-center gap-sm transition"
                    >
                      <span className="material-symbols-outlined text-[19px]">bolt</span>
                      {t.claimPickup}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWhatIf((v) => !v)}
                      className="min-h-[44px] w-full px-md bg-surface text-on-surface border border-border rounded-button font-label text-label-md hover:bg-surface-subtle inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant">compare_arrows</span>
                      {showWhatIf ? 'Hide What if' : 'What if'}
                    </button>
                    <p className="font-small text-[12px] text-on-surface-variant text-center">
                      Claiming locks this line. Replanning keeps it fixed.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-sm">
                    <div className="bg-background border border-border rounded-button p-md flex items-center gap-sm">
                      <RoleAvatar role="volunteer" size="md" />
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-lg truncate">Team {selectedPickup.leadVolunteer}</span>
                        <span className="font-small text-small-sm text-on-surface-variant">Status: {status.label}</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-[#2E1230] to-[#5B2A5B] text-white rounded-button p-md flex flex-col gap-sm">
                      <div className="flex items-center justify-between text-[11px] text-white/75 gap-sm">
                        <span className="truncate">{selectedPickup.fromSiteName}</span>
                        <span className="material-symbols-outlined text-[14px] text-primary shrink-0">arrow_forward</span>
                        <span className="truncate text-right">{selectedPickup.toSiteName}</span>
                      </div>
                      <div className="relative h-7 flex items-center">
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#F472B6] to-primary transition-all duration-700"
                            style={{ width: `${progressPos}%` }}
                          />
                        </div>
                        <span
                          className="absolute -translate-x-1/2 w-7 h-7 rounded-full bg-primary text-on-primary shadow-glow flex items-center justify-center transition-all duration-700"
                          style={{ left: `${progressPos}%` }}
                        >
                          <span className="material-symbols-outlined text-[16px]">two_wheeler</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-badge uppercase tracking-wide text-white/60">
                        <span className={selectedPickup.status === 'claimed' ? 'text-primary' : ''}>Pickup</span>
                        <span className={selectedPickup.status === 'collected' ? 'text-primary' : ''}>On the way</span>
                        <span className={selectedPickup.status === 'delivered' ? 'text-primary' : ''}>Shelter</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-lg flex flex-col items-center text-center gap-sm">
                <span className="w-11 h-11 rounded-full bg-surface-subtle text-on-surface-variant inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">route</span>
                </span>
                <p className="font-small text-small-sm text-on-surface-variant">
                  No pickup is suggested yet. Add stock and needs, then replan.
                </p>
                <button
                  onClick={onOpenBoard}
                  className="min-h-[40px] px-md rounded-button bg-surface border border-border font-label text-label-md hover:bg-surface-subtle transition"
                >
                  Open Board
                </button>
              </div>
            )}
          </aside>

          {/* All lines switcher */}
          <div className="bg-surface border border-border rounded-card shadow-card overflow-hidden">
            <div className="px-lg py-md flex items-center justify-between gap-sm border-b border-border bg-background/60">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-primary">format_list_bulleted</span>
                <h3 className="font-section text-[16px] text-on-background">All lines tonight</h3>
              </div>
              <span className="font-badge text-[11px] px-2 py-0.5 rounded-full bg-surface border border-border text-on-surface-variant tabular-nums">
                {pickups.length}
              </span>
            </div>
            <div className="divide-y divide-border max-h-[260px] overflow-y-auto">
              {pickups.length === 0 ? (
                <p className="px-lg py-xl text-center font-small text-small-sm text-on-surface-variant">
                  No pickup lines suggested yet.
                </p>
              ) : pickups.map((p) => {
                const meta = STATUS_META[p.status] || {
                  label: p.status,
                  cls: 'bg-surface-subtle text-on-surface border-border',
                  icon: 'info',
                  dot: 'bg-outline',
                };
                const active = selectedPickup?.pickupId === p.pickupId;
                return (
                  <button
                    key={p.pickupId}
                    type="button"
                    onClick={() => setSelectedPickupId(p.pickupId)}
                    className={`relative w-full text-left px-lg py-3 flex items-center justify-between gap-sm hover:bg-background transition ${active ? 'bg-primary-tint/35' : ''}`}
                  >
                    {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                    <div className="flex items-center gap-sm min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-[13px] font-semibold text-on-surface truncate">
                          {p.fromSiteName} → {p.toSiteName}
                        </span>
                        <span className="font-small text-[12px] text-on-surface-variant tabular-nums">
                          {p.qty} {p.itemType} · {(p.distanceUnits / 10).toFixed(1)} km
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border font-badge text-[10px] shrink-0 inline-flex items-center gap-1 ${meta.cls}`}>
                      <span className="material-symbols-outlined text-[12px]">{meta.icon}</span>
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unmet card */}
          <div className={`rounded-card p-lg shadow-card flex flex-col gap-sm border ${unmet > 0 ? 'bg-gradient-to-br from-[#FFF5F5] to-surface border-error/25' : 'bg-surface border-border'}`}>
            <div className="flex items-center justify-between gap-sm">
              <div className="flex items-center gap-sm">
                <span className={`w-9 h-9 rounded-button inline-flex items-center justify-center shrink-0 ${unmet > 0 ? 'bg-error-tint text-error' : 'bg-success-tint text-success'}`}>
                  <span className="material-symbols-outlined text-[19px]">{unmet > 0 ? 'warning' : 'verified'}</span>
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-label text-[14px] font-semibold text-on-surface">Unmet need</span>
                  <span className="font-small text-[12px] text-on-surface-variant">
                    {unmet > 0 ? 'Still uncovered tonight' : 'Every need covered'}
                  </span>
                </div>
              </div>
              <span className={`font-title text-[26px] tabular-nums leading-none ${unmet > 0 ? 'text-error' : 'text-success'}`}>{unmet}</span>
            </div>
            {unmet > 0 ? (
              <div
                className="w-full h-2 rounded-full overflow-hidden border border-error/25"
                style={{ background: 'repeating-linear-gradient(45deg, #B3261E, #B3261E 4px, #FFFFFF 4px, #FFFFFF 8px)' }}
              />
            ) : (
              <div className="w-full h-2 rounded-full bg-success-tint border border-success/20 overflow-hidden">
                <div className="h-full w-full bg-success/60" />
              </div>
            )}
            <p className="font-small text-small-sm text-on-surface-variant tabular-nums">
              {unmet} items unmet across active shelters tonight.
            </p>
          </div>
        </div>
      </div>

      {/* What if */}
      {showWhatIf && (
        <section
          className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col animate-rise"
          aria-label="What if comparison"
        >
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex flex-wrap items-start justify-between gap-md">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-section text-section-md flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-[#9D174D]">compare_arrows</span>
                What if
              </h3>
              <p className="font-small text-[13px] text-[#3B1A3B]/70">
                Preview the plan if a high-urgency shelter need rises by 5. Only suggested lines move; claimed lines stay locked.
              </p>
            </div>
            <div className="flex items-center gap-sm">
              <button
                type="button"
                onClick={() => setShowWhatIf(false)}
                className="min-h-[40px] px-md rounded-button border border-[#3B1A3B]/25 text-[#3B1A3B] hover:bg-white/40 font-small text-small-sm transition"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => onAction('/plan/replan', {}, 'Plan applied')}
                className="min-h-[40px] px-md rounded-button bg-primary text-on-primary font-label text-label-md shadow-glow hover:brightness-105 transition"
              >
                Apply plan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="p-lg sm:p-xl flex flex-col gap-sm">
              <div className="flex items-center justify-between gap-sm mb-xs">
                <span className="inline-flex items-center gap-1.5 font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">
                  <span className="w-6 h-6 rounded-full bg-surface-subtle text-on-surface-variant inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-[14px]">history</span>
                  </span>
                  Before · Plan v{tonight.planVersion}
                </span>
              </div>
              {pickups.length === 0 && (
                <p className="font-small text-small-sm text-on-surface-variant">No pickup lines to compare yet.</p>
              )}
              {pickups.slice(0, 3).map((p) => (
                <div key={p.pickupId} className="px-md py-sm bg-background rounded-button border border-border flex items-center justify-between gap-sm font-small text-small-sm">
                  <span className="truncate">{p.fromSiteName} → {p.toSiteName}</span>
                  <span className="tabular-nums font-semibold shrink-0">{p.qty} {p.itemType}</span>
                </div>
              ))}
              <p className="font-small text-small-sm text-on-surface-variant pt-xs tabular-nums flex items-center gap-sm">
                Unmet total:
                <strong className="font-title text-[20px] text-on-surface leading-none">{unmet}</strong>
              </p>
            </div>

            <div className="p-lg sm:p-xl flex flex-col gap-sm bg-primary-tint/20">
              <div className="flex items-center justify-between gap-sm mb-xs">
                <span className="inline-flex items-center gap-1.5 font-badge text-badge-sm text-primary uppercase tracking-wide">
                  <span className="w-6 h-6 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                  </span>
                  After · High-urgency need +5
                </span>
                <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-badge text-[10px] tabular-nums">+5</span>
              </div>
              {pickups.length === 0 && (
                <p className="font-small text-small-sm text-on-surface-variant">No pickup lines to compare yet.</p>
              )}
              {pickups.slice(0, 3).map((p, idx) => (
                <div
                  key={p.pickupId}
                  className={`px-md py-sm rounded-button border flex items-center justify-between gap-sm font-small text-small-sm ${
                    p.status === 'suggested' && idx === 0
                      ? 'bg-primary-tint border-primary shadow-sm'
                      : 'bg-surface border-border'
                  }`}
                >
                  <span className="truncate">{p.fromSiteName} → {p.toSiteName}</span>
                  <span className="tabular-nums font-semibold shrink-0 flex items-center gap-1.5">
                    {p.status === 'suggested' && idx === 0 ? (
                      <>
                        <span className="px-1.5 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-badge">+5</span>
                        {p.qty + 5} {p.itemType}
                      </>
                    ) : (
                      `${p.qty} ${p.itemType}`
                    )}
                  </span>
                </div>
              ))}
              <p className="font-small text-small-sm text-on-surface-variant pt-xs tabular-nums flex items-center gap-sm">
                Simulated unmet:
                <strong className="font-title text-[20px] text-primary leading-none">{Math.max(0, unmet - 5)}</strong>
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
