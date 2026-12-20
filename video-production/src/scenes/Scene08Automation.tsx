import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { BrowserFrame } from '../components/BrowserFrame';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 22,
  boxShadow: '0 20px 55px rgba(0,0,0,0.24)',
};

const TileHead: React.FC<{ title: string; chip?: string; chipColor?: string }> = ({ title, chip, chipColor = C.pinkLight }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
    <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 780, color: C.white, letterSpacing: '-0.3px', lineHeight: 1.15 }}>{title}</span>
    {chip && (
      <span
        style={{
          fontFamily: FONT,
          fontSize: 12.5,
          fontWeight: 750,
          color: chipColor,
          border: `1px solid ${chipColor}55`,
          background: `${chipColor}16`,
          padding: '4px 9px',
          borderRadius: 99,
          whiteSpace: 'nowrap',
        }}
      >
        {chip}
      </span>
    )}
  </div>
);

const RBAC_JSON = `{"error": "FORBIDDEN", "message": "Role 'volunteer' is not permitted to perform replan"}`;

export const Scene08Automation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // tile 1 stale claim timer: counts down then releases (configured timeout, illustrative countdown)
  const timerP = clampInterp(frame, [30, 108], [0, 1]);
  const released = frame > 108;
  // tile 2 waiting bonus
  const bonus1 = clampInterp(frame, [45, 80], [0, 1]);
  const bonus2 = clampInterp(frame, [95, 130], [0, 1]);
  // tile 5 waveform
  const bars = Array.from({ length: 34 }).map((_, i) => 12 + Math.abs(Math.sin(frame / 8 + i * 0.7)) * 34);

  // highlight windows aligned to narration
  const rbacActive = frame >= 348 && frame <= 468;
  const escalationActive = frame >= 462 && frame <= 536;
  const pollyActive = frame >= 546;

  // right browser cycle
  const peopleOp = interpolate(t, [0, 0.5, 8.5, 9.0], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const updatesOp = interpolate(t, [8.6, 9.1, 25.31], [0, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const updatesZoom = interpolate(frame, [420, 560], [1.16, 1.26], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.18)" tintB="rgba(219,39,119,0.14)" />
      <TopBar />
      <SceneTitle kicker="Automation & security" title="Operational reliability, built in." compact />

      {/* Tile 1: Auto-release */}
      <Reveal delay={8} x={-20} y={0} style={{ position: 'absolute', left: 80, top: 245, width: 564 }}>
        <div style={{ ...TILE, padding: '20px 24px', height: 218, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <TileHead title="Stale claim auto-release" chip={released ? 'Released' : timerP > 0.6 ? 'Expiring' : 'Watching'} chipColor={released ? C.green : C.amber} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontFamily: FONT, fontSize: 14, fontWeight: 650, color: 'rgba(255,255,255,0.85)' }}>
            <span style={{ padding: '6px 9px', borderRadius: 9, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.11)' }}>Uncollected claim</span>
            <span style={{ color: C.pinkLight }}>→</span>
            <span style={{ padding: '6px 9px', borderRadius: 9, background: released ? 'rgba(74,222,128,0.16)' : 'rgba(251,191,36,0.14)', border: `1px solid ${released ? 'rgba(74,222,128,0.35)' : 'rgba(251,191,36,0.32)'}`, color: released ? C.green : C.amber }}>
              {released ? 'Stock released' : 'Timer running'}
            </span>
            <span style={{ color: C.pinkLight }}>→</span>
            <span style={{ color: C.white }}>Replan</span>
          </div>
          <div>
            <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${(1 - timerP) * 100}%`,
                  borderRadius: 99,
                  background: released ? C.green : 'linear-gradient(90deg, #FBBF24, #DB2777)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 12.5, color: C.textFaint, marginTop: 7 }}>
              <span>Configured claim timeout · countdown illustrative</span>
              <span>EventBridge 1-min · AutoReleaseFunction</span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Tile 2: Waiting priority */}
      <Reveal delay={16} x={20} y={0} style={{ position: 'absolute', left: 666, top: 245, width: 564 }}>
        <div style={{ ...TILE, padding: '20px 24px', height: 218, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <TileHead title="Waiting-time priority" chip="Up to +2" chipColor={C.mauveLight} />
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { label: '+1', sub: 'first unmet day', p: bonus1 },
              { label: '+2', sub: 'cap reached', p: bonus2 },
            ].map((b) => (
              <div
                key={b.label}
                style={{
                  flex: 1,
                  borderRadius: 14,
                  padding: '10px 13px',
                  background: b.p > 0.5 ? 'rgba(212,115,212,0.16)' : 'rgba(255,255,255,0.045)',
                  border: `1px solid ${b.p > 0.5 ? 'rgba(233,179,233,0.42)' : 'rgba(255,255,255,0.1)'}`,
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: b.p > 0.5 ? C.mauveLight : 'rgba(255,255,255,0.35)', lineHeight: 1 }}>{b.label}</div>
                <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, marginTop: 4 }}>{b.sub}</div>
              </div>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 13, color: C.textFaint, lineHeight: 1.3 }}>
            <span style={{ fontFamily: MONO, color: C.textDim }}>priority = urgency + min(2, waiting_days)</span>
            <br />Older unmet needs gain weight in the unmet penalty.
          </div>
        </div>
      </Reveal>

      {/* Tile 3: RBAC with real captured 403 */}
      <Reveal delay={24} x={-20} y={0} style={{ position: 'absolute', left: 80, top: 480, width: 564 }}>
        <div
          style={{
            ...TILE,
            padding: '18px 22px',
            height: 218,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: rbacActive ? '1px solid rgba(248,113,113,0.7)' : '1px solid rgba(255,255,255,0.12)',
            boxShadow: rbacActive ? '0 0 0 3px rgba(248,113,113,0.14), 0 20px 55px rgba(0,0,0,0.24)' : TILE.boxShadow,
          }}
        >
          <TileHead title="Role-based access" chip="Recorded 403" chipColor={C.red} />
          <div style={{ padding: '8px 11px', borderRadius: 12, background: 'rgba(24,13,28,0.62)', border: '1px solid rgba(248,113,113,0.28)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 13.5, fontWeight: 800, color: C.red }}>HTTP 403 Forbidden</span>
              <span style={{ fontFamily: FONT, fontSize: 11.5, color: C.textFaint }}>quick-access role</span>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 12, lineHeight: 1.4, color: '#FECACA', marginTop: 4, whiteSpace: 'pre-wrap' }}>{RBAC_JSON}</div>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 12.5, color: C.textDim, lineHeight: 1.3 }}>
            POST /pickups/pk_5966bffab1/assign as volunteer · captured from the live API. Quick-access role fallback; Cognito tokens are checked with Cedar policies.
          </div>
        </div>
      </Reveal>

      {/* Tile 4: Escalation with actual Updates rows */}
      <Reveal delay={32} x={20} y={0} style={{ position: 'absolute', left: 666, top: 480, width: 564 }}>
        <div
          style={{
            ...TILE,
            padding: '18px 22px',
            height: 218,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: escalationActive ? '1px solid rgba(251,191,36,0.7)' : '1px solid rgba(255,255,255,0.12)',
            boxShadow: escalationActive ? '0 0 0 3px rgba(251,191,36,0.12), 0 20px 55px rgba(0,0,0,0.24)' : TILE.boxShadow,
          }}
        >
          <TileHead title="Unclaimed pickup escalation" chip="Step Functions" chipColor={C.amber} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { tag: 'ESCALATION_REMIND', txt: 'Reminder sent for unclaimed urgent pickup 8 jacket -> AIIMS Raipur Night Shelter', active: frame > 40 },
              { tag: 'ESCALATION_ALERT', txt: 'Escalated unclaimed urgent pickup 10 blanket -> Raipur Junction Rain Basera to coordinator', active: frame > 95 },
            ].map((e) => (
              <div
                key={e.tag}
                style={{
                  padding: '6px 9px',
                  borderRadius: 10,
                  background: e.active ? 'rgba(251,191,36,0.11)' : 'rgba(255,255,255,0.035)',
                  border: `1px solid ${e.active ? 'rgba(251,191,36,0.32)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 700, color: e.active ? C.amber : C.textFaint }}>{e.tag}</div>
                <div style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 600, color: e.active ? C.white : C.textFaint, lineHeight: 1.25 }}>{e.txt}</div>
              </div>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 12.5, color: C.textDim, lineHeight: 1.3 }}>
            Actual Updates rows · EscalationStateMachine → WebSocket events + browser Web Push.
          </div>
        </div>
      </Reveal>

      {/* Tile 5: Polly with real recorded clip */}
      <Reveal delay={40} x={0} y={18} style={{ position: 'absolute', left: 80, top: 715, width: 1150 }}>
        <div
          style={{
            ...TILE,
            padding: '18px 24px',
            height: 224,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            border: pollyActive ? '1px solid rgba(244,114,182,0.65)' : '1px solid rgba(255,255,255,0.12)',
            boxShadow: pollyActive ? '0 0 0 3px rgba(219,39,119,0.14), 0 20px 55px rgba(0,0,0,0.24)' : TILE.boxShadow,
          }}
        >
          <div style={{ width: 236, flexShrink: 0 }}>
            <div style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', color: C.mauveLight }}>
              Spoken Hindi confirmation
            </div>
            <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 780, color: C.white, marginTop: 6, lineHeight: 1.15 }}>
              Amazon Polly · hi-IN
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, marginTop: 5 }}>
              Recorded output · pk_live_1 · 6.5s
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
                padding: '5px 10px',
                borderRadius: 99,
                background: pollyActive ? 'rgba(74,222,128,0.14)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${pollyActive ? 'rgba(74,222,128,0.35)' : 'rgba(255,255,255,0.12)'}`,
                fontFamily: FONT,
                fontSize: 12.5,
                fontWeight: 700,
                color: pollyActive ? C.green : C.textDim,
              }}
            >
              {pollyActive ? '▶ Playing real clip' : 'Clip starts at 18.2s'}
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4, height: 96 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h * (pollyActive ? 1.7 : 1.2),
                  borderRadius: 99,
                  background: i < 18 ? 'linear-gradient(180deg, #F472B6, #DB2777)' : 'rgba(233,179,233,0.35)',
                  opacity: 0.65 + 0.35 * Math.sin(frame / 9 + i),
                }}
              />
            ))}
          </div>
          <div style={{ width: 344, flexShrink: 0 }}>
            <div style={{ fontFamily: FONT, fontSize: 17.5, fontWeight: 650, color: C.white, lineHeight: 1.45 }}>
              नमस्ते। Raipur Junction Rain Basera के लिए 10 कंबल आ रहे हैं। Asha रास्ते में हैं।
            </div>
            <div style={{ fontFamily: FONT, fontSize: 12.5, color: C.textFaint, marginTop: 6 }}>
              textHi recorded with the real audio · GET /pickups/pk_live_1/confirmation-audio
            </div>
          </div>
        </div>
      </Reveal>

      {/* Right: real app screens cycling */}
      <div style={{ position: 'absolute', left: 1260, top: 245, width: 580 }}>
        <div style={{ position: 'relative', height: 409 }}>
          {peopleOp > 0 && (
            <div style={{ position: 'absolute', inset: 0, opacity: peopleOp }}>
              <BrowserFrame file="recordings/11_people_top.png" width={580} srcWidth={1440} srcHeight={900} zoom={1.14} focusX={0.45} focusY={0.42} />
            </div>
          )}
          {updatesOp > 0 && (
            <div style={{ position: 'absolute', inset: 0, opacity: updatesOp }}>
              <BrowserFrame
                file="recordings/12_updates_top.png"
                width={580}
                srcWidth={1440}
                srcHeight={900}
                zoom={updatesZoom}
                focusX={0.45}
                focusY={0.42}
              />
            </div>
          )}
        </div>
        <div style={{ ...TILE, marginTop: 18, padding: '16px 20px' }}>
          <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', color: C.pinkLight }}>
            Real app screens &amp; captures
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 10 }}>
            {[
              ['People', 'roles, roster and delivery history'],
              ['Updates', 'actual reminder + escalation rows'],
              ['API capture', '403 FORBIDDEN on volunteer assign'],
              ['Polly clip', 'recorded hi-IN audio for pk_live_1'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                <span style={{ fontFamily: FONT, fontSize: 15, fontWeight: 750, color: C.white, width: 100, flexShrink: 0 }}>{k}</span>
                <span style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, lineHeight: 1.3 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
