import React, { useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, connectLiveSocket } from './api/client';
import { STRINGS } from './i18n/strings';
import Sidebar from './components/Sidebar';
import HeaderBar from './components/HeaderBar';
import SignInPage from './pages/SignInPage';
import TonightPage from './pages/TonightPage';
import BoardPage from './pages/BoardPage';
import InboxPage from './pages/InboxPage';
import LivePage from './pages/LivePage';
import ReportsPage from './pages/ReportsPage';
import StockPage from './pages/StockPage';
import NeedsPage from './pages/NeedsPage';
import PlacesPage from './pages/PlacesPage';
import VisitsPage from './pages/VisitsPage';
import PeoplePage from './pages/PeoplePage';
import UpdatesPage from './pages/UpdatesPage';

export default function App() {
  const [lang, setLang] = useState('en');
  const t = STRINGS[lang];
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('br_session') || 'null');
    } catch {
      return null;
    }
  });
  const [tab, setTab] = useState('tonight');
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const toastTimer = useRef(null);

  const [loginName, setLoginName] = useState('');
  const [loginRole, setLoginRole] = useState('volunteer');
  const [loginCode, setLoginCode] = useState('');
  const [loginMode, setLoginMode] = useState('code');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const [tonight, setTonight] = useState({ planVersion: 0, summary: { available: 0, needed: 0, unmet: 0 }, pickups: [], overclaimedAlerts: [] });
  const [selectedPickupId, setSelectedPickupId] = useState(null);
  const [sites, setSites] = useState([]);
  const [stock, setStock] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [reports, setReports] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [liveTeams, setLiveTeams] = useState([]);
  const [visits, setVisits] = useState([]);
  const [people, setPeople] = useState([]);
  const [signingIn, setSigningIn] = useState(false);
  const [showWhatIf, setShowWhatIf] = useState(true);
  const [sharingPickupId, setSharingPickupId] = useState(null);
  const [etaInfo, setEtaInfo] = useState(null);
  const geoWatchRef = useRef(null);
  const lastGeoPushRef = useRef(0);

  const [selectedDraftId, setSelectedDraftId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [rawMsg, setRawMsg] = useState('');
  const [parsing, setParsing] = useState(false);

  const [stockForm, setStockForm] = useState({ siteId: 'site_nit_main_gate', itemType: 'blanket', delta: 5, expiresInHours: 6 });
  const [needForm, setNeedForm] = useState({ siteId: 'site_raipur_jn', itemType: 'blanket', targetGroup: 'people', qty: 5, urgency: 2, change: 'add' });
  const [reportForm, setReportForm] = useState({ siteName: '', landmark: '', itemType: 'blanket', targetGroup: 'people', qty: 5, urgency: 2 });

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };

  const siteMap = useMemo(() => Object.fromEntries(sites.map((s) => [s.siteId, s])), [sites]);

  const refreshAll = async () => {
    if (!session) return;
    setRefreshing(true);
    try {
      const [tn, st, sk, nd, rp, up, vs, pp] = await Promise.all([
        apiFetch('/tonight', {}, session),
        apiFetch('/sites', {}, session),
        apiFetch('/stock', {}, session),
        apiFetch('/needs', {}, session),
        apiFetch('/reports', {}, session),
        apiFetch('/updates?limit=40', {}, session),
        apiFetch('/visits', {}, session).catch(() => ({ visits: [] })),
        apiFetch('/people', {}, session).catch(() => ({ people: [] })),
      ]);
      setTonight(tn);
      setSites(st.sites || []);
      setStock(sk.stock || []);
      setNeeds(nd.needs || []);
      setReports(rp.reports || []);
      setUpdates(up.updates || []);
      setVisits(vs.visits || []);
      setPeople(pp.people || []);
      if (session.role === 'coordinator') {
        const ib = await apiFetch('/inbox', {}, session);
        const list = ib.drafts || [];
        setDrafts(list);
        if (list.length && !selectedDraftId) {
          setSelectedDraftId(list[0].draftId);
          setEditDraft({ ...(list[0].parsed || {}) });
        }
        const lv = await apiFetch('/live', {}, session).catch(() => ({ teams: [] }));
        setLiveTeams(lv.teams || []);
      }
    } catch (e) {
      showToast(e.message, true);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!session) return;
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    refreshAll();
    const ws = connectLiveSocket(session, (ev) => {
      if (ev.type === 'PICKUP_REMINDER' || ev.type === 'PICKUP_ESCALATED') {
        const msg = ev.data?.message || `Live: ${ev.type}`;
        showToast(msg, ev.type === 'PICKUP_ESCALATED');
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(ev.type === 'PICKUP_ESCALATED' ? 'Blanket Run Escalation' : 'Blanket Run Reminder', { body: msg });
        }
        refreshAll();
      } else if (ev.type) {
        showToast(`Live: ${ev.type} (v${ev.planVersion ?? '-'})`);
        refreshAll();
      }
    });
    return () => ws?.close();
  }, [session]);

  const selectedPickup = useMemo(
    () => (tonight.pickups || []).find((p) => p.pickupId === selectedPickupId) || (tonight.pickups || [])[0] || null,
    [tonight.pickups, selectedPickupId]
  );

  const selectedDraft = useMemo(
    () => drafts.find((d) => d.draftId === selectedDraftId) || drafts[0] || null,
    [drafts, selectedDraftId]
  );

  useEffect(() => {
    if (selectedDraft) setEditDraft({ ...(selectedDraft.parsed || {}) });
  }, [selectedDraft?.draftId]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (signingIn) return;
    setSigningIn(true);
    try {
      if (loginMode === 'cognito' && isRegistering) {
        await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: loginName || 'Volunteer',
            email: loginEmail,
            password: loginPassword,
            role: loginRole,
            accessCode: loginRole === 'coordinator' ? loginCode : '',
          }),
        });
        showToast('Account created. Signing in...');
      }
      const payload = loginMode === 'cognito'
        ? { email: loginEmail, password: loginPassword, name: loginName || 'Volunteer' }
        : { name: loginName || 'Volunteer', role: loginRole, accessCode: loginCode };
      const res = await apiFetch('/auth/verify', { method: 'POST', body: JSON.stringify(payload) });
      const sess = {
        name: res.name,
        role: res.role,
        token: res.token || '',
        accessCode: res.role === 'coordinator' && !res.token ? loginCode : '',
      };
      localStorage.setItem('br_session', JSON.stringify(sess));
      setSession(sess);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSigningIn(false);
    }
  };

  const handleClaim = async (p) => {
    try {
      await apiFetch(`/pickups/${p.pickupId}/claim`, {
        method: 'POST',
        body: JSON.stringify({ volunteer: session.name, planVersion: p.planVersion, clientRequestToken: crypto.randomUUID() }),
      }, session);
      showToast('Pickup claimed!');
      refreshAll();
    } catch (err) {
      showToast(err.message, true);
      refreshAll();
    }
  };

  const handlePlayAudio = async (pickupId) => {
    try {
      const res = await apiFetch(`/pickups/${pickupId}/confirmation-audio`, {}, session);
      if (res.audioBase64) {
        const audio = new Audio(`data:${res.contentType || 'audio/mpeg'};base64,${res.audioBase64}`);
        await audio.play();
        showToast(res.textHi || 'Playing Hindi confirmation');
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleShareLocation = async (pickupId) => {
    try {
      if (sharingPickupId === pickupId) {
        if (geoWatchRef.current !== null && navigator.geolocation) {
          navigator.geolocation.clearWatch(geoWatchRef.current);
          geoWatchRef.current = null;
        }
        await apiFetch(`/pickups/${pickupId}/sharing`, { method: 'POST', body: JSON.stringify({ active: false }) }, session);
        setSharingPickupId(null);
        showToast('Stopped sharing GPS');
        return;
      }
      await apiFetch(`/pickups/${pickupId}/sharing`, { method: 'POST', body: JSON.stringify({ active: true }) }, session);
      setSharingPickupId(pickupId);
      if (navigator.geolocation) {
        if (geoWatchRef.current !== null) navigator.geolocation.clearWatch(geoWatchRef.current);
        geoWatchRef.current = navigator.geolocation.watchPosition(async (pos) => {
          const nowMs = Date.now();
          if (nowMs - lastGeoPushRef.current < 5000) return;
          lastGeoPushRef.current = nowMs;
          try {
            const res = await apiFetch(`/pickups/${pickupId}/location`, {
              method: 'POST',
              body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            }, session);
            showToast(`GPS live · ETA ~${res.etaMinutes} min`);
          } catch {
            // ignore transient rate-limit
          }
        }, () => showToast('Location sharing enabled'));
      } else {
        showToast('Location sharing enabled');
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleCheckEta = async (pickupId) => {
    try {
      const res = await apiFetch(`/pickups/${pickupId}/location`, {}, session);
      setEtaInfo(res);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handlePhotoUpload = async (file, siteId) => {
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const { uploadUrl, s3Key, contentType } = await apiFetch('/stock/photo-upload-url', {
        method: 'POST',
        body: JSON.stringify({ ext }),
      }, session);
      await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': contentType || 'image/jpeg' }, body: file });
      const res = await apiFetch('/stock/photo-count', { method: 'POST', body: JSON.stringify({ s3Key, siteId }) }, session);
      showToast(`Draft created: ${res.draft?.parsed?.qty || '?'} ${res.draft?.parsed?.itemType || 'items'}`);
      await refreshAll();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleAction = async (path, body = {}, msg = 'Updated') => {
    try {
      await apiFetch(path, { method: 'POST', body: JSON.stringify(body) }, session);
      showToast(msg);
      refreshAll();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleParseText = async (e) => {
    e.preventDefault();
    if (!rawMsg.trim()) return;
    setParsing(true);
    try {
      const res = await apiFetch('/inbox/intake', { method: 'POST', body: JSON.stringify({ rawText: rawMsg }) }, session);
      setRawMsg('');
      showToast('Parsed into pending draft');
      await refreshAll();
      if (res.draft?.draftId) setSelectedDraftId(res.draft.draftId);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setParsing(false);
    }
  };

  const handleVoiceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    try {
      const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
      const { uploadUrl, s3Key } = await apiFetch('/inbox/voice-upload-url', { method: 'POST', body: JSON.stringify({ ext }) }, session);
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'audio/mpeg' } });
      const res = await apiFetch('/inbox/voice', { method: 'POST', body: JSON.stringify({ s3Key }) }, session);
      showToast(`Transcribed (${res.transcript || 'hi-IN'}) into draft`);
      await refreshAll();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setParsing(false);
    }
  };

  if (!session) {
    return (
      <SignInPage
        lang={lang} setLang={setLang} t={t}
        loginName={loginName} setLoginName={setLoginName}
        loginMode={loginMode} setLoginMode={setLoginMode}
        loginEmail={loginEmail} setLoginEmail={setLoginEmail}
        loginPassword={loginPassword} setLoginPassword={setLoginPassword}
        loginRole={loginRole} setLoginRole={setLoginRole}
        loginCode={loginCode} setLoginCode={setLoginCode}
        isRegistering={isRegistering} setIsRegistering={setIsRegistering}
        signingIn={signingIn} onSubmit={handleLogin}
      />
    );
  }

  const navItems = [
    ['tonight', t.tonight, 'nights_stay'],
    ['board', t.board, 'dashboard'],
    ...(session.role === 'coordinator' ? [['inbox', t.inbox, 'inbox'], ['live', 'Live', 'my_location']] : []),
    ['reports', t.reports, 'add_location_alt'],
    ['stock', t.stock, 'inventory_2'],
    ['needs', t.needs, 'assignment_late'],
    ['places', t.places, 'place'],
    ['visits', 'Visits', 'event'],
    ['people', 'People', 'group'],
    ['updates', t.updates, 'notifications'],
  ];

  const activeTitle = navItems.find(([id]) => id === tab)?.[1] || t.tonight;
  const primaryMobile = navItems.slice(0, 4);
  const moreMobile = navItems.slice(4);
  const moreActive = moreMobile.some(([id]) => id === tab);

  return (
    <div className="min-h-screen w-full flex bg-transparent text-on-background pb-24 md:pb-0">
      <Sidebar navItems={navItems} tab={tab} setTab={(id) => { setTab(id); setMoreOpen(false); }} session={session} />

      <div className="flex-1 min-w-0 flex flex-col">
        <HeaderBar
          activeTitle={activeTitle}
          searchQ={searchQ}
          setSearchQ={setSearchQ}
          lang={lang}
          setLang={setLang}
          session={session}
          onRefresh={refreshAll}
          refreshing={refreshing}
          onSignOut={() => { localStorage.removeItem('br_session'); setSession(null); }}
        />

        <div className="relative h-0.5 w-full overflow-hidden shrink-0">
          {refreshing && <div className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-primary animate-loading-bar" />}
        </div>

        <main className="w-full max-w-[1480px] mx-auto p-lg sm:p-xl flex flex-col gap-lg sm:gap-xl">
          {tab === 'tonight' && (
            <TonightPage
              tonight={tonight} stock={stock} needs={needs} sites={sites} session={session} t={t}
              selectedPickup={selectedPickup} setSelectedPickupId={setSelectedPickupId}
              showWhatIf={showWhatIf} setShowWhatIf={setShowWhatIf}
              onClaim={handleClaim} onAction={handleAction} onOpenBoard={() => setTab('board')}
            />
          )}
          {tab === 'board' && (
            <BoardPage
              tonight={tonight} session={session} searchQ={searchQ} onClaim={handleClaim} onAction={handleAction}
              onPlayAudio={handlePlayAudio} onShareLocation={handleShareLocation}
              sharingPickupId={sharingPickupId} onCheckEta={handleCheckEta} etaInfo={etaInfo} lang={lang}
            />
          )}
          {tab === 'inbox' && session.role === 'coordinator' && (
            <InboxPage
              drafts={drafts} selectedDraft={selectedDraft} editDraft={editDraft} setEditDraft={setEditDraft}
              setSelectedDraftId={setSelectedDraftId} rawMsg={rawMsg} setRawMsg={setRawMsg}
              parsing={parsing} onParseText={handleParseText} onVoiceUpload={handleVoiceUpload}
              onAction={handleAction} sites={sites} searchQ={searchQ}
            />
          )}
          {tab === 'live' && session.role === 'coordinator' && <LivePage teams={liveTeams} onRefresh={refreshAll} searchQ={searchQ} />}
          {tab === 'reports' && <ReportsPage reports={reports} session={session} reportForm={reportForm} setReportForm={setReportForm} onAction={handleAction} searchQ={searchQ} />}
          {tab === 'stock' && <StockPage stock={stock} sites={sites} siteMap={siteMap} session={session} stockForm={stockForm} setStockForm={setStockForm} onAction={handleAction} onPhotoUpload={handlePhotoUpload} searchQ={searchQ} />}
          {tab === 'needs' && <NeedsPage needs={needs} sites={sites} siteMap={siteMap} session={session} needForm={needForm} setNeedForm={setNeedForm} onAction={handleAction} searchQ={searchQ} />}
          {tab === 'places' && <PlacesPage sites={sites} stock={stock} needs={needs} session={session} onAction={handleAction} searchQ={searchQ} />}
          {tab === 'visits' && <VisitsPage visits={visits} sites={sites} onRefresh={refreshAll} searchQ={searchQ} />}
          {tab === 'people' && <PeoplePage people={people} onRefresh={refreshAll} searchQ={searchQ} />}
          {tab === 'updates' && <UpdatesPage updates={updates} onViewBoard={() => setTab('board')} searchQ={searchQ} />}
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border shadow-[0_-4px_18px_rgba(42,18,69,0.10)] safe-bottom">
        <div className="grid grid-cols-5 h-16">
          {primaryMobile.map(([id, label, icon]) => {
            const active = tab === id && !moreOpen;
            return (
              <button
                key={id}
                onClick={() => { setTab(id); setMoreOpen(false); }}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition ${active ? 'text-primary' : 'text-on-surface-variant'}`}
              >
                {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-primary" />}
                <span className="material-symbols-outlined text-[22px]">{icon}</span>
                <span className={`font-badge text-[10px] leading-none truncate max-w-full ${active ? 'font-bold' : ''}`}>{label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition ${moreActive || moreOpen ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            {(moreActive || moreOpen) && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-primary" />}
            <span className="material-symbols-outlined text-[22px]">{moreOpen ? 'close' : 'apps'}</span>
            <span className={`font-badge text-[10px] leading-none ${moreActive || moreOpen ? 'font-bold' : ''}`}>More</span>
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-on-background/50 animate-fade"
          />
          <div className="relative bg-surface rounded-t-[20px] border-t border-border shadow-card-hover p-lg pb-24 animate-sheet">
            <div className="flex items-center justify-between mb-md">
              <div className="flex flex-col">
                <span className="font-badge text-badge-sm uppercase text-on-surface-variant">All pages</span>
                <h3 className="font-section text-section-md">Go to</h3>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="w-10 h-10 rounded-full bg-surface-subtle inline-flex items-center justify-center text-on-surface-variant"
                aria-label="Close menu"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-sm max-h-[55vh] overflow-y-auto">
              {moreMobile.map(([id, label, icon]) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    onClick={() => { setTab(id); setMoreOpen(false); }}
                    className={`min-h-[88px] rounded-card border p-md flex flex-col items-center justify-center gap-1.5 transition ${
                      active
                        ? 'bg-primary-tint border-primary text-on-primary-tint'
                        : 'bg-background border-border text-on-surface hover:border-primary/40'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[22px] ${active ? 'text-primary' : 'text-on-surface-variant'}`}>{icon}</span>
                    <span className="font-label text-[13px] leading-tight text-center">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed z-50 left-4 right-4 sm:left-auto sm:right-6 bottom-[88px] md:bottom-6 sm:max-w-sm animate-toast"
        >
          <div
            className={`flex items-start gap-sm rounded-card border px-lg py-md shadow-card-hover ${
              toast.isError
                ? 'bg-error-tint border-error/30 text-error'
                : 'bg-surface border-success/30 text-on-surface'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${
                toast.isError ? 'bg-error text-on-error' : 'bg-success text-on-success'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{toast.isError ? 'error' : 'check'}</span>
            </span>
            <span className="font-small text-small-sm font-semibold flex-1 pt-1 break-words">{toast.msg}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="p-1 -mr-1 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
