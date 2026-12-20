import React from 'react';
import RoleAvatar from './RoleAvatar';

export default function Sidebar({ navItems, tab, setTab, session }) {
  return (
    <aside className="hidden md:flex w-[92px] shrink-0 relative bg-gradient-to-b from-[#FDF3FD] via-[#F8E8F8] to-[#F0D4F0] text-[#4A1D4A] flex-col items-center py-3 gap-2 sticky top-0 h-screen overflow-hidden border-r border-[#E6C6E6]">
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-36 h-36 rounded-full bg-primary/15 blur-3xl pointer-events-none" />

      <button
        onClick={() => setTab('tonight')}
        className="relative w-11 h-11 shrink-0 rounded-card bg-gradient-to-br from-[#F472B6] to-[#BE185D] flex items-center justify-center text-surface shadow-[0_6px_18px_-4px_rgba(219,39,119,0.55)] ring-1 ring-white/40 hover:brightness-105 active:scale-95 transition"
        title="Blanket Run"
        aria-label="Blanket Run home"
      >
        <span className="material-symbols-outlined text-[23px]">volunteer_activism</span>
      </button>
      <span className="relative font-badge text-[9px] uppercase tracking-[0.2em] text-[#8A4F8A]/75 leading-none">Run</span>

      <div className="w-10 h-px bg-[#4A1D4A]/10 shrink-0" />

      <nav className="relative w-full flex-1 min-h-0 px-2 py-1 flex flex-col gap-1 overflow-hidden">
        {navItems.map(([id, label, icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              title={label}
              aria-current={active ? 'page' : undefined}
              className={`relative w-full flex-1 min-h-0 py-0.5 px-1 rounded-card flex flex-col items-center justify-center gap-0.5 transition-all duration-150 ${
                active
                  ? 'bg-surface text-[#4A1D4A] shadow-[0_4px_14px_rgba(184,92,184,0.25)] ring-1 ring-primary/30'
                  : 'text-[#8A4F8A]/80 hover:text-[#4A1D4A] hover:bg-white/70 active:scale-[0.97]'
              }`}
            >
              {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary" />}
              <span className={`w-6 h-6 rounded-button inline-flex items-center justify-center transition shrink-0 ${active ? 'bg-primary-tint text-primary' : 'text-current'}`}>
                <span className="material-symbols-outlined text-[18px]">{icon}</span>
              </span>
              <span className={`text-[10px] leading-none tracking-tight truncate w-full text-center ${active ? 'font-bold' : 'font-semibold'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {session && (
        <div className="relative shrink-0 w-full flex flex-col items-center gap-1.5 pt-2.5 border-t border-[#4A1D4A]/10">
          <RoleAvatar role={session.role} size="md" className="border border-white shadow-sm" />
          <span className="font-badge text-[9px] uppercase tracking-wider text-[#8A4F8A]/85 max-w-[74px] truncate">
            {session.role}
          </span>
        </div>
      )}
    </aside>
  );
}
