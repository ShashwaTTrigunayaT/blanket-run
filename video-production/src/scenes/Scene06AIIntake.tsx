import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { BrowserFrame, HighlightBox } from '../components/BrowserFrame';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 24,
  boxShadow: '0 24px 70px rgba(0,0,0,0.28)',
};

const HINGLISH_RAW = 'Bhai 27 kmbl rkhe h hostel road cycle stand pr, tmrw pick kr lena';
const MISSING_RAW = 'Vivekanand Ashram mein kuch kambal aur chahiye';
const HINDI_RAW = 'अरे भाई, हॉस्पिटल के सामने जो आवारा कुत्ते बैठे हैं ठंड में, उनके लिए 6 पैकेट खाना चाहिए';

const Field: React.FC<{ label: string; value: string; accent?: string; sub?: string; delay?: number; frame?: number }> = ({
  label,
  value,
  accent = C.white,
  sub,
  delay = 0,
  frame = 0,
}) => {
  const p = clampInterp(frame, [delay, delay + 16], [0, 1]);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        background: 'rgba(255,255,255,0.045)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 13,
        padding: '11px 14px',
      }}
    >
      <div style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 650, color: C.textDim }}>{label}</div>
      <div style={{ fontFamily: FONT, fontSize: 21, fontWeight: 750, color: accent, marginTop: 3, lineHeight: 1.2 }}>{value}</div>
      {sub && <div style={{ fontFamily: MONO, fontSize: 12.5, color: C.textFaint, marginTop: 2 }}>{sub}</div>}
    </div>
  );
};

export const Scene06AIIntake: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const phaseA = interpolate(t, [0, 0.4, 9.3, 9.9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phaseB1 = interpolate(t, [9.2, 9.8, 16.0, 16.5], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phaseB2 = interpolate(t, [16.3, 16.9, 22.2, 22.33], [0, 1, 1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const pulse = (Math.sin(frame / 8) + 1) / 2;
  const msgRing = clampInterp(frame, [44, 68], [0, 1]);
  const approveRing = clampInterp(frame, [150, 176], [0, 1]);

  // photo phase timing
  const B1_START = 274;
  const local = frame - B1_START;
  const scanT = (((local % 120) + 120) % 120) / 120;
  const scanY = 40 + scanT * 360;
  const boxes = [
    { x: 94, y: 72, w: 190, h: 110, label: 'Blankets ×12', delay: 300 },
    { x: 320, y: 110, w: 160, h: 130, label: 'Jackets ×6', delay: 320 },
    { x: 498, y: 84, w: 150, h: 112, label: 'Food ×8', delay: 340 },
  ];
  const pipelineSteps = [
    { label: 'S3 upload', sub: 'presigned URL', delay: 286 },
    { label: 'Bedrock Vision', sub: 'count & classify', delay: 304 },
    { label: 'stock_offer draft', sub: 'pending approval', delay: 322 },
  ];
  const draftRows = [
    ['Intent', 'stock_offer'],
    ['Site', 'NIT Raipur Main Gate'],
    ['Item', 'blanket'],
    ['Quantity', '12'],
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.2)" tintB="rgba(219,39,119,0.14)" />
      <TopBar />
      <SceneTitle kicker="AI-powered multilingual intake" title="From voice and images to structured information." compact />

      {/* Phase A: real Inbox screen + captured draft */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseA }}>
        <BrowserFrame
          file="recordings/04_inbox_top.png"
          width={1040}
          srcWidth={1440}
          srcHeight={900}
          zoom={1.05}
          focusX={0.55}
          focusY={0.5}
          style={{ position: 'absolute', left: 80, top: 226 }}
          overlay={
            <>
              <HighlightBox x={578} y={428} w={808} h={88} label="Hindi message → editable draft" opacity={msgRing} pulse={pulse} fontSize={26} />
              <HighlightBox x={1176} y={708} w={214} h={46} label="Coordinator approves" opacity={approveRing} color="#16A34A" labelPos="bottom" fontSize={24} />
            </>
          }
        />

        <div style={{ position: 'absolute', right: 80, top: 114 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 15px',
              borderRadius: 99,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(244,114,182,0.3)',
              fontFamily: FONT,
              fontSize: 15,
              fontWeight: 650,
              color: C.textDim,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 99, background: C.pinkLight }} />
            Actual Inbox screen + recorded draft
          </span>
        </div>

        <Reveal delay={20} x={24} y={0} style={{ position: 'absolute', left: 1160, top: 226, width: 680 }}>
          <div style={{ ...TILE, padding: '22px 24px', height: 696, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, letterSpacing: '1.8px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Real inbox draft · voice
              </span>
              <span style={{ padding: '5px 10px', borderRadius: 99, background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.35)', fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.amber }}>
                pending
              </span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 780, color: C.white, marginTop: 6, letterSpacing: '-0.4px' }}>
              Hindi voice note → structured need
            </div>

            <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 6, marginTop: 14 }}>
              {['S3 upload', 'Transcribe hi-IN', 'Bedrock / Gemini extraction', 'Editable draft'].map((step, i) => (
                <React.Fragment key={step}>
                  <span
                    style={{
                      fontFamily: FONT,
                      fontSize: 13,
                      fontWeight: 650,
                      color: 'rgba(255,255,255,0.9)',
                      padding: '5px 9px',
                      borderRadius: 99,
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.13)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {step}
                  </span>
                  {i < 3 && <span style={{ color: C.pinkLight, fontSize: 13, fontWeight: 700 }}>→</span>}
                </React.Fragment>
              ))}
            </div>

            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderRadius: 16,
                background: 'rgba(24,13,28,0.55)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 12.5, color: C.textFaint }}>rawText · drf_seed_2 · source voice · language hi</div>
              <div style={{ fontFamily: FONT, fontSize: 18, color: C.white, lineHeight: 1.45, marginTop: 6 }}>{HINDI_RAW}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
              <Field frame={frame} delay={40} label="Intent" value="need" />
              <Field frame={frame} delay={48} label="Item · quantity" value="food · 6" />
              <Field frame={frame} delay={56} label="Site" value="Mekahara Gate" sub="site_mekahara_gate" />
              <Field frame={frame} delay={64} label="For · urgency" value="animals · 2" />
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 14, fontFamily: FONT, fontSize: 14, color: C.textDim, lineHeight: 1.35 }}>
              Drafts stay editable and pending. Nothing enters live stock or needs until a coordinator approves.
            </div>
          </div>
        </Reveal>
      </div>

      {/* Phase B1: photo intake */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseB1 }}>
        <Reveal delay={276} x={-24} y={0} style={{ position: 'absolute', left: 80, top: 244, width: 740 }}>
          <div style={{ ...TILE, padding: 20 }}>
            <div style={{ position: 'relative', width: 700, height: 430, borderRadius: 16, overflow: 'hidden', background: '#1D1322' }}>
              <Img src={staticFile('images/blanket_pile.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(24,13,28,0.05) 0%, rgba(24,13,28,0.45) 100%)' }} />
              {local >= 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 30,
                    right: 30,
                    top: scanY,
                    height: 3,
                    background: 'linear-gradient(90deg, transparent, #F472B6, transparent)',
                    boxShadow: '0 0 22px 4px rgba(244,114,182,0.55)',
                  }}
                />
              )}
              {boxes.map((b) => {
                const p = clampInterp(frame, [b.delay, b.delay + 16], [0, 1]);
                return (
                  <div key={b.label} style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: p }}>
                    <div style={{ position: 'absolute', inset: 0, border: '2.5px solid #F472B6', borderRadius: 10, boxShadow: '0 0 24px rgba(219,39,119,0.35)' }} />
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: -32,
                        fontFamily: FONT,
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#fff',
                        background: '#DB2777',
                        padding: '4px 9px',
                        borderRadius: 7,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {b.label}
                    </span>
                  </div>
                );
              })}
              <span
                style={{
                  position: 'absolute',
                  left: 18,
                  top: 16,
                  fontFamily: FONT,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '1.4px',
                  textTransform: 'uppercase',
                  color: '#fff',
                  background: 'rgba(24,13,28,0.62)',
                  padding: '7px 12px',
                  borderRadius: 99,
                }}
              >
                Sample donation pile photo · synthetic demo input
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 6px 4px' }}>
              <span style={{ fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.white }}>Photo → stock offer</span>
              <span style={{ fontFamily: FONT, fontSize: 14.5, color: C.textFaint }}>Workflow illustration · Bedrock Vision</span>
            </div>
          </div>
        </Reveal>

        <div style={{ position: 'absolute', left: 840, top: 310, width: 156 }}>
          {pipelineSteps.map((step, i) => {
            const p = clampInterp(frame, [step.delay, step.delay + 16], [0, 1]);
            return (
              <React.Fragment key={step.label}>
                <div
                  style={{
                    opacity: p,
                    transform: `translateY(${(1 - p) * 10}px)`,
                    ...TILE,
                    padding: '13px 10px',
                    textAlign: 'center',
                    borderColor: i === 1 ? 'rgba(244,114,182,0.45)' : 'rgba(255,255,255,0.12)',
                  }}
                >
                  <div style={{ fontFamily: FONT, fontSize: 16.5, fontWeight: 750, color: C.white, lineHeight: 1.15 }}>{step.label}</div>
                  <div style={{ fontFamily: FONT, fontSize: 12.5, color: C.textDim, marginTop: 3 }}>{step.sub}</div>
                </div>
                {i < pipelineSteps.length - 1 && (
                  <div style={{ textAlign: 'center', color: C.pinkLight, fontSize: 22, lineHeight: '28px', height: 28 }}>↓</div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <Reveal delay={290} x={24} y={0} style={{ position: 'absolute', left: 1020, top: 244, width: 820 }}>
          <div style={{ ...TILE, padding: '24px 28px', height: 660, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 800, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
                  Pending stock_offer draft
                </div>
                <div style={{ fontFamily: FONT, fontSize: 29, fontWeight: 780, color: C.white, marginTop: 6, letterSpacing: '-0.5px' }}>
                  Donation pile → structured draft
                </div>
              </div>
              <span style={{ padding: '6px 11px', borderRadius: 99, background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.35)', fontFamily: FONT, fontSize: 13.5, fontWeight: 700, color: C.amber, whiteSpace: 'nowrap' }}>
                Awaiting approval
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 20 }}>
              {draftRows.map(([k, v], i) => (
                <Field key={k} frame={frame} delay={306 + i * 10} label={k} value={v} />
              ))}
            </div>

            <div
              style={{
                marginTop: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 15,
                padding: '14px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              {[
                ['Missing fields', 'none detected'],
                ['Live stock changed?', 'no — draft only'],
                ['Next step', 'coordinator reviews and approves'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontFamily: FONT, fontSize: 16.5 }}>
                  <span style={{ color: C.textDim }}>{k}</span>
                  <span style={{ color: k === 'Live stock changed?' ? C.amber : C.white, fontWeight: 650, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 13,
                background: 'linear-gradient(110deg, rgba(219,39,119,0.2), rgba(212,115,212,0.14))',
                border: '1px solid rgba(244,114,182,0.35)',
                borderRadius: 17,
                padding: '14px 18px',
              }}
            >
              <span style={{ width: 38, height: 38, borderRadius: 11, background: C.pink, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 19, fontWeight: 800, flexShrink: 0 }}>
                ✓
              </span>
              <div>
                <div style={{ fontFamily: FONT, fontSize: 20, fontWeight: 750, color: C.white }}>Coordinators retain control.</div>
                <div style={{ fontFamily: FONT, fontSize: 15, color: C.textDim, marginTop: 2 }}>
                  Nothing enters live stock or needs until a human approves the draft.
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Phase B2: Hinglish draft + missing-field abstain */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseB2 }}>
        <Reveal delay={490} x={-24} y={0} style={{ position: 'absolute', left: 80, top: 244, width: 850 }}>
          <div style={{ ...TILE, padding: '22px 26px', height: 478, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.8px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Recorded inbox draft · Hinglish
              </span>
              <span style={{ padding: '5px 10px', borderRadius: 99, background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.35)', fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.amber }}>
                pending approval
              </span>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '13px 16px',
                borderRadius: 15,
                background: 'rgba(24,13,28,0.6)',
                borderLeft: '4px solid #DB2777',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 21, fontWeight: 600, color: C.white, lineHeight: 1.4 }}>“{HINGLISH_RAW}”</div>
              <div style={{ fontFamily: MONO, fontSize: 12.5, color: C.textFaint, marginTop: 6 }}>rawText · captured /inbox draft drf_seed_3 · source message · language hinglish</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
              <Field frame={frame} delay={508} label="Intent" value="stock_offer" />
              <Field frame={frame} delay={514} label="Item" value="blanket" />
              <Field frame={frame} delay={520} label="Quantity" value="27" accent={C.green} />
              <Field frame={frame} delay={526} label="Site" value="NIT Hostel Road" sub="site_nit_hostel" />
            </div>

            <div style={{ marginTop: 'auto', fontFamily: FONT, fontSize: 14.5, color: C.textDim, lineHeight: 1.35 }}>
              Quantity 27 and collection point are extracted for coordinator review — still a draft.
            </div>
          </div>
        </Reveal>

        <Reveal delay={504} x={24} y={0} style={{ position: 'absolute', left: 990, top: 244, width: 850 }}>
          <div style={{ ...TILE, padding: '22px 26px', height: 478, display: 'flex', flexDirection: 'column', border: '1px solid rgba(251,191,36,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.8px', color: C.amber, textTransform: 'uppercase' }}>
                Missing field → abstain, not guess
              </span>
              <span style={{ padding: '5px 10px', borderRadius: 99, background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.35)', fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.amber }}>
                smoke case 09
              </span>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '13px 16px',
                borderRadius: 15,
                background: 'rgba(24,13,28,0.6)',
                borderLeft: '4px solid #FBBF24',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 21, fontWeight: 600, color: C.white, lineHeight: 1.4 }}>“{MISSING_RAW}”</div>
              <div style={{ fontFamily: MONO, fontSize: 12.5, color: C.textFaint, marginTop: 6 }}>smoke benchmark case 09 · expected intent need · site Vivekanand Ashram · item blanket</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
              <Field frame={frame} delay={522} label="Intent" value="need" />
              <Field frame={frame} delay={528} label="Site" value="Vivekanand Ashram" />
              <Field frame={frame} delay={534} label="Item" value="blanket" />
              <div
                style={{
                  opacity: clampInterp(frame, [540, 556], [0, 1]),
                  background: 'rgba(251,191,36,0.1)',
                  border: '1px solid rgba(251,191,36,0.4)',
                  borderRadius: 13,
                  padding: '11px 14px',
                }}
              >
                <div style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 650, color: C.amber }}>Quantity · missingFields</div>
                <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 800, color: C.amber, marginTop: 3 }}>null <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 650 }}>· [&quot;qty&quot;]</span></div>
              </div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
              <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 650, color: C.white, lineHeight: 1.35 }}>
                Asks for the exact count. Does not invent a number.
              </div>
              <div style={{ fontFamily: FONT, fontSize: 12.5, color: C.textFaint, textAlign: 'right', lineHeight: 1.3, flexShrink: 0 }}>
                README smoke benchmark example<br />(documented case, not a live call)
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={508} y={16} style={{ position: 'absolute', left: 250, top: 748, width: 1420 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              padding: '17px 26px',
              borderRadius: 20,
              background: 'linear-gradient(110deg, rgba(219,39,119,0.22), rgba(212,115,212,0.14))',
              border: '1px solid rgba(244,114,182,0.38)',
            }}
          >
            <span style={{ width: 38, height: 38, borderRadius: 11, background: C.pink, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 20, fontWeight: 800, flexShrink: 0 }}>
              ✓
            </span>
            <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 760, color: C.white }}>
              Coordinators approve before live changes.
              <span style={{ fontSize: 17, fontWeight: 500, color: C.textDim, marginLeft: 12 }}>
                Drafts never touch live stock or needs on their own.
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};
