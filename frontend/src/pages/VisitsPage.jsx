import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';

export default function VisitsPage({ visits, sites = [], onRefresh, searchQ = '' }) {
  const [selectedId, setSelectedId] = useState(visits[0]?.visitId || null);
  const [showNew, setShowNew] = useState(false);
  const [localVisits, setLocalVisits] = useState([]);
  const [newVisit, setNewVisit] = useState({ siteId: sites[0]?.siteId || '', scheduleLabel: 'Tonight · 9:00 PM', volunteer: 'Asha' });
  const q = searchQ.trim().toLowerCase();

  const allVisits = [...localVisits, ...visits].filter((v) => !q || `${v.siteName} ${v.landmark} ${v.scheduleLabel}`.toLowerCase().includes(q));
  const selected = allVisits.find((v) => v.visitId === selectedId) || allVisits[0] || null;

  return (
    <>
      <PageHeader
        icon="event"
        title="Scheduled Visits"
        subtitle="Regular shelter and street-spot rounds this week."
        actions={
          <>
            <button
              onClick={() => setShowNew((v) => !v)}
              className="min-h-[44px] px-md bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] inline-flex items-center gap-1.5 transition"
            >
              <span className="material-symbols-outlined text-[18px]">{showNew ? 'close' : 'add'}</span>
              {showNew ? 'Close' : 'New visit'}
            </button>
            <button
              onClick={onRefresh}
              className="min-h-[44px] px-md bg-surface border border-border rounded-button font-label text-label-md hover:bg-surface-subtle shadow-card inline-flex items-center gap-1.5 transition"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">refresh</span>
              Refresh
            </button>
          </>
        }
      />

      {showNew && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const site = sites.find((s) => s.siteId === newVisit.siteId) || sites[0];
            setLocalVisits((prev) => [{
              visitId: `vis_new_${Date.now()}`,
              siteId: site?.siteId || newVisit.siteId,
              siteName: site?.name || newVisit.siteId || 'Shelter',
              landmark: site?.landmark || 'Scheduled round',
              scheduleLabel: newVisit.scheduleLabel,
              volunteers: [newVisit.volunteer || 'Asha'],
            }, ...prev]);
            setShowNew(false);
          }}
          className="bg-surface border border-border rounded-card p-lg sm:p-xl shadow-card grid grid-cols-12 gap-md items-end animate-rise"
        >
          <label className="col-span-12 sm:col-span-4 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Shelter / Spot</span>
            <select value={newVisit.siteId} onChange={(e) => setNewVisit({ ...newVisit, siteId: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
              {sites.map((s) => <option key={s.siteId} value={s.siteId}>{s.name}</option>)}
            </select>
          </label>
          <label className="col-span-6 sm:col-span-4 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">When</span>
            <input value={newVisit.scheduleLabel} onChange={(e) => setNewVisit({ ...newVisit, scheduleLabel: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button" />
          </label>
          <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Lead</span>
            <input value={newVisit.volunteer} onChange={(e) => setNewVisit({ ...newVisit, volunteer: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button" />
          </label>
          <button type="submit" className="col-span-12 sm:col-span-2 min-h-[46px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 transition">
            Save visit
          </button>
        </form>
      )}

      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <div className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between">
            <h3 className="font-section text-section-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">calendar_month</span>
              Upcoming Rounds
            </h3>
            <span className="font-badge text-badge-sm text-[#3B1A3B]/75 tabular-nums bg-white/40 px-2 py-1 rounded-full">{allVisits.length} rounds</span>
          </div>
          <div className="divide-y divide-border">
            {allVisits.length === 0 ? (
              <div className="p-2xl">
                <EmptyState icon="event_busy" title="No visits scheduled yet" hint="Use New visit to plan the first shelter round." />
              </div>
            ) : allVisits.map((v) => {
              const isActive = selected?.visitId === v.visitId;
              return (
                <button
                  key={v.visitId}
                  type="button"
                  onClick={() => setSelectedId(v.visitId)}
                  className={`relative w-full text-left px-lg py-md flex items-center justify-between gap-md hover:bg-background transition ${isActive ? 'bg-primary-tint/35' : ''}`}
                >
                  {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                  <div className="flex items-center gap-md min-w-0">
                    <span className={`w-10 h-10 rounded-button border inline-flex items-center justify-center shrink-0 ${isActive ? 'bg-primary text-on-primary border-primary' : 'bg-background border-border text-on-surface-variant'}`}>
                      <span className="material-symbols-outlined text-[19px]">event</span>
                    </span>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-label-lg text-on-surface truncate">{v.siteName}</span>
                      <span className="font-small text-small-sm text-on-surface-variant truncate">{v.scheduleLabel} · {v.landmark || v.type}</span>
                    </div>
                  </div>
                  <span className="px-sm py-1 rounded-full bg-surface-subtle border border-border font-badge text-badge-sm tabular-nums shrink-0">
                    {(v.volunteers || []).length} going
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between gap-sm">
            <h3 className="font-section text-section-md truncate">{selected ? selected.siteName : 'Select a visit'}</h3>
            <span className="w-9 h-9 rounded-button bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px]">event_available</span>
            </span>
          </div>
          {selected ? (
            <div className="p-lg flex flex-col gap-md">
              <div className="bg-background border border-border rounded-button p-md flex items-center gap-sm font-small text-small-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
                <span className="font-semibold text-on-surface">{selected.scheduleLabel}</span>
              </div>
              <div>
                <div className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide mb-sm">Assigned volunteers</div>
                <div className="flex flex-wrap gap-xs">
                  {(selected.volunteers || []).map((vol) => (
                    <span key={vol} className="inline-flex items-center gap-1 px-sm py-1 rounded-full bg-primary-tint text-on-primary-tint font-badge text-badge-sm">
                      <span className="material-symbols-outlined text-[13px]">person</span>
                      {vol}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-lg font-small text-small-sm text-on-surface-variant">Select a round to see assigned volunteers.</div>
          )}
        </div>
      </div>
    </>
  );
}
