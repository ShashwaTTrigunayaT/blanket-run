import React, { useState } from 'react';
import RoleAvatar from './RoleAvatar';

export default function HeaderBar({
  activeTitle, searchQ, setSearchQ, lang, setLang, session,
  onRefresh, onSignOut, refreshing = false,
}) {
  const [mobileSearch, setMobileSearch] = useState(false);

  return (
    <header className="sticky top-0 z-20 shrink-0 bg-surface/95 border-b border-border shadow-[0_1px_3px_rgba(42,18,69,0.06)]">
      <div className="h-16 px-lg sm:px-xl flex items-center justify-between gap-md">
        <div className="flex items-center gap-md min-w-0">
          <span className="md:hidden w-9 h-9 rounded-button bg-gradient-to-br from-[#F472B6] to-[#BE185D] text-surface inline-flex items-center justify-center shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-[19px]">volunteer_activism</span>
          </span>
          <h1 className="font-title text-[20px] sm:text-title-lg text-on-background truncate">{activeTitle}</h1>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-sm py-1 rounded-full bg-primary-tint text-on-primary-tint font-badge text-[11px] uppercase tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            {session.role}
          </span>
        </div>

        <div className="flex items-center gap-sm sm:gap-md">
          <div className="hidden sm:flex items-center bg-background border border-border rounded-full px-md h-10 gap-xs w-56 lg:w-64 transition">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">search</span>
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Filter sites, items, people..."
              className="bg-transparent text-on-surface font-small text-small-sm outline-none flex-1 min-w-0 border-none shadow-none focus:ring-0 p-0"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => setSearchQ('')}
                className="text-on-surface-variant hover:text-on-surface inline-flex items-center"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            title="Search"
            aria-label="Search"
            aria-expanded={mobileSearch}
            className={`sm:hidden h-10 w-10 rounded-button border inline-flex items-center justify-center transition ${
              mobileSearch
                ? 'bg-on-background text-surface border-on-background'
                : 'bg-surface border-border text-on-surface hover:bg-surface-subtle'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">{mobileSearch ? 'close' : 'search'}</span>
          </button>

          <button
            onClick={onRefresh}
            title="Refresh data"
            className="h-10 w-10 sm:w-auto sm:px-md rounded-button bg-surface border border-border hover:bg-surface-subtle text-on-surface font-small text-small-sm inline-flex items-center justify-center gap-xs transition active:scale-[0.98]"
          >
            <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}>refresh</span>
            <span className="hidden lg:inline">Refresh</span>
          </button>

          <div className="inline-flex items-center bg-background border border-border rounded-button p-1 gap-1">
            <button
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-[32px] px-sm rounded-[6px] font-badge text-[11px] transition ${
                lang === 'en' ? 'bg-on-background text-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              className={`min-h-[32px] px-sm rounded-[6px] font-badge text-[11px] transition ${
                lang === 'hi' ? 'bg-on-background text-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              HI
            </button>
          </div>

          <button
            onClick={onSignOut}
            title="Sign out"
            className="h-10 px-sm sm:px-2.5 sm:pr-md rounded-button bg-surface-subtle hover:bg-border/50 font-small text-small-sm inline-flex items-center gap-sm transition"
          >
            <RoleAvatar role={session.role} size="sm" />
            <span className="hidden md:inline font-semibold max-w-[110px] truncate">{session.name}</span>
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">logout</span>
          </button>
        </div>
      </div>

      {mobileSearch && (
        <div className="sm:hidden px-lg pb-md animate-fade">
          <div className="flex items-center bg-background border border-border rounded-button px-md h-11 gap-sm">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">search</span>
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Filter sites, items, people..."
              className="bg-transparent text-on-surface font-small text-small-sm outline-none flex-1 min-w-0 border-none shadow-none focus:ring-0 p-0"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => setSearchQ('')}
                className="text-on-surface-variant hover:text-on-surface inline-flex items-center"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
