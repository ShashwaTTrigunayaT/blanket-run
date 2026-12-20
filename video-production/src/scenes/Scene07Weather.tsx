import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 24,
  boxShadow: '0 24px 70px rgba(0,0,0,0.28)',
};

const RESP_403 = `{
  "error": "SHARING_OFF",
  "message": "Location sharing is not active for this pickup"
}`;
const RESP_200 = `{
  "ok": true,
  "distanceToShelterM": 2695,
  "nearArrival": false,
  "etaMinutes": 8
}`;

export const Scene07Weather: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // weather chart
  const tempP = clampInterp(frame, [16, 146], [0, 1]);
  const temp = 14.6 - tempP * 5.4;
  const coldP = clampInterp(frame, [116, 152], [0, 1]);
  const boostP = clampInterp(frame, [130, 190], [0, 1]);

  // route
  const routeP = clampInterp(frame, [200, 420], [0, 1]);
  const P0: [number, number] = [140, 330];
  const P1: [number, number] = [380, 388];
  const P2: [number, number] = [820, 140];
  const routeD = `M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
  const routeLen = 760;

  const panelP = clampInterp(frame, [440, 458], [0, 1]);
  const consentOn = frame > 530;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.18)" tintB="rgba(219,39,119,0.14)" />
      <TopBar />
      <SceneTitle kicker="Weather intelligence & live coordination" title="Responds when conditions change." compact />

      {/* Weather card */}
      <Reveal delay={6} x={-24} y={0} style={{ position: 'absolute', left: 80, top: 238, width: 690 }}>
        <div style={{ ...TILE, padding: '22px 26px', height: 274, display: 'flex', gap: 22 }}>
          <div style={{ width: 208, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.4px', textTransform: 'uppercase', color: C.pinkLight }}>
                Cold night · Raipur
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 10 }}>
                <span style={{ fontFamily: MONO, fontSize: 76, fontWeight: 800, color: C.white, letterSpacing: '-4px', lineHeight: 1 }}>
                  {temp.toFixed(1)}
                </span>
                <span style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.mauveLight }}>°C</span>
              </div>
            </div>
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 12px',
                  borderRadius: 99,
                  background: coldP > 0.5 ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${coldP > 0.5 ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.12)'}`,
                  fontFamily: FONT,
                  fontSize: 14.5,
                  fontWeight: 700,
                  color: coldP > 0.5 ? C.green : C.textDim,
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: 99, background: coldP > 0.5 ? C.green : C.textFaint }} />
                ≤ 10.0°C · cold night
              </span>
              <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textFaint, marginTop: 7 }}>
                Open-Meteo · 6-hr EventBridge check
              </div>
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <svg width={400} height={178} viewBox="0 0 400 178">
              <line x1={0} y1={28} x2={400} y2={28} stroke="rgba(74,222,128,0.45)" strokeDasharray="5 7" strokeWidth={1.6} />
              <text x={6} y={20} fill="rgba(74,222,128,0.85)" fontFamily={FONT} fontSize={13} fontWeight={700}>
                10°C threshold
              </text>
              <path d="M 20 58 C 110 68, 170 92, 230 114 C 290 136, 330 142, 380 150" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={14} strokeLinecap="round" />
              <path
                d="M 20 58 C 110 68, 170 92, 230 114 C 290 136, 330 142, 380 150"
                fill="none"
                stroke="url(#tempGrad)"
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={420}
                strokeDashoffset={420 * (1 - tempP)}
              />
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#E9B3E9" />
                  <stop offset="100%" stopColor="#DB2777" />
                </linearGradient>
              </defs>
              <line x1={0} y1={150} x2={400} y2={150} stroke="rgba(255,255,255,0.12)" strokeWidth={1.2} />
              {['6 PM', '9 PM', '12 AM', '3 AM', '6 AM'].map((lbl, i) => (
                <text key={lbl} x={i === 4 ? 392 : 24 + i * 92} y={172} textAnchor={i === 4 ? 'end' : 'start'} fill="rgba(255,255,255,0.45)" fontFamily={FONT} fontSize={13}>
                  {lbl}
                </text>
              ))}
            </svg>
            <div style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, marginTop: 2, lineHeight: 1.3 }}>
              Below 10.0°C → weatherBoost = 1 on active needs → replan.
            </div>
          </div>
        </div>
      </Reveal>

      {/* Priority boost card (illustrative of code behaviour, not a live boost) */}
      <Reveal delay={92} x={-24} y={0} style={{ position: 'absolute', left: 80, top: 528, width: 690 }}>
        <div style={{ ...TILE, padding: '20px 26px', height: 334, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', color: C.mauveLight }}>
              Active need · priority boost
            </span>
            <span
              style={{
                opacity: boostP,
                transform: `translateY(${(1 - boostP) * 8}px)`,
                padding: '5px 11px',
                borderRadius: 99,
                background: 'rgba(251,191,36,0.16)',
                border: '1px solid rgba(251,191,36,0.4)',
                fontFamily: MONO,
                fontSize: 13,
                fontWeight: 700,
                color: C.amber,
              }}
            >
              weatherBoost = 1
            </span>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 750, color: C.white, marginTop: 8 }}>
            Raipur Junction Rain Basera
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 9 }}>
            <span style={{ padding: '4px 10px', borderRadius: 99, background: 'rgba(251,191,36,0.14)', color: C.amber, fontFamily: FONT, fontSize: 14, fontWeight: 700 }}>
              20 blanket · people
            </span>
            <span style={{ fontFamily: FONT, fontSize: 15.5, color: 'rgba(255,255,255,0.85)' }}>
              shown priorityScore 4 → 5
            </span>
          </div>
          <div style={{ fontFamily: FONT, fontSize: 14.5, color: C.textDim, marginTop: 11, lineHeight: 1.4 }}>
            On a cold night, WeatherForecastFunction sets{' '}
            <span style={{ fontFamily: MONO, fontSize: 13.5, color: C.pinkSoft }}>weatherBoost = 1</span> on active needs, then triggers a replan. It adds to the shown priorityScore and escalation urgency; the unmet weight inside min-cost flow stays unchanged.
          </div>
          <div style={{ marginTop: 'auto', fontFamily: FONT, fontSize: 13, color: C.textFaint, lineHeight: 1.3 }}>
            Illustrative using the current plan's scores · no live boost recorded in today's snapshot (weatherBoost = 0).
          </div>
        </div>
      </Reveal>

      {/* Map / ETA card with recorded consent-gated responses */}
      <Reveal delay={14} x={24} y={0} style={{ position: 'absolute', left: 820, top: 238, width: 1020 }}>
        <div
          style={{
            background: '#FDF7FB',
            borderRadius: 28,
            border: '1px solid rgba(255,255,255,0.35)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* header */}
          <div style={{ padding: '18px 26px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase', color: '#DB2777' }}>
                Live coordination · consent-based tracking
              </div>
              <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 800, color: '#3B1A3B', marginTop: 4, letterSpacing: '-0.6px' }}>
                Asha is on the way · Raipur Junction Rain Basera
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '9px 14px',
                borderRadius: 16,
                background: consentOn ? 'rgba(22,163,74,0.10)' : 'rgba(59,26,59,0.06)',
                border: `1px solid ${consentOn ? 'rgba(22,163,74,0.35)' : 'rgba(59,26,59,0.15)'}`,
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: '#7A4B7A' }}>Location sharing</span>
                <span style={{ fontFamily: FONT, fontSize: 15.5, fontWeight: 800, color: consentOn ? '#15803D' : '#7A4B7A' }}>
                  {consentOn ? 'ON · consent granted' : 'OFF · consent required'}
                </span>
              </div>
              <div style={{ width: 50, height: 27, borderRadius: 99, background: consentOn ? '#16A34A' : '#C4A8C4', position: 'relative' }}>
                <span style={{ position: 'absolute', top: 3, left: consentOn ? 26 : 3, width: 21, height: 21, borderRadius: 99, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
              </div>
            </div>
          </div>

          {/* map */}
          <div style={{ position: 'relative', margin: '2px 24px 0', borderRadius: 20, overflow: 'hidden', background: '#F3E1F3', height: 420 }}>
            <svg width={972} height={420} viewBox="0 0 972 420" style={{ position: 'absolute', inset: 0 }}>
              {Array.from({ length: 7 }).map((_, r) =>
                Array.from({ length: 14 }).map((__, c) => {
                  const x = 14 + c * 72 + (r % 2) * 10;
                  const y = 10 + r * 58 + (c % 3) * 4;
                  const seed = (r * 13 + c * 7) % 5;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={x}
                      y={y}
                      width={56 - seed * 3}
                      height={40 - (seed % 3) * 4}
                      rx={8}
                      fill={seed === 0 ? 'rgba(212,115,212,0.16)' : 'rgba(255,255,255,0.72)'}
                      stroke="rgba(180,120,180,0.14)"
                    />
                  );
                })
              )}
              <path d="M 0 110 L 972 110" stroke="#FFFFFF" strokeWidth={16} opacity={0.9} />
              <path d="M 0 270 L 972 270" stroke="#FFFFFF" strokeWidth={20} opacity={0.9} />
              <path d="M 250 0 L 250 420" stroke="#FFFFFF" strokeWidth={16} opacity={0.9} />
              <path d="M 580 0 L 580 420" stroke="#FFFFFF" strokeWidth={16} opacity={0.9} />
              <path d="M 820 0 L 820 420" stroke="#FFFFFF" strokeWidth={16} opacity={0.9} />
              <path d="M 0 110 L 972 110" stroke="rgba(180,120,180,0.22)" strokeWidth={1.5} strokeDasharray="8 10" />
              <path d="M 0 270 L 972 270" stroke="rgba(180,120,180,0.22)" strokeWidth={1.5} strokeDasharray="8 10" />

              {/* route: planned geometry from the app's Leaflet + OSRM view */}
              <path d={routeD} fill="none" stroke="rgba(219,39,119,0.18)" strokeWidth={16} strokeLinecap="round" />
              <path
                d={routeD}
                fill="none"
                stroke="#DB2777"
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray={routeLen}
                strokeDashoffset={routeLen * (1 - routeP)}
              />
              <path
                d={routeD}
                fill="none"
                stroke="#F9A8D4"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray="2 14"
                strokeDashoffset={-frame * 1.4}
                opacity={routeP}
              />

              {/* pickup pin: recorded ping location is at these coordinates */}
              <g>
                <circle cx={P0[0]} cy={P0[1]} r={consentOn ? 22 + (Math.sin(frame / 7) + 1) * 4 : 16} fill="rgba(22,163,74,0.2)" />
                <circle cx={P0[0]} cy={P0[1]} r={9} fill="#16A34A" stroke="#fff" strokeWidth={3} />
                <rect x={P0[0] - 84} y={P0[1] + 22} width={232} height={34} rx={10} fill="#FFFFFF" stroke="rgba(59,26,59,0.12)" />
                <text x={P0[0] - 69} y={P0[1] + 44} fontFamily={FONT} fontSize={15} fontWeight={700} fill="#3B1A3B">
                  Pickup · NIT Raipur Main Gate
                </text>
              </g>
              {/* shelter pin */}
              <g>
                <circle cx={P2[0]} cy={P2[1]} r={20 + (Math.sin(frame / 8) + 1) * 4} fill="rgba(219,39,119,0.16)" />
                <circle cx={P2[0]} cy={P2[1]} r={11} fill="#DB2777" stroke="#fff" strokeWidth={3.5} />
                <rect x={P2[0] - 170} y={P2[1] + 24} width={262} height={34} rx={10} fill="#FFFFFF" stroke="rgba(59,26,59,0.12)" />
                <text x={P2[0] - 154} y={P2[1] + 46} fontFamily={FONT} fontSize={15} fontWeight={700} fill="#3B1A3B">
                  Shelter · Raipur Junction Rain Basera
                </text>
              </g>
              {consentOn && routeP > 0.9 && (
                <g transform={`translate(${P0[0]}, ${P0[1]})`}>
                  <circle r={15} fill="#DB2777" stroke="#fff" strokeWidth={3.5} />
                  <text x={0} y={5} textAnchor="middle" fontFamily={FONT} fontSize={14} fontWeight={800} fill="#fff">
                    A
                  </text>
                </g>
              )}
            </svg>

            {/* Recorded API response panel */}
            {frame >= 440 && (
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  top: 16,
                  width: 492,
                  padding: '12px 15px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.96)',
                  border: '1px solid rgba(59,26,59,0.14)',
                  boxShadow: '0 12px 30px rgba(59,26,59,0.16)',
                  opacity: panelP,
                  transform: `translateY(${(1 - panelP) * 8}px)`,
                }}
              >
                {!consentOn ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: '#7A4B7A' }}>POST /pickups/pk_live_2/location</span>
                      <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 800, color: '#B91C1C', background: 'rgba(220,38,38,0.1)', padding: '3px 8px', borderRadius: 8 }}>403 Forbidden</span>
                    </div>
                    <pre style={{ margin: '7px 0 0', fontFamily: MONO, fontSize: 12.5, lineHeight: 1.4, color: '#7F1D1D', whiteSpace: 'pre-wrap' }}>{RESP_403}</pre>
                    <div style={{ fontFamily: FONT, fontSize: 12.5, color: '#7A4B7A', marginTop: 6 }}>
                      Recorded API response · volunteer with sharing off. No location update is accepted.
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: '#7A4B7A' }}>POST /pickups/pk_live_1/location</span>
                      <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 800, color: '#15803D', background: 'rgba(22,163,74,0.1)', padding: '3px 8px', borderRadius: 8 }}>200 OK</span>
                    </div>
                    <pre style={{ margin: '7px 0 0', fontFamily: MONO, fontSize: 12.5, lineHeight: 1.4, color: '#14532D', whiteSpace: 'pre-wrap' }}>{RESP_200}</pre>
                    <div style={{ fontFamily: MONO, fontSize: 12, color: '#15803D', marginTop: 5 }}>sharingActive: true · etaLabel: &quot;about 8 min away&quot;</div>
                    <div style={{ fontFamily: FONT, fontSize: 12.5, color: '#7A4B7A', marginTop: 5 }}>
                      Recorded ping from NIT Main Gate coordinates · demo data
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ETA floating card */}
            <div
              style={{
                position: 'absolute',
                right: 16,
                top: 16,
                width: 218,
                background: '#FFFFFF',
                border: '1px solid rgba(219,39,119,0.25)',
                borderRadius: 16,
                padding: '12px 16px',
                boxShadow: '0 14px 36px rgba(59,26,59,0.16)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 11.5, fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#9D174D' }}>
                {consentOn ? 'Recorded ping' : 'Awaiting consent'}
              </div>
              {consentOn ? (
                <>
                  <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 800, color: '#3B1A3B', lineHeight: 1.1, marginTop: 4 }}>8 min</div>
                  <div style={{ fontFamily: FONT, fontSize: 15, fontWeight: 700, color: '#7A4B7A', marginTop: 1 }}>distance 2,695 m</div>
                  <div style={{ fontFamily: FONT, fontSize: 12.5, color: '#7A4B7A', marginTop: 3 }}>etaLabel: &quot;about 8 min away&quot;</div>
                </>
              ) : (
                <>
                  <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 800, color: '#9A7A9A', lineHeight: 1.1, marginTop: 4 }}>— min</div>
                  <div style={{ fontFamily: FONT, fontSize: 13.5, color: '#7A4B7A', marginTop: 4, lineHeight: 1.3 }}>No ETA until the volunteer turns sharing on.</div>
                </>
              )}
            </div>
          </div>

          <div style={{ padding: '11px 26px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: FONT, fontSize: 13.5, color: '#7A4B7A' }}>
              Location is shared only while the volunteer keeps sharing on · TTL rows clean up old points.
            </span>
            <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 700, padding: '5px 10px', borderRadius: 99, background: 'rgba(219,39,119,0.1)', color: '#9D174D', whiteSpace: 'nowrap' }}>
              Sites: 21.2494, 81.6049 → 21.2564, 81.6298
            </span>
          </div>
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
