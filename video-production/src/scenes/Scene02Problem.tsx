import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Bg, Cursor, Reveal, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { C, CARD, FONT } from '../theme';

const cardStyle: React.CSSProperties = {
  ...CARD,
  padding: '26px 28px 24px',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  overflow: 'hidden',
  height: 438,
};

const CardHead: React.FC<{ num: string; title: string; tint: string }> = ({ num, title, tint }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
    <h3 style={{ fontFamily: FONT, fontSize: 29, fontWeight: 750, color: C.white, margin: 0, letterSpacing: '-0.5px' }}>
      {title}
    </h3>
    <span
      style={{
        width: 40,
        height: 40,
        borderRadius: 12,
        background: tint,
        color: C.white,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {num}
    </span>
  </div>
);

export const Scene02Problem: React.FC = () => {
  const frame = useCurrentFrame();

  // Card 1: needs change over time
  const shift = clampInterp(frame, [160, 215], [0, 1]);
  const heights = [0.62 - shift * 0.28, 0.5, 0.78, 0.42 + shift * 0.42, 0.36 + shift * 0.12];
  const barGrow = clampInterp(frame, [68, 124], [0, 1]);

  // Card 3: conflicting claim
  const move = clampInterp(frame, [210, 270], [0, 1]);
  const clash = clampInterp(frame, [270, 286], [0, 1]);
  const c1x = 28;
  const c1y = 186 - move * 36;
  const c2x = 338;
  const c2y = 186 - move * 36;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.16)" tintB="rgba(219,39,119,0.12)" />
      <AbsoluteFill style={{ opacity: 0.13 }}>
        <Img src={staticFile('images/shelter_door.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{ background: 'linear-gradient(180deg, rgba(24,13,28,0.72) 0%, rgba(24,13,28,0.9) 55%, rgba(24,13,28,0.97) 100%)' }}
      />
      <TopBar />
      <SceneTitle
        kicker="The problem"
        title="Collection is the easy part."
        sub="After collection, winter relief breaks in three familiar ways."
      />

      <div
        style={{
          position: 'absolute',
          top: 302,
          left: 80,
          right: 80,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 26,
        }}
      >
        {/* Card 1 */}
        <Reveal delay={34} y={30} style={{ height: 438 }}>
          <div style={cardStyle}>
            <CardHead num="01" title="Needs keep changing" tint="rgba(219,39,119,0.85)" />
            <p style={{ fontFamily: FONT, fontSize: 18, color: C.textDim, margin: '8px 0 0', lineHeight: 1.35 }}>
              A shelter's requirement rises after a colder forecast.
            </p>
            <div style={{ height: 190, display: 'flex', alignItems: 'flex-end', gap: 20, padding: '12px 6px 6px' }}>
              {heights.map((h, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: '100%',
                      height: Math.max(6, h * 150 * barGrow),
                      borderRadius: '12px 12px 6px 6px',
                      background:
                        i === 3
                          ? 'linear-gradient(180deg, #F472B6, #DB2777)'
                          : 'linear-gradient(180deg, rgba(233,179,233,0.55), rgba(212,115,212,0.25))',
                      boxShadow: i === 3 ? '0 10px 26px rgba(219,39,119,0.4)' : 'none',
                    }}
                  />
                  <span style={{ fontFamily: FONT, fontSize: 14, color: C.textFaint, fontWeight: 600 }}>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}
                  </span>
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontFamily: FONT,
                fontSize: 18,
                fontWeight: 700,
                color: C.pinkLight,
              }}
            >
              <span style={{ padding: '5px 12px', borderRadius: 99, background: 'rgba(219,39,119,0.2)' }}>
                {shift > 0.5 ? '+5 blankets · HIGH' : 'Watching needs'}
              </span>
              <span style={{ color: C.textFaint, fontWeight: 500 }}>changes mid-route</span>
            </div>
          </div>
        </Reveal>

        {/* Card 2 */}
        <Reveal delay={96} y={30} style={{ height: 438 }}>
          <div style={cardStyle}>
            <CardHead num="02" title="Donations run short" tint="rgba(212,115,212,0.8)" />
            <p style={{ fontFamily: FONT, fontSize: 18, color: C.textDim, margin: '8px 0 0', lineHeight: 1.35 }}>
              Available stock cannot cover every request at once.
            </p>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20, padding: '12px 2px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 17, color: C.textDim, marginBottom: 8, fontWeight: 600 }}>
                  <span>Available stock</span>
                  <span style={{ color: C.green, fontWeight: 800 }}>39</span>
                </div>
                <div style={{ height: 16, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${71 * barGrow}%`,
                      borderRadius: 99,
                      background: 'linear-gradient(90deg, #4ADE80, #22C55E)',
                    }}
                  />
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 17, color: C.textDim, marginBottom: 8, fontWeight: 600 }}>
                  <span>Total needed</span>
                  <span style={{ color: C.pinkLight, fontWeight: 800 }}>55</span>
                </div>
                <div style={{ height: 16, borderRadius: 99, background: 'rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${29 * barGrow}%`,
                      borderRadius: 99,
                      background: 'linear-gradient(90deg, #F472B6, #DB2777)',
                    }}
                  />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT, fontSize: 18, fontWeight: 700, color: C.mauveLight }}>
              <span style={{ padding: '5px 12px', borderRadius: 99, background: 'rgba(212,115,212,0.2)' }}>16 items unmet</span>
              <span style={{ color: C.textFaint, fontWeight: 500 }}>actual plan v2</span>
            </div>
          </div>
        </Reveal>

        {/* Card 3 */}
        <Reveal delay={176} y={30} style={{ height: 438 }}>
          <div style={cardStyle}>
            <CardHead num="03" title="Claims collide" tint="rgba(220,38,38,0.8)" />
            <p style={{ fontFamily: FONT, fontSize: 18, color: C.textDim, margin: '8px 0 0', lineHeight: 1.35 }}>
              Two volunteers can try to claim the same pickup.
            </p>
            <div style={{ position: 'relative', height: 200, marginTop: 4, flexShrink: 0 }}>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 44,
                  transform: 'translateX(-50%)',
                  width: 280,
                  padding: '14px 16px',
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
              >
                <div style={{ fontFamily: FONT, fontSize: 17, fontWeight: 700, color: C.white }}>5 blanket pickup</div>
                <div style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, marginTop: 4 }}>One bundle. One winner.</div>
                <div
                  style={{
                    marginTop: 10,
                    height: 36,
                    borderRadius: 10,
                    background: clash > 0.2 ? 'rgba(220,38,38,0.9)' : 'rgba(219,39,119,0.9)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {clash > 0.2 ? '409 · Already claimed' : 'Claim pickup'}
                </div>
              </div>
              <Cursor x={c1x} y={c1y} label="Volunteer A" color="#16A34A" clicked={clash > 0.2} size={26} labelPos="below" />
              <Cursor x={c2x} y={c2y} label="Volunteer B" color="#DC2626" clicked={clash > 0.2} size={26} labelPos="above" />
            </div>
            <div style={{ marginTop: 'auto', fontFamily: FONT, fontSize: 18, fontWeight: 700, color: clash > 0.2 ? C.red : C.textFaint }}>
              {clash > 0.2 ? 'Without atomicity: double-booking.' : 'Same pickup, two devices.'}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={190} y={16} style={{ position: 'absolute', left: 80, right: 80, top: 762 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 5, height: 46, borderRadius: 4, background: C.pinkLight }} />
          <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 650, color: C.white, letterSpacing: '-0.4px' }}>
            The hard part is keeping every promise accurate while the night changes.
          </div>
        </div>
      </Reveal>

      {/* NSS survey attribution */}
      <Reveal delay={402} y={18} style={{ position: 'absolute', left: 80, right: 80, top: 836 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            padding: '14px 22px',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.055)',
            border: '1px solid rgba(244,114,182,0.28)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 800, letterSpacing: '2px', color: C.pinkLight, textTransform: 'uppercase' }}>
              Ground-checked · NIT Raipur NSS volunteer survey
            </div>
            <div style={{ fontFamily: FONT, fontSize: 17.5, color: C.textDim, marginTop: 4, lineHeight: 1.3 }}>
              2–4 coordinators · 10–25 volunteers per night · 5–10 blankets per trip (validation notes from the project README).
            </div>
          </div>
          <div
            style={{
              flexShrink: 0,
              padding: '9px 16px',
              borderRadius: 14,
              background: 'rgba(251,191,36,0.13)',
              border: '1px solid rgba(251,191,36,0.35)',
              fontFamily: FONT,
              fontSize: 16,
              fontWeight: 700,
              color: C.amber,
              lineHeight: 1.3,
              maxWidth: 520,
              textAlign: 'right',
            }}
          >
            Top pain point: last-minute shelter &amp; spot need changes
          </div>
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
