import React, { useState } from 'react';
import LiveRoadMap from '../components/LiveRoadMap';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';
import RoleAvatar from '../components/RoleAvatar';

export default function LivePage({ teams, onRefresh, searchQ = '' }) {
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(teams[0]?.pickupId || null);
  const q = searchQ.trim().toLowerCase();

  const counts = {
    All: teams.length,
    Collecting: teams.filter((t) => t.status === 'Collecting').length,
    Delivering: teams.filter((t) => t.status === 'Delivering').length,
    Late: teams.filter((t) => t.isLate).length,
  };
  const visible = teams.filter((t) => {
    if (filter === 'Collecting' && t.status !== 'Collecting') return false;
    if (filter === 'Delivering' && t.status !== 'Delivering') return false;
    if (filter === 'Late' && !t.isLate) return false;
    if (q && !`${t.leadName} ${t.fromSite?.name || ''} ${t.toSite?.name || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const selected = visible.find((t) => t.pickupId === selectedId) || visible[0] || null;

  return (
    <>
      <PageHeader
        icon="my_location"
        title="Live teams"
        subtitle="Track volunteer scooters in real time, spot late runs, and check shelter ETAs."
        actions={
          <button
            onClick={onRefresh}
            className="min-h-[44px] px-md bg-surface border border-border rounded-button font-label text-label-md hover:bg-surface-subtle shadow-card inline-flex items-center gap-1.5 transition"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">refresh</span>
            Refresh
          </button>
        }
      />

      <PillTabs
        options={[
          { value: 'All', label: 'All', count: counts.All },
          { value: 'Collecting', label: 'Collecting', count: counts.Collecting },
          { value: 'Delivering', label: 'Delivering', count: counts.Delivering },
          { value: 'Late', label: 'Late', count: counts.Late },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <EmptyState
          icon="location_off"
          title="No teams sharing right now"
          hint="Teams appear here after they claim a pickup and start sharing GPS."
        />
      ) : (
        <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
          <div className="col-span-12 lg:col-span-5 min-w-0 flex flex-col gap-sm">
            {visible.map((tm) => {
              const isSelected = selected?.pickupId === tm.pickupId;
              return (
                <button
                  key={tm.pickupId}
                  type="button"
                  onClick={() => setSelectedId(tm.pickupId)}
                  className={`text-left bg-surface border rounded-card p-lg shadow-card flex items-center justify-between gap-md transition-all duration-150 ${
                    isSelected ? 'border-primary ring-2 ring-primary/25 shadow-card-hover' : 'border-border hover:border-primary/40 hover:shadow-card-hover'
                  }`}
                >
                  <div className="flex items-center gap-md min-w-0">
                    <RoleAvatar role="volunteer" size="lg" className={isSelected ? 'ring-2 ring-primary/40' : ''} />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-label-lg text-on-surface truncate">{tm.leadName}</span>
                      <span className="font-small text-small-sm text-on-surface-variant truncate flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] shrink-0">route</span>
                        {tm.fromSite?.name || tm.fromSite?.siteId} → {tm.toSite?.name || tm.toSite?.siteId}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`px-sm py-1 rounded-full font-badge text-badge-sm inline-flex items-center gap-1 ${tm.isLate ? 'bg-error-tint text-error' : 'bg-primary-tint text-on-primary-tint'}`}>
                      <span className="material-symbols-outlined text-[13px]">{tm.isLate ? 'timer' : 'two_wheeler'}</span>
                      {tm.isLate ? 'Late' : tm.status}
                    </span>
                    <span className="font-small text-small-sm tabular-nums text-on-surface-variant">
                      {tm.etaMinutes != null ? `about ${tm.etaMinutes} min` : 'Not sharing'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
              <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between gap-sm">
                <div className="flex items-center gap-sm min-w-0">
                  <RoleAvatar role="volunteer" size="md" />
                  <h3 className="font-section text-section-md truncate">{selected.leadName}</h3>
                </div>
                <span className="font-small text-[12px] text-[#3B1A3B]/70 truncate">{(selected.teamMembers || []).join(', ')}</span>
              </div>
              <div className="p-lg flex flex-col gap-md">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <span className="inline-flex items-center gap-1.5 px-sm py-1 rounded-full bg-success-tint text-success font-badge text-badge-sm">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    LIVE TRACKING
                  </span>
                  <span className="font-label text-label-lg text-primary tabular-nums">
                    {selected.etaMinutes != null ? `Arriving in ~${selected.etaMinutes} min` : 'Awaiting GPS'}
                  </span>
                </div>

                <div className="bg-background border border-border rounded-card p-md flex flex-col gap-sm">
                  <div className="flex items-center justify-between gap-sm text-[12px] font-semibold text-on-surface">
                    <span className="truncate max-w-[42%] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-success shrink-0">storefront</span>
                      {selected.fromSite?.name || selected.fromSite?.siteId}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant shrink-0">arrow_forward</span>
                    <span className="truncate max-w-[42%] text-right flex items-center gap-1 justify-end">
                      <span className="material-symbols-outlined text-[14px] text-primary shrink-0">home_work</span>
                      {selected.toSite?.name || selected.toSite?.siteId}
                    </span>
                  </div>
                  <div className="relative h-8 flex items-center">
                    <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden border border-border">
                      <div
                        className="h-full bg-gradient-to-r from-[#F472B6] to-primary rounded-full transition-all duration-500"
                        style={{ width: selected.status === 'Delivering' ? '68%' : '25%' }}
                      />
                    </div>
                    <span
                      className="absolute -translate-x-1/2 w-8 h-8 rounded-full bg-surface border-2 border-primary shadow-card flex items-center justify-center text-primary transition-all duration-500"
                      style={{ left: selected.status === 'Delivering' ? '68%' : '25%' }}
                    >
                      <span className="material-symbols-outlined text-[18px]">two_wheeler</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-on-surface-variant">
                    <span>Picked up</span>
                    <span className={selected.status === 'Delivering' ? 'text-primary' : ''}>{selected.status === 'Delivering' ? 'On the way' : 'Collecting'}</span>
                    <span>Shelter</span>
                  </div>
                </div>

                {selected.lastSeenSec != null && (
                  <div className="font-small text-small-sm text-on-surface-variant tabular-nums flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    Last GPS ping {selected.lastSeenSec}s ago
                    {selected.lat != null && selected.lng != null && (
                      <span className="ml-1 pl-2 border-l border-border">Coords: {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</span>
                    )}
                  </div>
                )}
                {selected.lat != null && selected.lng != null && <LiveRoadMap team={selected} />}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
