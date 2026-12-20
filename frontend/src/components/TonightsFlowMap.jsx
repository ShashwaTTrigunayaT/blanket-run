import React from 'react';

const URGENCY_META = {
  3: { label: 'HIGH', cls: 'bg-error-tint text-error border-error/20', icon: 'priority_high' },
  2: { label: 'MEDIUM', cls: 'bg-warning-tint text-warning border-warning/20', icon: 'schedule' },
  1: { label: 'LOW', cls: 'bg-success-tint text-success border-success/20', icon: 'low_priority' },
};

export default function TonightsFlowMap({ pickups, stock, needs, sites, selectedPickup, onSelectPickup }) {
  const siteMap = Object.fromEntries((sites || []).map((s) => [s.siteId, s]));
  const stockBySite = {};
  (stock || []).forEach((s) => {
    if (!s.isExpired && s.available > 0) {
      stockBySite[s.siteId] = (stockBySite[s.siteId] || 0) + Number(s.available);
    }
  });
  const stockEntries = Object.entries(stockBySite).slice(0, 3);
  const activeNeeds = (needs || []).filter((n) => n.outstanding > 0).slice(0, 3);
  const flowPickups = (pickups || []).slice(0, 3);
  const rows = Math.max(stockEntries.length, activeNeeds.length);

  const renderStockCard = ([sid, qty]) => (
    <div className="relative z-10 w-full bg-surface/95 border border-border rounded-card p-md shadow-card flex flex-col gap-1">
      <div className="flex items-start justify-between gap-sm">
        <span className="font-label text-[14px] font-semibold text-on-surface leading-snug">{siteMap[sid]?.name || sid}</span>
        <span className="material-symbols-outlined text-[16px] text-success shrink-0">inventory_2</span>
      </div>
      <span className="font-small text-[12px] text-on-surface-variant tabular-nums">{qty} items ready</span>
    </div>
  );

  const renderNeedCard = (n, idx) => {
    const urg = URGENCY_META[n.urgency] || URGENCY_META[2];
    return (
      <button
        type="button"
        onClick={() => {
          const match = (pickups || []).find((p) => p.toSiteId === n.siteId);
          if (match) onSelectPickup(match);
        }}
        className={`relative z-10 w-full text-left bg-surface/95 rounded-card p-md shadow-card flex flex-col gap-1.5 transition ${
          selectedPickup?.toSiteId === n.siteId
            ? 'ring-2 ring-primary border border-primary'
            : 'border border-border hover:border-primary/60 hover:-translate-y-0.5'
        }`}
      >
        <span className="font-label text-[14px] font-semibold text-on-surface leading-snug">{siteMap[n.siteId]?.name || n.siteId}</span>
        <span className={`w-fit inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-badge text-[11px] ${urg.cls}`}>
          <span className="material-symbols-outlined text-[13px]">{urg.icon}</span>
          {n.outstanding} · {urg.label}
        </span>
      </button>
    );
  };

  const renderConnector = (idx) => {
    const pickup = flowPickups[idx];
    const claimed = pickup && pickup.status !== 'suggested';
    return (
      <div className="relative h-24 flex items-center justify-center min-w-0">
        <svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-12 overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M 0 20 C 28 6, 72 34, 100 20"
            fill="none"
            stroke={claimed ? '#DB2777' : '#D473D4'}
            strokeOpacity={claimed ? 0.22 : 0.18}
            strokeWidth="10"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 0 20 C 28 6, 72 34, 100 20"
            fill="none"
            stroke={claimed ? '#F472B6' : '#F0C2F0'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={claimed ? undefined : '7 7'}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {pickup && (
          <span
            className={`absolute left-1/2 -translate-x-1/2 top-0 px-sm py-0.5 rounded-full font-badge text-[11px] whitespace-nowrap shadow-sm ${
              claimed
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface border border-primary/30'
            }`}
          >
            {pickup.qty} · {pickup.status}
          </span>
        )}

        {pickup && (
          <span
            className={`absolute top-1/2 w-8 h-8 rounded-full border-2 shadow-card flex items-center justify-center animate-scooter ${
              claimed
                ? 'bg-primary text-on-primary border-surface'
                : 'bg-surface text-primary border-primary'
            }`}
            style={{ animationDelay: `${idx * 0.45}s`, animationDuration: `${3.4 + idx * 0.5}s` }}
          >
            <span className="material-symbols-outlined text-[17px]">two_wheeler</span>
          </span>
        )}
      </div>
    );
  };

  return (
    <section
      className="col-span-12 xl:col-span-8 min-w-0 bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col"
      aria-label="Tonight's flow"
    >
      <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-xl py-md flex flex-wrap items-center justify-between gap-sm">
        <div className="flex items-center gap-sm">
          <span className="w-8 h-8 rounded-button bg-white/40 text-[#9D174D] inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]">two_wheeler</span>
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-section text-section-md text-[#3B1A3B]">Tonight's flow</span>
            <span className="font-small text-[12px] text-[#3B1A3B]/70">Collection points to shelters and spots</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-md font-small text-[12px] text-[#3B1A3B]/80">
          <span className="inline-flex items-center gap-xs"><span className="w-4 h-0.5 bg-primary inline-block rounded-full" /> Claimed</span>
          <span className="inline-flex items-center gap-xs"><span className="w-4 h-0.5 border-t-2 border-dashed border-[#3B1A3B]/70 inline-block" /> Suggested</span>
          <span className="inline-flex items-center gap-xs">
            <span className="w-4 h-2 border border-error inline-block" style={{ background: 'repeating-linear-gradient(45deg, #FDECEA, #FDECEA 3px, #FFFFFF 3px, #FFFFFF 6px)' }} />
            Unmet
          </span>
        </div>
      </div>

      <div
        className="relative p-lg flex-1 min-h-[320px] overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #3A1C3A 0%, #522852 55%, #6B346B 100%)' }}
      >
        <svg
          viewBox="0 0 800 420"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="flow-streetlight-cone" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F4B8E4" stopOpacity="0.40" />
              <stop offset="65%" stopColor="#D473D4" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#D473D4" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="flow-streetlight-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBE3F6" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#D473D4" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#D473D4" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="190" cy="40" r="1.4" fill="#F3D4F3" opacity="0.6" />
          <circle cx="330" cy="26" r="1.1" fill="#F4B8E4" opacity="0.7" />
          <circle cx="470" cy="48" r="1.4" fill="#F3D4F3" opacity="0.45" />
          <circle cx="610" cy="30" r="1.1" fill="#F3D4F3" opacity="0.55" />
          <circle cx="720" cy="66" r="1.3" fill="#F4B8E4" opacity="0.5" />
          <circle cx="120" cy="240" r="1.2" fill="#F3D4F3" opacity="0.4" />
          <circle cx="560" cy="300" r="1.3" fill="#F3D4F3" opacity="0.4" />
          <circle cx="690" cy="380" r="1.2" fill="#F4B8E4" opacity="0.45" />
          <path d="M 726 34 A 11 11 0 1 0 740 52 A 9 9 0 1 1 726 34 Z" fill="#F4B8E4" opacity="0.85" />

          <g opacity="0.85">
            <polygon points="255,118 233,165 277,165" fill="url(#flow-streetlight-cone)" />
            <path d="M 242 160 L 242 116 Q 242 111 248 111 L 256 111" fill="none" stroke="#7D4F7D" strokeWidth="2" strokeLinecap="round" />
            <circle cx="256" cy="113" r="8" fill="url(#flow-streetlight-halo)" />
            <circle cx="256" cy="113" r="2.5" fill="#FBE3F6" />
          </g>
          <g opacity="0.85">
            <polygon points="540,118 518,165 562,165" fill="url(#flow-streetlight-cone)" />
            <path d="M 527 160 L 527 116 Q 527 111 533 111 L 541 111" fill="none" stroke="#7D4F7D" strokeWidth="2" strokeLinecap="round" />
            <circle cx="541" cy="113" r="8" fill="url(#flow-streetlight-halo)" />
            <circle cx="541" cy="113" r="2.5" fill="#FBE3F6" />
          </g>
          <g opacity="0.7">
            <polygon points="400,330 380,374 420,374" fill="url(#flow-streetlight-cone)" />
            <path d="M 388 369 L 388 328 Q 388 323 394 323 L 401 323" fill="none" stroke="#7D4F7D" strokeWidth="2" strokeLinecap="round" />
            <circle cx="401" cy="325" r="7" fill="url(#flow-streetlight-halo)" />
            <circle cx="401" cy="325" r="2.2" fill="#FBE3F6" />
          </g>
        </svg>

        {rows === 0 ? (
          <div className="relative z-10 flex flex-col items-center justify-center text-center gap-sm py-2xl">
            <span className="w-12 h-12 rounded-full bg-white/10 text-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">route</span>
            </span>
            <p className="font-label text-label-lg text-surface">No flow lines yet</p>
            <p className="font-small text-[13px] text-border/80 max-w-xs">Add stock and needs, then replan to see tonight's routes.</p>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col gap-md">
            <div className="hidden md:grid md:grid-cols-[195px_minmax(80px,1fr)_220px] items-center gap-sm px-1">
              <span className="inline-flex items-center gap-1 font-badge text-[10px] uppercase tracking-wide text-border/70">
                <span className="material-symbols-outlined text-[14px] text-success">storefront</span>
                Collection points
              </span>
              <span className="text-center font-badge text-[10px] uppercase tracking-wide text-border/70">Route</span>
              <span className="text-right inline-flex items-center justify-end gap-1 font-badge text-[10px] uppercase tracking-wide text-border/70">
                <span className="material-symbols-outlined text-[14px] text-primary">place</span>
                Shelters &amp; spots
              </span>
            </div>

            <div className="hidden md:flex flex-col gap-md">
              {Array.from({ length: rows }).map((_, idx) => {
                const stockEntry = stockEntries[idx];
                const need = activeNeeds[idx];
                const pickup = flowPickups[idx];
                const hasRoad = Boolean(stockEntry && need && pickup);
                return (
                  <div key={idx} className="grid grid-cols-[195px_minmax(80px,1fr)_220px] items-center">
                    <div className="min-w-0">{stockEntry ? renderStockCard(stockEntry) : <div />}</div>
                    <div className="min-w-0">
                      {hasRoad ? (
                        renderConnector(idx)
                      ) : (
                        <div className="h-24 flex items-center justify-center px-2">
                          <span className="w-full border-t-2 border-dashed border-white/15" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex justify-end">{need ? renderNeedCard(need, idx) : <div />}</div>
                  </div>
                );
              })}
            </div>

            <div className="md:hidden flex flex-col gap-lg">
              {stockEntries.length > 0 && (
                <div className="flex flex-col gap-sm">
                  <span className="inline-flex items-center gap-1 font-badge text-[10px] uppercase tracking-wide text-border/70">
                    <span className="material-symbols-outlined text-[14px] text-success">storefront</span>
                    Collection points
                  </span>
                  {stockEntries.map((entry) => (
                    <div key={entry[0]}>{renderStockCard(entry)}</div>
                  ))}
                </div>
              )}
              {activeNeeds.length > 0 && (
                <div className="flex flex-col gap-sm">
                  <span className="inline-flex items-center gap-1 font-badge text-[10px] uppercase tracking-wide text-border/70">
                    <span className="material-symbols-outlined text-[14px] text-primary">place</span>
                    Shelters &amp; spots
                  </span>
                  {activeNeeds.map((n, idx) => (
                    <div key={`${n.siteId}-${n.needKey}`}>{renderNeedCard(n, idx)}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
