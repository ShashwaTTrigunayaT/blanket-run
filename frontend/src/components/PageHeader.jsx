import React from 'react';

export default function PageHeader({ icon, title, subtitle, actions, badge }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-md animate-rise">
      <div className="flex items-start gap-md min-w-0">
        {icon && (
          <span className="w-11 h-11 rounded-card bg-gradient-to-br from-[#E9B3E9] to-[#D473D4] text-[#4A1D4A] inline-flex items-center justify-center shrink-0 shadow-card">
            <span className="material-symbols-outlined text-[22px]">{icon}</span>
          </span>
        )}
        <div className="min-w-0 flex flex-col gap-xs">
          <div className="flex flex-wrap items-center gap-sm">
            <h2 className="font-title text-title-lg text-on-background">{title}</h2>
            {badge}
          </div>
          {subtitle && (
            <p className="font-small text-small-sm text-on-surface-variant max-w-2xl">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-sm">{actions}</div>}
    </div>
  );
}
