import React from 'react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';

export default function UpdatesPage({ updates, onViewBoard, searchQ = '' }) {
  const q = searchQ.trim().toLowerCase();
  const visible = updates.filter((u) => !q || `${u.summary} ${u.actor} ${u.actionType}`.toLowerCase().includes(q));

  const meta = (type) => {
    if (type === 'CLAIM' || type === 'COLLECT') return { color: 'bg-primary', icon: 'bolt', ring: 'ring-primary/20' };
    if (type === 'DELIVER' || type === 'APPROVE_DRAFT' || type === 'APPROVE_REPORT') return { color: 'bg-success', icon: 'check_circle', ring: 'ring-success/20' };
    if (type === 'CANCEL' || type === 'OVERCLAIM' || type === 'AUTO_RELEASE' || type === 'ESCALATION_ALERT') return { color: 'bg-error', icon: 'warning', ring: 'ring-error/20' };
    return { color: 'bg-outline', icon: 'info', ring: 'ring-outline/20' };
  };

  return (
    <section className="flex flex-col gap-md max-w-[960px]">
      <PageHeader
        icon="notifications"
        title="Updates"
        subtitle="A live timeline of claims, deliveries, approvals, and alerts."
        badge={
          <span className="px-sm py-1 rounded-full bg-surface-subtle border border-border font-badge text-badge-sm text-on-surface-variant tabular-nums">
            {visible.length} events
          </span>
        }
      />

      {visible.length === 0 ? (
        <EmptyState icon="notifications_off" title="No updates match your filter" hint="Clear the search to see all activity." />
      ) : (
        <div className="flex flex-col gap-md border-l-2 border-border pl-lg ml-2">
          {visible.map((u) => {
            const m = meta(u.actionType);
            return (
              <article
                key={u.sortKey}
                className="relative bg-surface border border-border rounded-card p-lg shadow-card hover:shadow-card-hover transition-shadow flex flex-col gap-sm animate-rise"
              >
                <span className={`w-3.5 h-3.5 rounded-full absolute -left-[25px] top-6 ring-4 ring-background ${m.color}`} />
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-small text-small-sm text-on-surface-variant tabular-nums flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-on-surface-variant">history</span>
                    {u.timestamp?.slice(11, 19)}
                    <span className="text-border">·</span>
                    <strong className="text-on-surface">{u.actor}</strong>
                  </span>
                  <button
                    onClick={onViewBoard}
                    className="font-small text-[13px] text-on-primary-tint font-semibold hover:underline inline-flex items-center gap-0.5 shrink-0"
                  >
                    View board
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
                <div className="flex items-start gap-sm">
                  <span className={`w-8 h-8 rounded-button inline-flex items-center justify-center shrink-0 text-surface ${m.color}`}>
                    <span className="material-symbols-outlined text-[17px]">{m.icon}</span>
                  </span>
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <h3 className="font-label text-label-lg text-on-surface leading-snug">{u.summary}</h3>
                    <span className="w-fit font-badge text-[11px] px-sm py-0.5 rounded-full bg-surface-subtle text-on-surface-variant">
                      {u.actionType}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
