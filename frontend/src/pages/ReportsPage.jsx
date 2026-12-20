import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';

export default function ReportsPage({ reports, session, reportForm, setReportForm, onAction, searchQ = '' }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const q = searchQ.trim().toLowerCase();

  const visible = reports.filter((r) => {
    if (filter === 'New' && r.status !== 'new') return false;
    if (filter === 'Approved' && r.status !== 'approved') return false;
    if (filter === 'Rejected' && r.status !== 'rejected') return false;
    if (q && !`${r.siteName} ${r.landmark} ${r.itemType} ${r.reportedBy}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const active = selected || visible[0] || null;

  const statusPill = (status) => {
    if (status === 'approved') return { cls: 'bg-success-tint text-success border-success/20', icon: 'check_circle' };
    if (status === 'rejected') return { cls: 'bg-error-tint text-error border-error/20', icon: 'cancel' };
    return { cls: 'bg-primary-tint text-on-primary-tint border-primary/20', icon: 'fiber_new' };
  };

  return (
    <>
      <PageHeader
        icon="add_location_alt"
        title="Spotted needs"
        subtitle="Report a new street spot or shelter need. A coordinator reviews it before it joins the plan."
      />

      <form
        onSubmit={(e) => { e.preventDefault(); onAction('/reports', { ...reportForm, reportedBy: session.name }, 'Spot reported'); }}
        className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col animate-rise"
      >
        <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex items-center gap-md">
          <span className="w-9 h-9 rounded-card bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[19px]">report</span>
          </span>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-section text-section-md text-[#3B1A3B]">Report a spot</h3>
            <p className="font-small text-[12px] text-[#3B1A3B]/70">Share the location, item, and quantity you saw.</p>
          </div>
        </div>
        <div className="p-lg sm:p-xl grid grid-cols-12 gap-md items-end">
          <label className="col-span-12 sm:col-span-3 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Spot name</span>
            <input value={reportForm.siteName} onChange={(e) => setReportForm({ ...reportForm, siteName: e.target.value })} placeholder="e.g. Telibandha Gate" className="min-h-[46px] px-md bg-surface border border-border rounded-button" required />
          </label>
          <label className="col-span-12 sm:col-span-3 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Landmark</span>
            <input value={reportForm.landmark} onChange={(e) => setReportForm({ ...reportForm, landmark: e.target.value })} placeholder="Near flyover" className="min-h-[46px] px-md bg-surface border border-border rounded-button" />
          </label>
          <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Item</span>
            <select value={reportForm.itemType} onChange={(e) => setReportForm({ ...reportForm, itemType: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
              <option value="blanket">blanket</option>
              <option value="jacket">jacket</option>
              <option value="food">food</option>
            </select>
          </label>
          <label className="col-span-6 sm:col-span-2 flex flex-col gap-xs">
            <span className="font-small text-small-sm font-semibold text-on-surface">Qty</span>
            <input type="number" min="1" value={reportForm.qty} onChange={(e) => setReportForm({ ...reportForm, qty: Number(e.target.value) })} className="min-h-[46px] px-md bg-surface border border-border rounded-button tabular-nums" />
          </label>
          <button type="submit" className="col-span-12 sm:col-span-2 min-h-[46px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 active:scale-[0.99] transition">
            Report spot
          </button>
        </div>
      </form>

      <PillTabs options={['All', 'New', 'Approved', 'Rejected']} value={filter} onChange={setFilter} />

      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <div className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between">
            <span className="font-section text-section-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">campaign</span>
              Reported spots
            </span>
            <span className="font-badge text-badge-sm text-[#3B1A3B]/75 tabular-nums bg-white/40 px-2 py-1 rounded-full">{visible.length} reports</span>
          </div>
          <div className="divide-y divide-border max-h-[560px] overflow-y-auto">
            {visible.length === 0 ? (
              <div className="p-2xl">
                <EmptyState icon="search_off" title="No matching reports" hint="Try a different status filter or clear the search." />
              </div>
            ) : visible.map((r) => {
              const pill = statusPill(r.status);
              const isActive = active?.reportId === r.reportId;
              return (
                <button
                  key={r.reportId}
                  onClick={() => setSelected(r)}
                  className={`w-full text-left p-lg flex items-center justify-between gap-md hover:bg-background transition relative ${isActive ? 'bg-primary-tint/30' : ''}`}
                >
                  {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                  <div className="min-w-0">
                    <div className="font-label text-label-lg truncate">{r.siteName || 'Unnamed spot'}</div>
                    <div className="font-small text-small-sm text-on-surface-variant truncate flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">place</span>
                      {r.landmark} · {r.qty} {r.itemType} ({r.targetGroup})
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm uppercase shrink-0 ${pill.cls}`}>
                    <span className="material-symbols-outlined text-[14px]">{pill.icon}</span>
                    {r.status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-5 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md font-section text-section-md flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-primary">description</span>
            Report detail
          </div>
          {!active ? (
            <div className="p-xl text-center font-small text-small-sm text-on-surface-variant">Select a report to view details.</div>
          ) : (
            <div className="p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <div className="font-label text-label-lg">{active.siteName || 'Unnamed spot'}</div>
                <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm uppercase ${statusPill(active.status).cls}`}>
                  <span className="material-symbols-outlined text-[14px]">{statusPill(active.status).icon}</span>
                  {active.status}
                </span>
              </div>
              <div className="bg-background border border-border rounded-button p-md flex flex-col gap-xs font-small text-small-sm text-on-surface-variant">
                <span className="flex items-center justify-between gap-sm">
                  <span>Reported by</span>
                  <strong className="text-on-surface">{active.reportedBy}</strong>
                </span>
                <span className="flex items-center justify-between gap-sm">
                  <span>Need</span>
                  <strong className="text-on-surface">{active.qty} {active.itemType} ({active.targetGroup})</strong>
                </span>
                {active.landmark && (
                  <span className="flex items-center justify-between gap-sm">
                    <span>Landmark</span>
                    <strong className="text-on-surface">{active.landmark}</strong>
                  </span>
                )}
                {active.rejectionReason && (
                  <span className="text-error flex items-center gap-1 pt-1 border-t border-border">
                    <span className="material-symbols-outlined text-[15px]">info</span>
                    Reason: {active.rejectionReason}
                  </span>
                )}
              </div>
              {session.role === 'coordinator' && active.status === 'new' && (
                <div className="flex flex-col gap-sm pt-sm border-t border-border">
                  <button
                    onClick={() => onAction(`/reports/${active.reportId}/approve`, {}, 'Report approved & replanned')}
                    className="min-h-[44px] bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    Approve &amp; Add Need
                  </button>
                  <div className="flex gap-xs">
                    <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Rejection reason" className="flex-1 min-h-[44px] px-md border border-border rounded-button" />
                    <button
                      onClick={() => onAction(`/reports/${active.reportId}/reject`, { reason: rejectReason || 'Duplicate' }, 'Report rejected')}
                      className="min-h-[44px] px-md border border-error/40 text-error rounded-button font-small text-small-sm hover:bg-error-tint inline-flex items-center gap-1 transition"
                    >
                      <span className="material-symbols-outlined text-[17px]">block</span>
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
