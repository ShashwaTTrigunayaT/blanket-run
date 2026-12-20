import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { BrowserFrame, HighlightBox } from '../components/BrowserFrame';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 22,
  boxShadow: '0 22px 60px rgba(0,0,0,0.25)',
};

const STOCKS = [
  { name: 'NIT Raipur Main Gate', x: 82, y: 330, w: 320, items: [['Blanket', 15, C.pinkLight], ['Food', 6, C.amber], ['Jacket', 8, '#C084FC']] },
  { name: 'NIT Hostel Road', x: 82, y: 590, w: 320, items: [['Blanket', 10, C.pinkLight], ['Food', 8, C.red]] },
];

const NEEDS = [
  { name: 'Raipur Junction Rain Basera', sub: '20 blanket · people', urgency: 'HIGH', uColor: C.red, p: 4, y: 250 },
  { name: 'Vivekanand Ashram', sub: '15 blanket · people', urgency: 'MED', uColor: C.amber, p: 2, y: 390 },
  { name: 'Ambedkar Hospital Gate', sub: '4 food · animals', urgency: 'MED', uColor: C.amber, p: 2, y: 530 },
  { name: 'Saraswatinagar Spot', sub: '6 food · animals', urgency: 'LOW', uColor: C.green, p: 1, y: 670 },
  { name: 'AIIMS Night Shelter', sub: '10 jacket · people', urgency: 'HIGH', uColor: C.red, p: 5, y: 810 },
];

type Flow = {
  fromY: number;
  toY: number;
  bend: number;
  color: string;
  qty: string;
  lx: number;
  ly: number;
  delay: number;
};

const FLOWS: Flow[] = [
  { fromY: 396, toY: 292, bend: -30, color: C.pinkLight, qty: '10 blanket', lx: 760, ly: 292, delay: 28 },
  { fromY: 412, toY: 432, bend: 8, color: C.pinkLight, qty: '5 blanket', lx: 780, ly: 440, delay: 46 },
  { fromY: 432, toY: 572, bend: 20, color: C.amber, qty: '4 food', lx: 790, ly: 560, delay: 64 },
  { fromY: 452, toY: 712, bend: 34, color: C.amber, qty: '2 food', lx: 830, ly: 705, delay: 82 },
  { fromY: 472, toY: 852, bend: 50, color: '#C084FC', qty: '8 jacket', lx: 790, ly: 850, delay: 100 },
  { fromY: 652, toY: 318, bend: -60, color: C.pinkLight, qty: '10 blanket', lx: 560, ly: 512, delay: 118 },
];

const SCORES = [
  { name: 'Raipur Junction Rain Basera', detail: 'urg 3 + wait 1 · people', p: 4, weight: '90,000' },
  { name: 'AIIMS Night Shelter', detail: 'urg 3 + wait 2 · people', p: 5, weight: '110,000' },
  { name: 'Vivekanand Ashram', detail: 'urg 2 + wait 0 · people', p: 2, weight: '50,000' },
  { name: 'Ambedkar Hospital Gate', detail: 'urg 2 + wait 0 · animals', p: 2, weight: '40,000' },
  { name: 'Saraswatinagar Spot', detail: 'urg 1 + wait 0 · animals', p: 1, weight: '20,000' },
];

const FormulaRow: React.FC<{ frame: number; delay: number; text: string; note?: string }> = ({ frame, delay, text, note }) => {
  const p = clampInterp(frame, [delay, delay + 18], [0, 1]);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        padding: '8px 12px',
        borderRadius: 11,
        background: 'rgba(24,13,28,0.6)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: 16.5, fontWeight: 700, color: C.white, lineHeight: 1.25 }}>{text}</div>
      {note && <div style={{ fontFamily: FONT, fontSize: 13, color: C.textDim, marginTop: 2 }}>{note}</div>}
    </div>
  );
};

export const Scene04Allocation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const netOpacity = interpolate(t, [0, 0.5, 10.0, 10.7], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const appOpacity = interpolate(t, [10.3, 11.0, 24.8, 25.0], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const appZoom = interpolate(t, [10.5, 25], [1.24, 1.34], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulse = (Math.sin(frame / 9) + 1) / 2;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.18)" tintB="rgba(219,39,119,0.14)" />
      <TopBar />
      <SceneTitle kicker="Min-cost flow allocation" title="Scarce stock, routed to the highest need." compact />

      {/* Phase A: network */}
      <div style={{ position: 'absolute', inset: 0, opacity: netOpacity }}>
        {/* stock nodes */}
        {STOCKS.map((s, i) => (
          <Reveal key={s.name} delay={8 + i * 10} x={-30} y={0} style={{ position: 'absolute', left: s.x, top: s.y, width: s.w }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: 20,
                padding: '20px 22px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 700, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Collection point
              </div>
              <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 750, color: C.white, marginTop: 6, lineHeight: 1.15 }}>
                {s.name}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
                {s.items.map(([label, qty, color]) => {
                  const expired = label === 'Food' && i === 1;
                  return (
                    <div
                      key={label as string}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontFamily: FONT,
                        fontSize: 17,
                        fontWeight: 600,
                        color: expired ? C.red : 'rgba(255,255,255,0.85)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 99, background: color as string }} />
                        {label}
                        {expired && <span style={{ fontSize: 12, color: C.red, opacity: 0.9 }}>EXPIRED · EXCLUDED</span>}
                      </span>
                      <span style={{ fontFamily: MONO, textDecoration: expired ? 'line-through' : 'none' }}>{qty}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        ))}

        {/* need nodes */}
        {NEEDS.map((n, i) => (
          <Reveal key={n.name} delay={14 + i * 8} x={30} y={0} style={{ position: 'absolute', left: 1480, top: n.y, width: 358 }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.13)',
                borderRadius: 18,
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: FONT, fontSize: 16.5, fontWeight: 700, color: C.white, whiteSpace: 'nowrap' }}>
                  {n.name}
                </div>
                <div style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, marginTop: 4 }}>{n.sub}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: n.uColor,
                    border: `1px solid ${n.uColor}55`,
                    background: `${n.uColor}18`,
                    padding: '3px 7px',
                    borderRadius: 99,
                  }}
                >
                  {n.urgency}
                </span>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: C.pinkSoft,
                    border: '1px solid rgba(244,114,182,0.35)',
                    background: 'rgba(219,39,119,0.16)',
                    padding: '3px 7px',
                    borderRadius: 99,
                  }}
                >
                  priority {n.p}
                </span>
              </div>
            </div>
          </Reveal>
        ))}

        {/* flows */}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {FLOWS.map((f, i) => {
            const p = clampInterp(frame, [f.delay, f.delay + 26], [0, 1]);
            const x1 = 402;
            const x2 = 1480;
            const midX = (x1 + x2) / 2;
            const d = `M ${x1} ${f.fromY} C ${midX - 60} ${f.fromY + f.bend}, ${midX + 60} ${f.toY + f.bend}, ${x2} ${f.toY}`;
            return (
              <g key={i} opacity={p}>
                <path d={d} fill="none" stroke={f.color} strokeWidth={2.5} opacity={0.28} />
                <path
                  d={d}
                  fill="none"
                  stroke={f.color}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeDasharray="10 16"
                  strokeDashoffset={-frame * 1.8 - i * 7}
                  opacity={0.95}
                />
                <circle cx={x2} cy={f.toY} r={4.5} fill={f.color} />
              </g>
            );
          })}
        </svg>

        {/* flow labels */}
        {FLOWS.map((f, i) => {
          const p = clampInterp(frame, [f.delay + 4, f.delay + 24], [0, 1]);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: f.lx,
                top: f.ly,
                opacity: p,
                transform: `translateY(${(1 - p) * 8}px)`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 12px',
                borderRadius: 99,
                background: 'rgba(24,13,28,0.9)',
                border: `1px solid ${f.color}55`,
                fontFamily: FONT,
                fontSize: 15,
                fontWeight: 700,
                color: C.white,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 99, background: f.color }} />
              {f.qty}
            </div>
          );
        })}

        {/* summary */}
        <Reveal delay={30} y={16} style={{ position: 'absolute', left: 82, top: 800, width: 320 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              ['Stock', '39', C.green],
              ['Needed', '55', C.pinkLight],
              ['Unmet', '16', C.red],
            ].map(([label, val, color]) => (
              <div
                key={label as string}
                style={{
                  flex: 1,
                  minWidth: 88,
                  padding: '11px 13px',
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div style={{ fontFamily: FONT, fontSize: 13, color: C.textDim, fontWeight: 600 }}>{label}</div>
                <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 700, color: color as string, marginTop: 2 }}>{val}</div>
              </div>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 13, color: C.textFaint, marginTop: 8 }}>
            Baseline solver snapshot · live demo data
          </div>
        </Reveal>
      </div>

      {/* Phase B: actual planner output + priority breakdown */}
      <div style={{ position: 'absolute', inset: 0, opacity: appOpacity }}>
        <BrowserFrame
          file="recordings/app_tonight.png"
          width={1030}
          zoom={appZoom}
          focusX={0.41}
          focusY={0.6}
          style={{ position: 'absolute', left: 80, top: 226 }}
          overlay={
            <HighlightBox
              x={292}
              y={486}
              w={946}
              h={442}
              opacity={clampInterp(frame, [470, 496], [0, 1])}
              pulse={pulse}
            />
          }
        />

        <div style={{ position: 'absolute', top: 118, right: 80, display: 'flex', gap: 10 }}>
          {['Plan v2', '6 suggested', '16 unmet'].map((x) => (
            <span
              key={x}
              style={{
                fontFamily: FONT,
                fontSize: 17,
                fontWeight: 700,
                color: C.white,
                padding: '9px 16px',
                borderRadius: 99,
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(244,114,182,0.35)',
              }}
            >
              {x}
            </span>
          ))}
        </div>

        <Reveal delay={0} x={24} y={0} style={{ position: 'absolute', left: 1150, top: 214, width: 690 }}>
          <div style={{ ...TILE, height: 660, padding: '22px 26px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ fontFamily: FONT, fontSize: 15, fontWeight: 800, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Why this routing?
              </span>
              <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.pinkSoft, padding: '5px 10px', borderRadius: 99, background: 'rgba(219,39,119,0.16)', border: '1px solid rgba(244,114,182,0.35)' }}>
                solver.py
              </span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 23, fontWeight: 780, color: C.white, marginTop: 6, letterSpacing: '-0.4px' }}>
              Priority sets weight. Distance sets cost.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              <FormulaRow frame={frame} delay={462} text="priority = urgency + min(2, waiting_days)" />
              <FormulaRow frame={frame} delay={548} text="unmet weight = 10,000 × (2×priority + people bonus)" note="people bonus = 1 for people · 0 for animals" />
              <FormulaRow frame={frame} delay={610} text="route cost = distance_units_100m" />
              <FormulaRow frame={frame} delay={650} text="food expiring within 1 hour → excluded" />
            </div>

            <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '12px 0 8px' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 13, fontWeight: 700, color: C.textFaint, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
              <span>Current needs · real priority scores</span>
              <span>priority · unmet weight</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>
              {SCORES.map((s, i) => {
                const p = clampInterp(frame, [476 + i * 10, 494 + i * 10], [0, 1]);
                return (
                  <div
                    key={s.name}
                    style={{
                      opacity: p,
                      transform: `translateX(${(1 - p) * 12}px)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '6px 10px',
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.07)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: FONT, fontSize: 15, fontWeight: 700, color: C.white, lineHeight: 1.2 }}>{s.name}</div>
                      <div style={{ fontFamily: FONT, fontSize: 12, color: C.textDim, marginTop: 1 }}>{s.detail}</div>
                    </div>
                    <div style={{ fontFamily: MONO, fontSize: 14.5, fontWeight: 700, color: C.pinkSoft, whiteSpace: 'nowrap' }}>
                      p={s.p} <span style={{ color: C.textDim, fontWeight: 500 }}>·</span> {s.weight}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 'auto', fontFamily: FONT, fontSize: 12.5, color: C.textFaint }}>
              Values from the live demo snapshot · backend/planner/solver.py
            </div>
          </div>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};
