import React, { useState } from 'react';
import PillTabs from '../components/PillTabs';

export default function InboxPage({ drafts, selectedDraft, editDraft, setEditDraft, setSelectedDraftId, rawMsg, setRawMsg, parsing, onParseText, onVoiceUpload, onAction, sites, searchQ = '' }) {
  const [sourceFilter, setSourceFilter] = useState('All');
  const q = searchQ.trim().toLowerCase();

  const filteredDrafts = (drafts || []).filter((d) => {
    if (sourceFilter === 'Message' && (d.source || 'message') !== 'message') return false;
    if (sourceFilter === 'Voice note' && d.source !== 'voice') return false;
    if (sourceFilter === 'Photo' && d.source !== 'photo') return false;
    if (q && !`${d.rawText} ${d.parsed?.intent || ''} ${d.parsed?.itemType || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const sourceIcon = (src) => (src === 'voice' ? 'mic' : src === 'photo' ? 'photo_camera' : 'chat');

  return (
    <>
      <form onSubmit={onParseText} className="bg-surface border border-border rounded-card shadow-card overflow-hidden flex flex-col animate-rise">
        <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex flex-wrap items-center justify-between gap-md">
          <div className="flex items-center gap-md min-w-0">
            <span className="w-10 h-10 rounded-card bg-white/40 text-[#9D174D] inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="font-section text-section-md text-[#3B1A3B]">Message &amp; voice intake</h2>
              <p className="font-small text-[12px] text-[#3B1A3B]/70">Hindi · Hinglish · English — parsed into an editable draft.</p>
            </div>
          </div>
          <label className="min-h-[44px] px-md bg-white/40 border border-white/50 rounded-button font-label text-[13px] text-[#3B1A3B] inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/15 transition">
            <span className="material-symbols-outlined text-[18px] text-primary">mic</span>
            <span>Upload voice note</span>
            <span className="text-[#3B1A3B]/60 font-small text-[12px]">(hi-IN)</span>
            <input type="file" accept="audio/*" className="hidden" onChange={onVoiceUpload} />
          </label>
        </div>
        <div className="p-lg sm:p-xl flex flex-col sm:flex-row gap-sm">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">chat_bubble</span>
            <input
              value={rawMsg}
              onChange={(e) => setRawMsg(e.target.value)}
              placeholder="e.g. Station Road pe 20 blankets bhej do urgent, thand bahut hai"
              className="w-full min-h-[48px] pl-10 pr-md bg-surface border border-border rounded-button font-body text-body-md"
            />
          </div>
          <button
            type="submit"
            disabled={parsing}
            className="min-h-[48px] px-xl bg-primary text-on-primary rounded-button font-label text-label-lg shadow-glow disabled:opacity-60 hover:brightness-105 active:scale-[0.99] inline-flex items-center justify-center gap-sm transition"
          >
            {parsing ? (
              <>
                <span className="w-4 h-4 border-2 border-on-primary/40 border-t-on-primary rounded-full animate-spin" />
                Parsing...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[19px]">auto_fix_high</span>
                Parse to Draft
              </>
            )}
          </button>
        </div>
      </form>

      <PillTabs
        options={['All', 'Message', 'Voice note', 'Photo']}
        value={sourceFilter}
        onChange={setSourceFilter}
      />

      <div className="grid grid-cols-12 gap-lg lg:gap-xl items-start">
        <div className="col-span-12 lg:col-span-4 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg py-md flex items-center justify-between">
            <span className="font-section text-section-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">inbox</span>
              Pending drafts
            </span>
            <span className="px-sm py-1 rounded-full bg-primary text-on-primary font-badge text-badge-sm tabular-nums">{filteredDrafts.length}</span>
          </div>
          <div className="divide-y divide-border max-h-[560px] overflow-y-auto">
            {filteredDrafts.length === 0 ? (
              <div className="p-2xl text-center flex flex-col items-center gap-sm text-on-surface-variant">
                <span className="w-11 h-11 rounded-full bg-surface-subtle inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">inbox</span>
                </span>
                <p className="font-small text-small-sm">No pending drafts match.</p>
              </div>
            ) : filteredDrafts.map((d) => {
              const active = selectedDraft?.draftId === d.draftId;
              return (
                <button
                  key={d.draftId}
                  onClick={() => { setSelectedDraftId(d.draftId); setEditDraft({ ...(d.parsed || {}) }); }}
                  className={`w-full text-left p-lg flex flex-col gap-sm hover:bg-background transition relative ${active ? 'bg-primary-tint/45' : ''}`}
                >
                  {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />}
                  <div className="flex items-center justify-between gap-xs">
                    <span className="inline-flex items-center gap-1 font-badge text-badge-sm text-on-primary-tint uppercase tracking-wide">
                      <span className="material-symbols-outlined text-[15px] text-primary">{sourceIcon(d.source)}</span>
                      {d.parsed?.intent || 'unclear'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-subtle font-badge text-[10px] text-on-surface-variant uppercase">{d.language || 'en'}</span>
                  </div>
                  <p className="font-small text-small-sm text-on-surface line-clamp-2 leading-snug">{d.rawText}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-8 min-w-0 bg-surface border border-border rounded-card overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-[#D473D4] to-[#E9B3E9] text-[#3B1A3B] px-lg sm:px-xl py-md flex items-center justify-between gap-sm">
            <h3 className="font-section text-section-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">edit_note</span>
              Editable draft
            </h3>
            {selectedDraft && <span className="font-badge text-[11px] text-[#3B1A3B]/75 bg-white/40 px-2 py-1 rounded-full">{selectedDraft.draftId}</span>}
          </div>
          {!selectedDraft ? (
            <div className="p-2xl text-center flex flex-col items-center gap-sm text-on-surface-variant">
              <span className="w-11 h-11 rounded-full bg-surface-subtle inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">edit_note</span>
              </span>
              <p className="font-small text-small-sm">Select a draft to review and approve.</p>
            </div>
          ) : (
            <div className="p-lg sm:p-xl flex flex-col gap-lg">
              <div className="bg-background border border-border rounded-card p-md sm:p-lg">
                <span className="font-badge text-badge-sm text-on-surface-variant uppercase tracking-wide flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">format_quote</span>
                  Original message
                </span>
                <p className="font-body text-body-md text-on-surface mt-xs leading-relaxed">{selectedDraft.rawText}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <label className="flex flex-col gap-xs">
                  <span className="font-small text-small-sm font-semibold text-on-surface">Intent</span>
                  <select value={editDraft.intent || 'need'} onChange={(e) => setEditDraft({ ...editDraft, intent: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                    <option value="need">need</option>
                    <option value="stock_offer">stock_offer</option>
                    <option value="spot_report">spot_report</option>
                    <option value="pickup_update">pickup_update</option>
                  </select>
                </label>
                <label className="flex flex-col gap-xs">
                  <span className="font-small text-small-sm font-semibold text-on-surface">Site</span>
                  <select value={editDraft.siteId || ''} onChange={(e) => setEditDraft({ ...editDraft, siteId: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                    <option value="">Select site</option>
                    {sites.map((s) => <option key={s.siteId} value={s.siteId}>{s.name}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-xs">
                  <span className="font-small text-small-sm font-semibold text-on-surface">Item type</span>
                  <select value={editDraft.itemType || 'blanket'} onChange={(e) => setEditDraft({ ...editDraft, itemType: e.target.value })} className="min-h-[46px] px-md bg-surface border border-border rounded-button">
                    <option value="blanket">blanket</option>
                    <option value="jacket">jacket</option>
                    <option value="food">food</option>
                  </select>
                </label>
                <label className="flex flex-col gap-xs">
                  <span className="font-small text-small-sm font-semibold text-on-surface">Quantity</span>
                  <input type="number" min="1" value={editDraft.qty ?? 1} onChange={(e) => setEditDraft({ ...editDraft, qty: Number(e.target.value) })} className="min-h-[46px] px-md bg-surface border border-border rounded-button tabular-nums" />
                </label>
              </div>

              <div className="flex flex-wrap gap-sm justify-end pt-md border-t border-border">
                <button
                  onClick={() => onAction(`/inbox/${selectedDraft.draftId}/dismiss`, {}, 'Draft dismissed')}
                  className="min-h-[44px] px-lg bg-surface text-error border border-error/40 rounded-button font-label text-label-md hover:bg-error-tint inline-flex items-center gap-1.5 transition"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                  Dismiss
                </button>
                <button
                  onClick={() => onAction(`/inbox/${selectedDraft.draftId}/approve`, { parsed: editDraft }, 'Draft approved & replanned')}
                  className="min-h-[44px] px-xl bg-primary text-on-primary rounded-button font-label text-label-lg shadow-glow hover:brightness-105 active:scale-[0.99] inline-flex items-center gap-1.5 transition"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  Approve &amp; Replan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
