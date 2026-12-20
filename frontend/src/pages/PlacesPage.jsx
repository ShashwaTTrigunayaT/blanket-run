import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';

export default function PlacesPage({ sites, stock, needs, session, onAction, searchQ = '' }) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [newSite, setNewSite] = useState({ name: '', type: 'spot', landmark: '', contactName: '', contactPhone: '', lat: 21.25, lng: 81.62 });
  const q = searchQ.trim().toLowerCase();

  const visible = sites.filter((s) => {
    if (typeFilter === 'Collection points' && s.type !== 'collection') return false;
    if (typeFilter === 'Shelters' && s.type !== 'shelter') return false;
    if (typeFilter === 'Spots' && s.type !== 'spot') return false;
    if (q && !`${s.name} ${s.landmark} ${s.type}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const active = selected || visible[0] || null;

  const typeIcon = (t) => (t === 'collection' ? 'storefront' : t === 'shelter' ? 'home_work' : 'pets');

  return (
    <>
      <PageHeader
        icon="place"
        title="Places"
        subtitle="Collection points, shelters, and street spots in the Blanket Run network."
      />

      <PillTabs options={['All', 'Collection points', 'Shelters', 'Spots']} value={typeFilter} onChange={setTypeFilter} />

      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <div className="col-span-12 lg:col-span-5 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card divide-y divide-border max-h-[620px] overflow-y-auto">
          {visible.length === 0 ? (
            <div className="p-2xl">
              <EmptyState icon="place" title="No matching places" hint="Clear the search or try another type." />
            </div>
          ) : visible.map((s) => {
            const isActive = active?.siteId === s.siteId;
            return (
              <button
                key={s.siteId}
                onClick={() => setSelected(s)}
                className={`relative w-full text-left p-lg flex items-center justify-between gap-sm hover:bg-background transition ${isActive ? 'bg-primary-tint/35' : ''}`}
              >
                {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                <div className="flex items-center gap-md min-w-0">
                  <span className={`w-10 h-10 rounded-button border inline-flex items-center justify-center shrink-0 ${isActive ? 'bg-primary text-on-primary border-primary' : 'bg-background border-border text-on-surface-variant'}`}>
                    <span className="material-symbols-outlined text-[19px]">{typeIcon(s.type)}</span>
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-lg truncate text-on-surface">{s.name}</div>
                    <div className="font-small text-small-sm text-on-surface-variant truncate flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] shrink-0">near_me</span>
                      {s.landmark}
                    </div>
                  </div>
                </div>
                <span className="px-sm py-1 rounded-full bg-surface-subtle border border-border font-badge text-[10px] text-on-surface-variant uppercase shrink-0">{s.type}</span>
              </button>
            );
          })}
        </div>

        <aside className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between gap-sm">
            <span className="font-section text-section-md truncate text-[#3B1A3B]">{active?.name || 'Select a place'}</span>
            {active && <span className="font-badge text-[10px] text-[#3B1A3B] bg-white/40 border border-white/50 px-2 py-1 rounded-full uppercase shrink-0">{active.type}</span>}
          </div>
          {active ? (
            <div className="p-lg flex flex-col gap-md">
              <div className="flex flex-wrap items-center gap-x-md gap-y-xs font-small text-small-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">near_me</span>
                  {active.landmark}
                </span>
                <span className="text-border">·</span>
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <strong className="text-on-surface">{active.contactName}</strong>
                  <span>({active.contactPhone ? `${String(active.contactPhone).slice(0, 2)}${'X'.repeat(Math.max(7, String(active.contactPhone).length - 2))}` : 'N/A'})</span>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div className="bg-background border border-border rounded-card p-md sm:p-lg flex flex-col gap-xs">
                  <div className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-success">inventory_2</span>
                    Current stock
                  </div>
                  {stock.filter((x) => x.siteId === active.siteId).length === 0 ? (
                    <span className="font-small text-small-sm text-on-surface-variant mt-xs">No stock recorded</span>
                  ) : stock.filter((x) => x.siteId === active.siteId).map((x) => (
                    <div key={x.stockKey} className="font-small text-small-sm flex justify-between py-1 border-b border-border last:border-b-0">
                      <span className="capitalize text-on-surface-variant">{x.itemType}</span>
                      <strong className="tabular-nums">{x.available}</strong>
                    </div>
                  ))}
                </div>
                <div className="bg-background border border-border rounded-card p-md sm:p-lg flex flex-col gap-xs">
                  <div className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-primary">assignment_late</span>
                    Current needs
                  </div>
                  {needs.filter((x) => x.siteId === active.siteId).length === 0 ? (
                    <span className="font-small text-small-sm text-on-surface-variant mt-xs">No active needs</span>
                  ) : needs.filter((x) => x.siteId === active.siteId).map((x) => (
                    <div key={x.needKey} className="font-small text-small-sm flex justify-between py-1 border-b border-border last:border-b-0">
                      <span className="capitalize text-on-surface-variant">{x.itemType}</span>
                      <strong className="tabular-nums">{x.outstanding}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-lg font-small text-small-sm text-on-surface-variant">Select a place to see stock and needs.</div>
          )}
        </aside>
      </div>

      {session.role === 'coordinator' && (
        <section className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex items-center gap-md">
            <span className="w-9 h-9 rounded-card bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px]">add_location_alt</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-section text-section-md text-[#3B1A3B]">Add place</h3>
              <p className="font-small text-[12px] text-[#3B1A3B]/70">Add a collection point, shelter, or street spot.</p>
            </div>
          </div>
          <div className="p-lg sm:p-xl grid grid-cols-1 sm:grid-cols-3 gap-md">
            <input value={newSite.name} onChange={(e) => setNewSite({ ...newSite, name: e.target.value })} placeholder="Place name" className="min-h-[46px] px-md border border-border rounded-button" />
            <select value={newSite.type} onChange={(e) => setNewSite({ ...newSite, type: e.target.value })} className="min-h-[46px] px-md border border-border rounded-button">
              <option value="collection">collection</option>
              <option value="shelter">shelter</option>
              <option value="spot">spot</option>
            </select>
            <input value={newSite.landmark} onChange={(e) => setNewSite({ ...newSite, landmark: e.target.value })} placeholder="Landmark" className="min-h-[46px] px-md border border-border rounded-button" />
            <label className="flex flex-col gap-xs">
              <span className="font-small text-[12px] text-on-surface-variant">Latitude</span>
              <input type="number" step="0.0001" value={newSite.lat} onChange={(e) => setNewSite({ ...newSite, lat: Number(e.target.value) })} className="min-h-[46px] px-md border border-border rounded-button tabular-nums" />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-small text-[12px] text-on-surface-variant">Longitude</span>
              <input type="number" step="0.0001" value={newSite.lng} onChange={(e) => setNewSite({ ...newSite, lng: Number(e.target.value) })} className="min-h-[46px] px-md border border-border rounded-button tabular-nums" />
            </label>
            <button onClick={() => onAction('/sites', newSite, 'Place saved')} className="self-end min-h-[46px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] transition">
              Save place
            </button>
          </div>
        </section>
      )}
    </>
  );
}
