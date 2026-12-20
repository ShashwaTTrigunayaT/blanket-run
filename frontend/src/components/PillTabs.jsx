import React from 'react';

export default function PillTabs({ options, value, onChange, tone = 'dark' }) {
  const items = (options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  return (
    <div
      role="tablist"
      className="inline-flex flex-wrap items-center bg-surface border border-border rounded-button p-1 gap-1 shadow-card max-w-full"
    >
      {items.map((o) => {
        const active = value === o.value;
        const activeCls =
          tone === 'primary'
            ? 'bg-primary text-on-primary shadow-glow'
            : 'bg-on-background text-surface shadow-sm';
        const countCls = active
          ? tone === 'primary'
            ? 'bg-black/15 text-on-primary'
            : 'bg-surface/20 text-surface'
          : 'bg-surface-subtle text-on-surface-variant';
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`min-h-[40px] px-2.5 sm:px-md rounded-[6px] font-small text-small-sm whitespace-nowrap inline-flex items-center gap-1.5 transition-all duration-150 ${
              active ? `${activeCls} font-semibold` : 'text-on-surface-variant hover:text-on-surface hover:bg-background'
            }`}
          >
            {o.label}
            {o.count != null && (
              <span className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none ${countCls}`}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
