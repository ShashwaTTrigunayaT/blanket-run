import React from 'react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';

export default function StockPage({ stock, sites, siteMap, session, stockForm, setStockForm, onAction, onPhotoUpload, searchQ = '' }) {
  const q = searchQ.trim().toLowerCase();
  const grouped = {};
  stock.forEach((s) => {
    const sName = siteMap[s.siteId]?.name || s.siteId;
    if (q && !`${sName} ${s.itemType}`.toLowerCase().includes(q)) return;
    grouped[s.siteId] = grouped[s.siteId] || [];
    grouped[s.siteId].push(s);
  });

  const itemIcon = (type) => (type === 'food' ? 'restaurant' : type === 'jacket' ? 'checkroom' : 'bed');

  return (
    <>
      <PageHeader
        icon="inventory_2"
        title="Stock by site"
        subtitle="Quantities update automatically as pickups are claimed and delivered."
        actions={
          session.role === 'coordinator' && onPhotoUpload && (
            <label className="min-h-[44px] px-md bg-surface border border-border rounded-button font-label text-label-md inline-flex items-center gap-1.5 cursor-pointer hover:bg-surface-subtle shadow-card transition">
              <span className="material-symbols-outlined text-[19px] text-primary">photo_camera</span>
              Count pile from photo (AI)
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhotoUpload(f, stockForm.siteId); e.target.value = ''; }}
              />
            </label>
          )
        }
      />

      {session.role === 'coordinator' && (
        <form
          onSubmit={(e) => { e.preventDefault(); onAction('/stock', stockForm, 'Stock added'); }}
          className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col animate-rise"
        >
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex items-center gap-md">
            <span className="w-9 h-9 rounded-card bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px]">add_box</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-section text-section-md text-[#3B1A3B]">Add stock</h3>
              <p className="font-small text-[12px] text-[#3B1A3B]/70">Log donated items at a collection point.</p>
            </div>
          </div>
          <div className="p-lg sm:p-xl grid grid-cols-12 gap-md items-end">
            <label className="col-span-12 sm:col-span-4 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Site</span>
              <select value={stockForm.siteId} onChange={(e) => setStockForm({ ...stockForm, siteId: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                {sites.map((s) => <option key={s.siteId} value={s.siteId}>{s.name}</option>)}
              </select>
            </label>
            <label className="col-span-6 sm:col-span-3 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Item</span>
              <select value={stockForm.itemType} onChange={(e) => setStockForm({ ...stockForm, itemType: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                <option value="blanket">blanket</option>
                <option value="jacket">jacket</option>
                <option value="food">food</option>
              </select>
            </label>
            <label className="col-span-6 sm:col-span-3 flex flex-col gap-xs">
              <span className="font-small text-small-sm font-semibold text-on-surface">Quantity</span>
              <input type="number" value={stockForm.delta} onChange={(e) => setStockForm({ ...stockForm, delta: Number(e.target.value) })} className="min-h-[46px] px-md bg-surface border border-border rounded-button tabular-nums" />
            </label>
            <button type="submit" className="col-span-12 sm:col-span-2 min-h-[46px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] transition">
              Add
            </button>
          </div>
        </form>
      )}

      {Object.keys(grouped).length === 0 ? (
        <EmptyState icon="inventory_2" title="No stock entries match your filter" hint="Add stock or clear the search to see all sites." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg">
          {Object.entries(grouped).map(([sid, items]) => (
            <section key={sid} className="bg-surface border border-border rounded-card overflow-hidden shadow-card hover:shadow-card-hover transition-shadow flex flex-col">
              <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between gap-sm">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-badge text-[10px] uppercase tracking-wide text-[#3B1A3B]/65">Collection point</span>
                  <h3 className="font-section text-section-md truncate">{siteMap[sid]?.name || sid}</h3>
                </div>
                <span className="w-9 h-9 rounded-button bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[19px]">inventory_2</span>
                </span>
              </div>
              <div className="p-md flex flex-col">
                {items.map((it) => (
                  <div key={it.stockKey} className="py-sm px-xs flex items-center justify-between gap-sm border-b border-border last:border-b-0">
                    <div className="flex items-center gap-sm min-w-0">
                      <span className={`w-9 h-9 rounded-button border inline-flex items-center justify-center shrink-0 ${it.isExpired ? 'bg-error-tint border-error/20 text-error' : 'bg-background border-border text-on-surface-variant'}`}>
                        <span className="material-symbols-outlined text-[18px]">{itemIcon(it.itemType)}</span>
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-lg capitalize truncate">{it.itemType}</span>
                        {it.isExpired && (
                          <span className="font-badge text-[10px] text-error uppercase inline-flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-[12px]">warning</span>
                            Expired — excluded
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`px-md py-1 rounded-full font-badge text-badge-sm tabular-nums shrink-0 ${it.isExpired ? 'bg-error-tint text-error' : 'bg-success-tint text-success'}`}>
                      {it.available}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
