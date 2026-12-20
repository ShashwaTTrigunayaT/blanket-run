import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import PillTabs from '../components/PillTabs';
import EmptyState from '../components/EmptyState';
import RoleAvatar from '../components/RoleAvatar';

export default function PeoplePage({ people, onRefresh, searchQ = '' }) {
  const [tab, setTab] = useState('Members');
  const [selectedName, setSelectedName] = useState(people[0]?.name || null);
  const [requests, setRequests] = useState([
    { id: 'req_1', name: 'Kabir Sharma', role: 'volunteer', note: 'NSS 2nd year · available tonight' },
    { id: 'req_2', name: 'Meera Patel', role: 'volunteer', note: 'Can cover Railway Station run' },
  ]);
  const q = searchQ.trim().toLowerCase();
  const visiblePeople = people.filter((p) => !q || `${p.name} ${p.role} ${p.team}`.toLowerCase().includes(q));
  const selected = visiblePeople.find((p) => p.name === selectedName) || visiblePeople[0] || null;

  return (
    <>
      <PageHeader
        icon="group"
        title="People"
        subtitle="Volunteer roster, delivery history, and pending join requests."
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
          { value: 'Members', label: 'Members', count: people.length },
          { value: 'Requests', label: 'Requests', count: requests.length },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'Requests' ? (
        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-primary">how_to_reg</span>
            <h3 className="font-section text-section-md">Join requests</h3>
          </div>
          <div className="divide-y divide-border">
            {requests.length === 0 ? (
              <div className="p-2xl">
                <EmptyState icon="how_to_reg" title="No pending requests" hint="New volunteer requests will appear here." />
              </div>
            ) : requests.map((r) => (
              <div key={r.id} className="p-lg flex flex-wrap items-center justify-between gap-md">
                <div className="flex items-center gap-md min-w-0">
                  <RoleAvatar role={r.role} size="lg" />
                  <div className="min-w-0">
                    <div className="font-label text-label-lg truncate">{r.name}</div>
                    <div className="font-small text-small-sm text-on-surface-variant truncate capitalize">{r.role} · {r.note}</div>
                  </div>
                </div>
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    onClick={() => setRequests((prev) => prev.filter((x) => x.id !== r.id))}
                    className="min-h-[40px] px-lg bg-surface text-error border border-error/40 rounded-button font-small text-small-sm hover:bg-error-tint inline-flex items-center gap-1 transition"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequests((prev) => prev.filter((x) => x.id !== r.id))}
                    className="min-h-[40px] px-lg bg-primary text-on-primary rounded-button font-small text-small-sm shadow-glow hover:brightness-105 inline-flex items-center gap-1 transition"
                  >
                    <span className="material-symbols-outlined text-[16px]">check</span>
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
          <div className="col-span-12 lg:col-span-7 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead className="bg-background border-b border-border">
                  <tr>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Name</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Role</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Active</th>
                    <th className="px-lg py-md font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Delivered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visiblePeople.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-lg py-2xl text-center font-small text-small-sm text-on-surface-variant">No matching volunteers.</td>
                    </tr>
                  ) : visiblePeople.map((m) => {
                    const isActive = selected?.name === m.name;
                    return (
                      <tr
                        key={m.name}
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedName(m.name); } }}
                        onClick={() => setSelectedName(m.name)}
                        className={`cursor-pointer hover:bg-background transition focus:outline-none focus-visible:bg-primary-tint/30 ${isActive ? 'bg-primary-tint/35' : ''}`}
                      >
                        <td className="px-lg py-md font-label text-label-lg">
                          <div className="flex items-center gap-sm">
                            <RoleAvatar role={m.role} size="md" className={isActive ? 'ring-2 ring-primary/40' : ''} />
                            <span className="truncate">{m.name}</span>
                          </div>
                        </td>
                        <td className="px-lg py-md font-small text-small-sm capitalize">
                          <span className="px-sm py-0.5 rounded-full bg-surface-subtle border border-border font-badge text-[11px]">{m.role}</span>
                        </td>
                        <td className="px-lg py-md font-small text-small-sm tabular-nums">{m.activePickups}</td>
                        <td className="px-lg py-md font-small text-small-sm tabular-nums font-semibold text-success">{m.deliveredCount}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card lg:sticky lg:top-20">
            <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center gap-sm">
              <RoleAvatar role={selected?.role} size="md" />
              <h3 className="font-section text-section-md truncate">{selected ? selected.name : 'Select a member'}</h3>
            </div>
            {selected ? (
              <div className="p-lg flex flex-col gap-md">
                <div className="font-small text-small-sm text-on-surface-variant flex flex-wrap items-center gap-1">
                  <span className="inline-flex items-center gap-1 px-sm py-1 rounded-full bg-surface-subtle font-badge text-[11px]">
                    <span className="material-symbols-outlined text-[14px]">groups</span>
                    {selected.team}
                  </span>
                  <span className="inline-flex items-center gap-1 px-sm py-1 rounded-full bg-primary-tint text-on-primary-tint font-badge text-[11px] capitalize">
                    <span className="material-symbols-outlined text-[14px]">badge</span>
                    {selected.role}
                  </span>
                </div>
                <h4 className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide">Delivery history</h4>
                <div className="flex flex-col gap-xs max-h-64 overflow-y-auto pr-1">
                  {(selected.history || []).length === 0 ? (
                    <span className="font-small text-small-sm text-on-surface-variant">No deliveries yet.</span>
                  ) : (selected.history || []).map((h) => (
                    <div key={h.pickupId} className="px-md py-sm bg-background rounded-button border border-border flex items-center justify-between gap-sm font-small text-small-sm">
                      <span className="truncate">{h.summary}</span>
                      <span className="px-2 py-0.5 rounded-full bg-surface-subtle font-badge text-[10px] uppercase text-on-surface-variant shrink-0">{h.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-lg font-small text-small-sm text-on-surface-variant">Select a volunteer to see their history.</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
