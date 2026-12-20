import React from 'react';

export default function EmptyState({ icon = 'inbox', title, hint, action }) {
  return (
    <div className="bg-surface/80 border border-dashed border-border rounded-card px-xl py-2xl flex flex-col items-center justify-center text-center gap-sm">
      <span className="w-12 h-12 rounded-full bg-surface-subtle text-on-surface-variant inline-flex items-center justify-center">
        <span className="material-symbols-outlined text-[24px]">{icon}</span>
      </span>
      <h3 className="font-label text-label-lg text-on-surface">{title}</h3>
      {hint && <p className="font-small text-small-sm text-on-surface-variant max-w-sm">{hint}</p>}
      {action}
    </div>
  );
}
