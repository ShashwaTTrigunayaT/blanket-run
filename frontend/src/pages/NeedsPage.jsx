import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';

export default function NeedsPage({ needs, sites, siteMap, session, needForm, setNeedForm, onAction, searchQ = '' }) {
  const [groupFilter, setGroupFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const q = searchQ.trim().toLowerCase();

  const visible = needs.filter((n) => {
    const sName = siteMap[n.siteId]?.name || n.siteId;
    if (groupFilter === 'People' && n.targetGroup !== 'people') return false;
    if (groupFilter === 'Animals' && n.targetGroup !== 'animals') return false;
    if (urgencyFilter === 'HIGH' && Number(n.urgency) !== 3) return false;
    if (urgencyFilter === 'MEDIUM' && Number(n.urgency) !== 2) return false;
    if (urgencyFilter === 'LOW' && Number(n.urgency) !== 1) return false;
    if (q && !`${sName} ${n.itemType} ${n.targetGroup}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const active = selected || visible[0] || null;

  const urgBadge = (u) => {
    if (Number(u) === 3) return { cls: 'bg-error-tint text-error border-error/20', icon: 'priority_high', label: 'HIGH' };
    if (Number(u) === 2) return { cls: 'bg-warning-tint text-warning border-warning/20', icon: 'schedule', label: 'MEDIUM' };
    return { cls: 'bg-success-tint text-success border-success/20', icon: 'low_priority', label: 'LOW' };
  };

  return (
    <>
      <PageHeader
        icon="assignment_late"
        title="Needs"
        subtitle="Active shelter and street-spot needs, ordered by urgency and waiting time."
      />

      {session.role === 'coordinator' && (
        <form
          onSubmit={(e) => { e.preventDefault(); onAction('/needs', needForm, 'Need saved & replanned'); }}
          className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col animate-rise"
        >
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex items-center gap-md">
            <span className="w-9 h-9 rounded-card bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px]">add_task</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-section text-section-md text-[#3B1A3B]">Add a need</h3>
              <p className="font-small text-[12px] text-[#3B1A3B]/70">The planner replans automatically after saving.</p>
            </div>
          </div>
          <div className="p-lg sm:p-xl grid grid-cols-12 gap-md items-end">
            <label className="col-span-12 sm:col-span-3 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Shelter / Spot</span>
              <select value={needForm.siteId} onChange={(e) => setNeedForm({ ...needForm, siteId: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                {sites.map((s) => <option key={s.siteId} value={s.siteId}>{s.name}</option>)}
              </select>
            </label>
            <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Item</span>
              <select value={needForm.itemType} onChange={(e) => setNeedForm({ ...needForm, itemType: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                <option value="blanket">blanket</option>
                <option value="jacket">jacket</option>
                <option value="food">food</option>
              </select>
            </label>
            <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">For</span>
              <select value={needForm.targetGroup} onChange={(e) => setNeedForm({ ...needForm, targetGroup: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                <option value="people">people</option>
                <option value="animals">animals</option>
              </select>
            </label>
            <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Qty</span>
              <input type="number" min="1" value={needForm.qty} onChange={(e) => setNeedForm({ ...needForm, qty: Number(e.target.value) })} className="min-h-[46px] px-md bg-surface border border-border rounded-button tabular-nums" />
            </label>
            <label className="col-span-6 sm:col-span-1 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Urg</span>
              <select value={needForm.urgency} onChange={(e) => setNeedForm({ ...needForm, urgency: Number(e.target.value) })} className="min-h-[46px] px-sm bg-surface border border-border rounded-button">
                <option value={3}>HIGH</option>
                <option value={2}>MED</option>
                <option value={1}>LOW</option>
              </select>
            </label>
            <button type="submit" className="col-span-12 sm:col-span-2 min-h-[46px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] transition">
              Add need
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-sm">
        <PillTabs options={['All', 'People', 'Animals']} value={groupFilter} onChange={setGroupFilter} />
        <PillTabs options={['All', 'HIGH', 'MEDIUM', 'LOW']} value={urgencyFilter} onChange={setUrgencyFilter} tone="primary" />
      </div>

      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <div className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between">
            <span className="font-section text-section-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">format_list_bulleted</span>
              Active shelter &amp; spot needs
            </span>
            <span className="font-badge text-badge-sm text-[#3B1A3B]/75 tabular-nums bg-white/40 px-2 py-1 rounded-full">{visible.length} needs</span>
          </div>
          <div className="divide-y divide-border max-h-[560px] overflow-y-auto">
            {visible.length === 0 ? (
              <div className="p-2xl">
                <EmptyState icon="assignment_late" title="No matching needs" hint="Try a different group or urgency filter." />
              </div>
            ) : visible.map((n) => {
              const ub = urgBadge(n.urgency);
              const isActive = active?.siteId === n.siteId && active?.needKey === n.needKey;
              return (
                <button
                  key={`${n.siteId}-${n.needKey}`}
                  onClick={() => setSelected(n)}
                  className={`w-full text-left p-lg flex items-center justify-between gap-md hover:bg-background transition relative ${isActive ? 'bg-primary-tint/30' : ''}`}
                >
                  {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                  <div className="min-w-0">
                    <div className="font-label text-label-lg truncate">{siteMap[n.siteId]?.name || n.siteId}</div>
                    <div className="font-small text-small-sm text-on-surface-variant truncate">
                      {n.itemType} · {n.targetGroup} · <strong className="text-on-surface tabular-nums">{n.outstanding}</strong> needed
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm shrink-0 ${ub.cls}`}>
                    <span className="material-symbols-outlined text-[14px]">{ub.icon}</span>
                    {ub.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-5 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md font-section text-section-md flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-primary">info</span>
            {active ? (siteMap[active.siteId]?.name || active.siteId) : 'Need detail'}
          </div>
          {active ? (
            <div className="p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <div className="font-label text-label-lg capitalize">{active.itemType} ({active.targetGroup})</div>
                {(() => {
                  const ub = urgBadge(active.urgency);
                  return (
                    <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm ${ub.cls}`}>
                      <span className="material-symbols-outlined text-[14px]">{ub.icon}</span>
                      {ub.label}
                    </span>
                  );
                })()}
              </div>
              <div className="bg-background border border-border rounded-button p-md flex items-center justify-between gap-sm">
                <span className="font-small text-small-sm text-on-surface-variant">Outstanding</span>
                <strong className="font-title text-[22px] text-on-surface tabular-nums">{active.outstanding}</strong>
              </div>
              {active.weatherReason && (
                <div className="px-md py-sm rounded-button bg-warning-tint text-warning font-small text-small-sm font-semibold w-fit flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">ac_unit</span>
                  {active.weatherReason}
                </div>
              )}
              {active.overclaimedQty > 0 && (
                <div className="p-md bg-error-tint text-error rounded-button font-small text-small-sm flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[17px]">warning</span>
                  Overclaimed by {active.overclaimedQty}
                </div>
              )}
            </div>
          ) : (
            <div className="p-lg font-small text-small-sm text-on-surface-variant">Select a need to see details.</div>
          )}
        </aside>
      </div>
    </>
  );
}
