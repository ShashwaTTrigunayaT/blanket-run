import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Cursor, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { BrowserFrame, HighlightBox } from '../components/BrowserFrame';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 22,
  boxShadow: '0 22px 60px rgba(0,0,0,0.25)',
};

const CONFLICT_JSON = `{
  "error": "CONFLICT_ALREADY_TAKEN",
  "message": "Already taken or changed",
  "planVersion": 0,
  "refreshSuggested": true
}`;

export const Scene05Reliability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase windows (frames @30fps): A 0-286, B 282-574, C 570-end
  const phaseA = interpolate(frame, [0, 8, 274, 286], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phaseB = interpolate(frame, [282, 296, 560, 574], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phaseC = interpolate(frame, [570, 584, 782, 783], [0, 1, 1, 0.9], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Claim cursors (in 1440x900 screenshot coordinates)
  const moveA = clampInterp(frame, [24, 58], [0, 1]);
  const clickA = frame >= 64;
  const moveB = clampInterp(frame, [84, 118], [0, 1]);
  const clickB = frame >= 124;
  const resultA = clampInterp(frame, [64, 76], [0, 1]);
  const resultB = clampInterp(frame, [150, 170], [0, 1]);
  const ringA = clampInterp(frame, [10, 26], [0, 1]);
  const pulse = (Math.sin(frame / 7) + 1) / 2;

  const cAx = 745 + moveA * 155;
  const cAy = 610 - moveA * 198;
  const cBx = 1150 - moveB * 195;
  const cBy = 620 - moveB * 182;

  const txTiles = [
    { name: 'Pickups', sub: 'claim state', delay: 300 },
    { name: 'Stock', sub: 'quantity held', delay: 310 },
    { name: 'Needs', sub: 'outstanding need', delay: 320 },
    { name: 'Idempotency', sub: 'duplicate guard', delay: 330 },
  ];

  const metricP = clampInterp(frame, [672, 690], [0, 1]);
  const routeP = clampInterp(frame, [696, 714], [0, 1]);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(219,39,119,0.16)" tintB="rgba(212,115,212,0.16)" />
      <TopBar />
      <SceneTitle kicker="Atomic claims & real-time replanning" title="Nothing is promised twice." compact />

      {/* Phase A: Board claim replay + recorded 409 */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseA }}>
        <BrowserFrame
          file="recordings/03_board_top.png"
          width={1030}
          srcWidth={1440}
          srcHeight={900}
          zoom={1.02}
          focusX={0.5}
          focusY={0.42}
          style={{ position: 'absolute', left: 80, top: 226 }}
          overlay={
            <>
              <HighlightBox x={862} y={398} w={116} h={44} opacity={ringA} pulse={pulse} />
              <Cursor x={cAx} y={cAy} label="Volunteer A" color="#16A34A" clicked={clickA} opacity={clampInterp(frame, [16, 30], [0, 1])} size={30} labelPos="above" />
              <Cursor x={cBx} y={cBy} label="Volunteer B" color="#DC2626" clicked={clickB} opacity={clampInterp(frame, [76, 90], [0, 1])} size={30} labelPos="below" />
            </>
          }
        />

        {/* Right column: outcomes + real conflict response + idempotency */}
        <div style={{ position: 'absolute', left: 1150, top: 226, width: 690, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 14 }}>
            <div
              style={{
                flex: 1,
                opacity: resultA,
                transform: `translateY(${(1 - resultA) * 12}px)`,
                ...TILE,
                padding: '16px 20px',
                border: '1px solid rgba(74,222,128,0.35)',
                background: 'rgba(74,222,128,0.08)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 11.5, fontWeight: 800, letterSpacing: '1.6px', color: 'rgba(255,255,255,0.55)' }}>ATTEMPT 1 · REPLAY</div>
              <div style={{ fontFamily: MONO, fontSize: 27, fontWeight: 800, color: C.green, marginTop: 6 }}>200 OK</div>
              <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 650, color: C.white, marginTop: 4 }}>Volunteer A claims the pickup</div>
            </div>
            <div
              style={{
                flex: 1,
                opacity: resultB,
                transform: `translateY(${(1 - resultB) * 12}px)`,
                ...TILE,
                padding: '16px 20px',
                border: '1px solid rgba(248,113,113,0.4)',
                background: 'rgba(220,38,38,0.13)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 11.5, fontWeight: 800, letterSpacing: '1.6px', color: 'rgba(255,255,255,0.55)' }}>ATTEMPT 2 · CONFLICT</div>
              <div style={{ fontFamily: MONO, fontSize: 27, fontWeight: 800, color: C.red, marginTop: 6 }}>409 Conflict</div>
              <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 650, color: C.white, marginTop: 4 }}>No double-booking</div>
            </div>
          </div>

          <div
            style={{
              opacity: resultB,
              transform: `translateY(${(1 - resultB) * 12}px)`,
              ...TILE,
              padding: '16px 20px',
              border: '1px solid rgba(248,113,113,0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 12, fontWeight: 800, letterSpacing: '1.6px', color: C.red }}>RECORDED LIVE API RESPONSE</span>
              <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: C.pinkSoft }}>POST /pickups/pk_live_1/claim</span>
            </div>
            <pre
              style={{
                margin: '10px 0 0',
                padding: '11px 13px',
                borderRadius: 12,
                background: 'rgba(14,7,18,0.72)',
                border: '1px solid rgba(255,255,255,0.09)',
                fontFamily: MONO,
                fontSize: 13.5,
                lineHeight: 1.45,
                color: '#FECACA',
                whiteSpace: 'pre-wrap',
                overflow: 'hidden',
              }}
            >
              {CONFLICT_JSON}
            </pre>
            <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, marginTop: 8, lineHeight: 1.35 }}>
              Captured conflict body from a stale / already-collected claim. The replay above shows the same race on the real Board screen.
            </div>
          </div>

          <div style={{ ...TILE, padding: '16px 20px', opacity: clampInterp(frame, [40, 62], [0, 1]) }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 12, fontWeight: 800, letterSpacing: '1.6px', color: C.mauveLight }}>IDEMPOTENCY KEY</span>
              <span style={{ fontFamily: FONT, fontSize: 12.5, color: C.textFaint }}>duplicate guard</span>
            </div>
            <div
              style={{
                marginTop: 8,
                padding: '9px 12px',
                borderRadius: 11,
                background: 'rgba(14,7,18,0.72)',
                border: '1px solid rgba(255,255,255,0.09)',
                fontFamily: MONO,
                fontSize: 16,
                fontWeight: 700,
                color: C.pinkSoft,
              }}
            >
              claim#pickup#clientRequestToken
            </div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, marginTop: 8, lineHeight: 1.35 }}>
              One key guards one claim. Retrying with the same key cannot create a second write; a competing claim gets 409.
            </div>
          </div>
        </div>
      </div>

      {/* Phase B: atomic transaction + idempotency */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseB }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 238, textAlign: 'center' }}>
          <Reveal delay={292} y={12}>
            <span style={{ fontFamily: FONT, fontSize: 19, fontWeight: 650, color: C.textDim }}>
              One DynamoDB transaction · four writes · all or nothing
            </span>
          </Reveal>
        </div>

        {txTiles.map((tile, i) => {
          const p = clampInterp(frame, [tile.delay, tile.delay + 18], [0, 1]);
          return (
            <div
              key={tile.name}
              style={{
                position: 'absolute',
                left: 130 + i * 415,
                top: 322,
                width: 340,
                height: 160,
                opacity: p,
                transform: `translateY(${(1 - p) * 18}px)`,
                ...TILE,
                padding: '22px 26px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: i === 3 ? 'rgba(212,115,212,0.22)' : 'rgba(219,39,119,0.22)',
                  color: i === 3 ? C.mauveLight : C.pinkLight,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: MONO,
                  fontSize: 19,
                  fontWeight: 800,
                }}
              >
                0{i + 1}
              </span>
              <div>
                <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 750, color: C.white }}>{tile.name}</div>
                <div style={{ fontFamily: FONT, fontSize: 17, color: C.textDim, marginTop: 3 }}>{tile.sub}</div>
              </div>
            </div>
          );
        })}

        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {txTiles.map((tile) => {
            const x = 130 + txTiles.indexOf(tile) * 415 + 170;
            const p = clampInterp(frame, [tile.delay + 12, tile.delay + 30], [0, 1]);
            return (
              <g key={tile.name} opacity={p}>
                <line x1={x} y1={482} x2={x} y2={546} stroke="rgba(244,114,182,0.65)" strokeWidth={2.5} strokeDasharray="7 9" strokeDashoffset={-frame * 1.6} />
                <circle cx={x} cy={546} r={4} fill={C.pinkLight} />
              </g>
            );
          })}
        </svg>

        <Reveal delay={342} y={22} style={{ position: 'absolute', left: 200, top: 546, width: 1520 }}>
          <div
            style={{
              background: 'linear-gradient(120deg, rgba(219,39,119,0.95), rgba(184,92,184,0.95))',
              borderRadius: 24,
              padding: '24px 36px',
              textAlign: 'center',
              boxShadow: '0 26px 70px rgba(219,39,119,0.35)',
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 15.5, letterSpacing: '2.5px', color: 'rgba(255,255,255,0.78)', fontWeight: 700 }}>
              DYNAMODB · TRANSACTWRITEITEMS
            </div>
            <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 800, color: C.white, marginTop: 6, letterSpacing: '-0.8px' }}>
              Commit together, or not at all.
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 14,
                padding: '9px 18px',
                borderRadius: 99,
                background: 'rgba(24,13,28,0.36)',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <span style={{ fontFamily: FONT, fontSize: 16, fontWeight: 650, color: 'rgba(255,255,255,0.85)' }}>Idempotency key</span>
              <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color: '#fff' }}>claim#pickup#clientRequestToken</span>
            </div>
          </div>
        </Reveal>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 744, display: 'flex', justifyContent: 'center', gap: 14 }}>
          {['TransactionConflict · jitter retry', 'Exactly one winner', '409 on lost race'].map((chip, i) => {
            const p = clampInterp(frame, [372 + i * 12, 390 + i * 12], [0, 1]);
            return (
              <span
                key={chip}
                style={{
                  opacity: p,
                  transform: `translateY(${(1 - p) * 10}px)`,
                  fontFamily: FONT,
                  fontSize: 18,
                  fontWeight: 650,
                  color: 'rgba(255,255,255,0.9)',
                  padding: '9px 18px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                {chip}
              </span>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 802, textAlign: 'center', opacity: clampInterp(frame, [402, 422], [0, 1]) }}>
          <span style={{ fontFamily: FONT, fontSize: 21, fontWeight: 600, color: C.mauveLight }}>
            Atomic claims are Level 1 of the system. Zero double-booking.
          </span>
        </div>
      </div>

      {/* Phase C: live replanning with verified solver result + recorded feed/WS */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseC }}>
        <Reveal delay={586} x={-26} y={0} style={{ position: 'absolute', left: 80, top: 240, width: 800 }}>
          <div style={{ ...TILE, padding: '22px 26px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 14, fontWeight: 800, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Shelter need changes
              </span>
              <span style={{ padding: '5px 11px', borderRadius: 99, background: 'rgba(220,38,38,0.18)', border: '1px solid rgba(248,113,113,0.4)', fontFamily: FONT, fontSize: 13.5, fontWeight: 700, color: C.red }}>
                HIGH
              </span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 780, color: C.white, marginTop: 8, letterSpacing: '-0.6px' }}>
              Raipur Junction Rain Basera
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16 }}>
              <div style={{ ...TILE, padding: '12px 20px', minWidth: 180 }}>
                <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, fontWeight: 600 }}>Needed blanket</div>
                <div style={{ fontFamily: MONO, fontSize: 42, fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginTop: 1, lineHeight: 1 }}>20</div>
              </div>
              <span style={{ fontFamily: FONT, fontSize: 40, color: C.pinkLight, fontWeight: 700 }}>→</span>
              <div style={{ ...TILE, padding: '12px 20px', minWidth: 180, border: '1px solid rgba(244,114,182,0.5)', background: 'rgba(219,39,119,0.16)' }}>
                <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.pinkSoft, fontWeight: 600 }}>Needed blanket</div>
                <div style={{ fontFamily: MONO, fontSize: 42, fontWeight: 800, color: C.white, marginTop: 1, lineHeight: 1 }}>
                  23 <span style={{ fontFamily: FONT, fontSize: 21, color: C.pinkLight }}>+3</span>
                </div>
              </div>
              <div style={{ flex: 1, fontFamily: FONT, fontSize: 14.5, color: C.textDim, lineHeight: 1.35, paddingLeft: 4 }}>
                Simulated need change.<br />Solver recalculates the plan.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 16, opacity: metricP, transform: `translateY(${(1 - metricP) * 10}px)` }}>
              {[
                { label: 'Needed', before: '55', after: '58', color: C.pinkLight },
                { label: 'Unmet', before: '16', after: '19', color: C.red },
                { label: 'Available', before: '39', after: '39', color: C.green },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{ flex: 1, borderRadius: 15, padding: '10px 14px', background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <div style={{ fontFamily: FONT, fontSize: 13, color: C.textDim, fontWeight: 650 }}>{m.label}</div>
                  <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 800, color: C.white, marginTop: 2 }}>
                    {m.before}
                    {m.before !== m.after ? (
                      <>
                        <span style={{ color: C.textFaint, fontSize: 19 }}> → </span>
                        <span style={{ color: m.color }}>{m.after}</span>
                      </>
                    ) : (
                      <span style={{ color: C.textFaint, fontSize: 15, fontFamily: FONT, fontWeight: 600 }}> unchanged</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 14,
                padding: '12px 16px',
                borderRadius: 15,
                background: 'rgba(24,13,28,0.55)',
                border: '1px solid rgba(255,255,255,0.1)',
                opacity: routeP,
                transform: `translateY(${(1 - routeP) * 10}px)`,
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 750, color: C.mauveLight }}>Suggested routes that change</div>
              {[
                ['NIT Main Gate → Raipur Junction', '10 → 13 blanket'],
                ['NIT Main Gate → Vivekanand', '5 → 2 blanket'],
              ].map(([route, qty]) => (
                <div key={route} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 7 }}>
                  <span style={{ fontFamily: FONT, fontSize: 17, fontWeight: 600, color: C.white }}>{route}</span>
                  <span style={{ fontFamily: MONO, fontSize: 16.5, fontWeight: 750, color: C.pinkSoft, whiteSpace: 'nowrap' }}>{qty}</span>
                </div>
              ))}
              <div style={{ fontFamily: FONT, fontSize: 13, color: C.textFaint, marginTop: 6 }}>
                All other suggested routes stay the same · 6 suggested pickups
              </div>
            </div>

            <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, marginTop: 12, lineHeight: 1.35 }}>
              Baseline and +3 result both computed by running the actual <span style={{ fontFamily: MONO, color: C.pinkSoft }}>backend/planner/solver.py</span> on the captured /stock and /needs snapshot.
            </div>
          </div>
        </Reveal>

        <Reveal delay={598} x={26} y={0} style={{ position: 'absolute', left: 920, top: 240, width: 920 }}>
          <div style={{ ...TILE, padding: '22px 26px', height: 678, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 800, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
                  Live plan push
                </div>
                <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 780, color: C.white, marginTop: 5, letterSpacing: '-0.5px' }}>
                  Every connected browser stays in sync
                </div>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 13px',
                  borderRadius: 99,
                  background: 'rgba(74,222,128,0.14)',
                  border: '1px solid rgba(74,222,128,0.35)',
                  fontFamily: FONT,
                  fontSize: 14,
                  fontWeight: 700,
                  color: C.green,
                  flexShrink: 0,
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 99, background: C.green }} />
                WebSocket live
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
              <div
                style={{
                  opacity: clampInterp(frame, [606, 624], [0, 1]),
                  transform: `translateX(${(1 - clampInterp(frame, [606, 624], [0, 1])) * 18}px)`,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.11)',
                  borderRadius: 16,
                  padding: '14px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontFamily: MONO, fontSize: 13.5, fontWeight: 700, letterSpacing: '1.4px', color: C.pinkLight }}>WS · PLAN_REPLANNED</span>
                  <span style={{ fontFamily: FONT, fontSize: 12.5, color: C.textFaint }}>message shape · current plan v2</span>
                </div>
                <pre style={{ margin: '8px 0 0', fontFamily: MONO, fontSize: 13.5, lineHeight: 1.45, color: '#FBCFE8', whiteSpace: 'pre-wrap' }}>
{`{
  "type": "PLAN_REPLANNED", "planVersion": 2,
  "summary": { "available": 39, "needed": 55, "unmet": 16 }
}`}
                </pre>
              </div>

              <div
                style={{
                  opacity: clampInterp(frame, [626, 644], [0, 1]),
                  transform: `translateX(${(1 - clampInterp(frame, [626, 644], [0, 1])) * 18}px)`,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.11)',
                  borderRadius: 16,
                  padding: '14px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontFamily: MONO, fontSize: 13.5, fontWeight: 700, letterSpacing: '1.4px', color: C.mauveLight }}>UPDATES FEED · REPLAN</span>
                  <span style={{ fontFamily: FONT, fontSize: 12.5, color: C.textFaint }}>actual row from /updates</span>
                </div>
                <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 700, color: C.white, marginTop: 6 }}>
                  Plan v2: 6 suggested, 16 unmet
                </div>
                <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textDim, marginTop: 4 }}>
                  Recorded in the live Updates feed when the current plan was published.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 14, opacity: clampInterp(frame, [648, 666], [0, 1]) }}>
              {['Coordinator', 'Volunteer', 'Shelter'].map((role) => (
                <div
                  key={role}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 13px',
                    borderRadius: 13,
                    background: 'rgba(74,222,128,0.08)',
                    border: '1px solid rgba(74,222,128,0.26)',
                  }}
                >
                  <span style={{ fontFamily: FONT, fontSize: 15.5, fontWeight: 700, color: C.white }}>{role}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.green }}>
                    <span style={{ width: 7, height: 7, borderRadius: 99, background: C.green }} />
                    in sync
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 'auto',
                background: 'rgba(24,13,28,0.55)',
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: 16,
                padding: '15px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              {['DynamoDB Streams', 'BroadcastFunction', 'WebSocket API', 'Connected browsers'].map((step, i, arr) => (
                <React.Fragment key={step}>
                  <div style={{ fontFamily: FONT, fontSize: 15, fontWeight: 700, color: i === 0 ? C.mauveLight : C.white }}>{step}</div>
                  {i < arr.length - 1 && <span style={{ color: C.pinkLight, fontSize: 20, opacity: 0.7 + pulse * 0.3 }}>→</span>}
                </React.Fragment>
              ))}
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13.5, color: C.textFaint, marginTop: 10 }}>
              PLANNER_LOCK serialises replans · DynamoDB Streams push updates · plan view refreshes in place
            </div>
          </div>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};
