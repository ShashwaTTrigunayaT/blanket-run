import React, { useState } from 'react';
import { buildWhatsAppUrl } from '../api/client';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';

const STATUS_BADGE = {
  suggested: { cls: 'bg-primary-tint text-on-primary-tint border-primary/20', icon: 'radio_button_unchecked', label: 'Open' },
  claimed: { cls: 'bg-surface-subtle text-on-surface border-border', icon: 'person', label: 'Assigned' },
  collected: { cls: 'bg-warning-tint text-warning border-warning/20', icon: 'two_wheeler', label: 'On the way' },
  delivered: { cls: 'bg-success-tint text-success border-success/20', icon: 'check_circle', label: 'Done' },
};

const rowBtn = 'min-h-[34px] px-2 rounded-button font-badge text-[11px] inline-flex items-center gap-1 transition active:scale-[0.97] whitespace-nowrap';

export default function BoardPage({ tonight, session, searchQ = '', onClaim, onAction, onPlayAudio, onShareLocation, sharingPickupId, onCheckEta, etaInfo, lang }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [assignPid, setAssignPid] = useState(null);
  const [assignLead, setAssignLead] = useState('');
  const [selected, setSelected] = useState(null);

  const pickups = tonight.pickups || [];
  const openCount = pickups.filter((p) => p.status === 'suggested').length;
  const activeCount = pickups.filter((p) => p.status === 'claimed' || p.status === 'collected').length;
  const overdueCount = pickups.filter((p) => p.status === 'claimed' && p.claimedAtEpoch && (Date.now() / 1000 - p.claimedAtEpoch) > 120).length;
  const q = searchQ.trim().toLowerCase();

  const filtered = pickups.filter((p) => {
    const isOverdue = p.status === 'claimed' && p.claimedAtEpoch && (Date.now() / 1000 - p.claimedAtEpoch) > 120;
    if (statusFilter === 'Open' && p.status !== 'suggested') return false;
    if (statusFilter === 'Assigned' && p.status !== 'claimed') return false;
    if (statusFilter === 'On the way' && p.status !== 'collected') return false;
    if (statusFilter === 'Overdue' && !isOverdue) return false;
    if (statusFilter === 'Done' && p.status !== 'delivered') return false;
    if (urgencyFilter === 'HIGH' && Number(p.urgency) !== 3) return false;
    if (urgencyFilter === 'MEDIUM' && Number(p.urgency) !== 2) return false;
    if (urgencyFilter === 'LOW' && Number(p.urgency) !== 1) return false;
    if (q && !`${p.fromSiteName} ${p.toSiteName} ${p.itemType} ${p.leadVolunteer || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const activePickup = selected || filtered[0] || null;

  const summary = [
    { label: 'Open', value: openCount, icon: 'radio_button_unchecked', cls: 'text-primary bg-primary-tint' },
    { label: 'Active', value: activeCount, icon: 'local_shipping', cls: 'text-on-background bg-surface-subtle' },
    { label: 'Overdue', value: overdueCount, icon: 'timer', cls: overdueCount ? 'text-error bg-error-tint' : 'text-on-surface-variant bg-surface-subtle' },
  ];

  return (
    <>
      <PageHeader
        icon="dashboard"
        title="Who is doing what"
        subtitle="Every pickup line tonight, with claim state, team, and live actions in one place."
      />

      <section className="bg-surface border border-border rounded-card shadow-card p-lg flex flex-col gap-md animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            {summary.map((s) => (
              <div key={s.label} className="flex items-center gap-sm bg-background border border-border rounded-button px-md py-2">
                <span className={`w-8 h-8 rounded-button inline-flex items-center justify-center ${s.cls}`}>
                  <span className="material-symbols-outlined text-[18px]">{s.icon}</span>
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-title text-[18px] tabular-nums text-on-surface">{s.value}</span>
                  <span className="font-badge text-[10px] uppercase text-on-surface-variant tracking-wide mt-0.5">{s.label}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-sm">
            <PillTabs
              options={['All', 'Open', 'Assigned', 'On the way', 'Overdue', 'Done']}
              value={statusFilter}
              onChange={setStatusFilter}
            />
            <PillTabs
              options={['All', 'HIGH', 'MEDIUM', 'LOW']}
              value={urgencyFilter}
              onChange={setUrgencyFilter}
              tone="primary"
            />
          </div>
        </div>
      </section>

      {etaInfo && (
        <section className="bg-gradient-to-r from-primary-tint to-[#FDF2F8] border border-primary/30 rounded-card p-lg flex flex-wrap items-center justify-between gap-md shadow-card animate-rise">
          <div className="flex items-center gap-md min-w-0">
            <span className="w-11 h-11 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0 shadow-glow">
              <span className="material-symbols-outlined text-[22px]">two_wheeler</span>
            </span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-badge text-badge-sm text-on-primary-tint uppercase tracking-wide">Live shelter ETA</span>
              <span className="font-label text-label-lg text-on-surface">
                {etaInfo.sharingActive
                  ? (lang === 'hi'
                      ? `${etaInfo.leadFirstName} रास्ते में हैं · लगभग ${etaInfo.etaMinutes ?? '?'} मिनट दूर`
                      : `${etaInfo.leadFirstName} is on the way · ${etaInfo.etaLabel}`)
                  : (lang === 'hi' ? 'स्वयंसेवक ने अभी लोकेशन शेयर नहीं की है' : 'Volunteer is not sharing location yet')}
              </span>
            </div>
          </div>
          {etaInfo.position && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${etaInfo.position.lat}&mlon=${etaInfo.position.lng}#map=16/${etaInfo.position.lat}/${etaInfo.position.lng}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[40px] px-md bg-surface border border-border rounded-button font-label text-label-md hover:bg-surface-subtle transition inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">map</span>
              Open Map
            </a>
          )}
        </section>
      )}

      <div className="flex flex-col gap-lg lg:gap-xl">
        <div className="min-w-0 flex flex-col gap-md">
          <section className="bg-surface border border-border rounded-card overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1160px]">
                <thead className="bg-background border-b border-border">
                  <tr>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Route</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Items</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Status</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((p) => {
                    const st = STATUS_BADGE[p.status] || { cls: 'bg-surface-subtle text-on-surface border-border', icon: 'info', label: p.status };
                    const active = activePickup?.pickupId === p.pickupId;
                    return (
                      <tr
                        key={p.pickupId}
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(p); } }}
                        onClick={() => setSelected(p)}
                        className={`hover:bg-background/75 cursor-pointer transition focus:outline-none focus-visible:bg-primary-tint/30 ${active ? 'bg-primary-tint/30' : ''}`}
                      >
                        <td className="px-lg py-md font-small text-small-sm">
                          <div className="flex items-start gap-sm">
                            <span className={`mt-0.5 w-7 h-7 rounded-button inline-flex items-center justify-center shrink-0 ${active ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-on-surface-variant'}`}>
                              <span className="material-symbols-outlined text-[16px]">route</span>
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-on-surface">{p.fromSiteName} → {p.toSiteName}</div>
                              <div className="flex flex-wrap items-center gap-1 mt-1">
                                {p.leadVolunteer && (
                                  <span className="text-[11px] text-on-surface-variant inline-flex items-center gap-0.5">
                                    <span className="material-symbols-outlined text-[13px]">person</span>
                                    Lead: {p.leadVolunteer}
                                  </span>
                                )}
                                {p.weatherReason && <span className="px-2 py-0.5 rounded-full bg-warning-tint text-warning font-badge text-[10px]">{p.weatherReason}</span>}
                                {p.escalated && <span className="px-2 py-0.5 rounded-full bg-error-tint text-error font-badge text-[10px]">ESCALATED</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-lg py-md font-small text-small-sm tabular-nums whitespace-nowrap font-semibold">{p.qty} {p.itemType}</td>
                        <td className="px-lg py-md whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm ${st.cls}`}>
                            <span className="material-symbols-outlined text-[14px]">{st.icon}</span>
                            {st.label}
                          </span>
                        </td>
                        <td className="px-lg py-md">
                          <div className="flex items-center gap-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            {p.status === 'suggested' && (
                              <>
                                <button onClick={() => onClaim(p)} className={`${rowBtn} bg-primary text-on-primary hover:brightness-105 shadow-sm`}>
                                  <span className="material-symbols-outlined text-[15px]">bolt</span>
                                  Claim
                                </button>
                                {session.role === 'coordinator' && (
                                  <button onClick={() => { setAssignPid(p.pickupId); setAssignLead(''); }} className={`${rowBtn} bg-surface-subtle border border-border text-on-surface hover:bg-background`}>
                                    <span className="material-symbols-outlined text-[15px]">person_add</span>
                                    Assign
                                  </button>
                                )}
                              </>
                            )}
                            {(p.status === 'claimed' || p.status === 'collected') && !(p.teamMembers || []).includes(session.name) && (
                              <button onClick={() => onAction(`/pickups/${p.pickupId}/join`, { volunteer: session.name }, 'Joined team')} className={`${rowBtn} bg-surface-subtle border border-border text-on-surface hover:bg-background`}>
                                <span className="material-symbols-outlined text-[15px]">group_add</span>
                                Join
                              </button>
                            )}
                            {p.status === 'claimed' && (
                              <>
                                <button onClick={() => onAction(`/pickups/${p.pickupId}/collect`, { volunteer: session.name }, 'Marked collected')} className={`${rowBtn} bg-primary text-on-primary hover:brightness-105 shadow-sm`}>
                                  <span className="material-symbols-outlined text-[15px]">inventory</span>
                                  Collect
                                </button>
                                <button onClick={() => onAction(`/pickups/${p.pickupId}/cancel`, { volunteer: session.name, reason: 'Released' }, 'Claim cancelled')} className={`${rowBtn} bg-error-tint text-error hover:bg-error/20`}>
                                  <span className="material-symbols-outlined text-[15px]">close</span>
                                  Cancel
                                </button>
                              </>
                            )}
                            {p.status === 'collected' && (
                              <button onClick={() => onAction(`/pickups/${p.pickupId}/deliver`, { volunteer: session.name }, 'Delivered!')} className={`${rowBtn} bg-success text-on-success hover:brightness-105 shadow-sm`}>
                                <span className="material-symbols-outlined text-[15px]">check_circle</span>
                                Deliver
                              </button>
                            )}
                            {(p.status === 'claimed' || p.status === 'collected') && (
                              <>
                                {onPlayAudio && (
                                  <button onClick={() => onPlayAudio(p.pickupId)} className={`${rowBtn} bg-surface-subtle border border-border text-on-surface hover:bg-background`}>
                                    <span className="material-symbols-outlined text-[15px]">volume_up</span>
                                    Hindi
                                  </button>
                                )}
                                {onShareLocation && session.role !== 'shelter' && (
                                  <button
                                    onClick={() => onShareLocation(p.pickupId)}
                                    className={`${rowBtn} ${sharingPickupId === p.pickupId ? 'bg-error-tint text-error' : 'bg-primary-tint text-on-primary-tint hover:bg-primary-tint/70'}`}
                                  >
                                    <span className="material-symbols-outlined text-[15px]">my_location</span>
                                    {sharingPickupId === p.pickupId ? 'Stop GPS' : 'Share GPS'}
                                  </button>
                                )}
                                {onCheckEta && (
                                  <button onClick={() => onCheckEta(p.pickupId)} className={`${rowBtn} bg-surface-subtle border border-border text-on-surface hover:bg-background`}>
                                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                                    ETA
                                  </button>
                                )}
                              </>
                            )}
                            <a href={buildWhatsAppUrl(p)} target="_blank" rel="noreferrer" className={`${rowBtn} bg-success-tint text-success hover:bg-success/15`}>
                              <span className="material-symbols-outlined text-[15px]">share</span>
                              WhatsApp
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {filtered.length === 0 && (
            <EmptyState
              icon="filter_alt_off"
              title="No pickups match these filters"
              hint="Try a different status or urgency, or clear the search."
              action={
                <button
                  onClick={() => { setStatusFilter('All'); setUrgencyFilter('All'); }}
                  className="min-h-[40px] px-lg bg-surface border border-border rounded-button font-small text-small-sm hover:bg-surface-subtle transition"
                >
                  Clear filters
                </button>
              }
            />
          )}

          {assignPid && session.role === 'coordinator' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!assignLead.trim()) return;
                onAction(`/pickups/${assignPid}/assign`, { leadVolunteer: assignLead.trim(), teamMembers: [assignLead.trim()] }, 'Pickup assigned');
                setAssignPid(null);
              }}
              className="bg-surface border border-border rounded-card p-lg shadow-card flex flex-wrap items-end gap-md animate-rise"
            >
              <div className="w-full flex items-center gap-sm">
                <span className="w-8 h-8 rounded-button bg-primary-tint text-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">person_add</span>
                </span>
                <span className="font-section text-section-md">Assign pickup</span>
                <span className="font-badge text-[11px] text-on-surface-variant bg-surface-subtle px-2 py-0.5 rounded-full">{assignPid}</span>
              </div>
              <label className="flex-1 min-w-[220px] flex flex-col gap-xs">
                <span className="font-small text-small-sm font-semibold text-on-surface">Volunteer name</span>
                <input value={assignLead} onChange={(e) => setAssignLead(e.target.value)} placeholder="e.g. Asha" className="min-h-[44px] px-md bg-surface border border-border rounded-button" required />
              </label>
              <button type="submit" className="min-h-[44px] px-lg bg-primary text-on-primary rounded-button font-label text-label-md shadow-glow hover:brightness-105 transition">Assign now</button>
              <button type="button" onClick={() => setAssignPid(null)} className="min-h-[44px] px-md bg-surface border border-border rounded-button font-small text-small-sm hover:bg-surface-subtle transition">Cancel</button>
            </form>
          )}
        </div>

        <aside className="min-w-0 bg-surface border border-border rounded-card shadow-card overflow-hidden">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex flex-wrap items-center justify-between gap-sm">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-badge text-badge-sm text-[#3B1A3B]/65 uppercase tracking-wide">Pickup detail</span>
              <h3 className="font-section text-section-md leading-snug text-[#3B1A3B]">
                {activePickup ? `${activePickup.fromSiteName} → ${activePickup.toSiteName}` : 'Select a pickup'}
              </h3>
            </div>
            <span className="w-9 h-9 rounded-button bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px]">local_shipping</span>
            </span>
          </div>
          {activePickup ? (
            <div className="p-lg sm:p-xl flex flex-col gap-md">
              <div className="flex flex-wrap items-center gap-sm">
                <span className="px-sm py-1 rounded-button bg-background border border-border font-badge text-badge-sm tabular-nums inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-on-surface-variant">inventory_2</span>
                  {activePickup.qty} {activePickup.itemType}
                </span>
                {(() => {
                  const b = STATUS_BADGE[activePickup.status] || {};
                  return (
                    <span className={`inline-flex items-center gap-1 px-sm py-1 rounded-full border font-badge text-badge-sm ${b.cls || 'bg-surface-subtle text-on-surface border-border'}`}>
                      <span className="material-symbols-outlined text-[14px]">{b.icon || 'info'}</span>
                      {b.label || activePickup.status}
                    </span>
                  );
                })()}
                <span className="px-sm py-1 rounded-button bg-surface-subtle font-badge text-badge-sm inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-on-surface-variant">near_me</span>
                  {(activePickup.distanceUnits / 10).toFixed(1)} km
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                <div className="bg-background border border-border rounded-card p-md flex items-center gap-sm min-w-0">
                  <span className="w-9 h-9 rounded-button bg-primary-tint text-primary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-badge text-[10px] uppercase tracking-wide text-on-surface-variant">Lead</span>
                    <span className="font-label text-label-lg text-on-surface truncate">{activePickup.leadVolunteer || 'Unassigned'}</span>
                  </div>
                </div>
                <div className="bg-background border border-border rounded-card p-md flex items-center gap-sm min-w-0">
                  <span className="w-9 h-9 rounded-button bg-surface-subtle text-on-surface-variant inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">group</span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-badge text-[10px] uppercase tracking-wide text-on-surface-variant">Team</span>
                    <span className="font-label text-[14px] font-semibold text-on-surface break-words">{(activePickup.teamMembers || []).join(', ') || 'None yet'}</span>
                  </div>
                </div>
                <div className="bg-background border border-border rounded-card p-md flex items-center gap-sm min-w-0">
                  <span className="w-9 h-9 rounded-button bg-primary-tint text-primary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">favorite</span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-badge text-[10px] uppercase tracking-wide text-on-surface-variant">Target</span>
                    <span className="font-label text-label-lg text-on-surface capitalize">{activePickup.targetGroup || 'people'}</span>
                  </div>
                </div>
              </div>

              {activePickup.weatherReason && (
                <div className="px-md py-sm rounded-button bg-warning-tint text-warning font-small text-small-sm font-semibold flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[18px]">ac_unit</span>
                  {activePickup.weatherReason}
                </div>
              )}
            </div>
          ) : (
            <div className="p-lg font-small text-small-sm text-on-surface-variant">
              Pick a row to see the lead, team, and target group.
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
