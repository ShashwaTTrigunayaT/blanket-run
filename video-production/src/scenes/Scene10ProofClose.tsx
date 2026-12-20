import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Bg, LogoMark, TopBar, clampInterp } from '../components/ui';
import { C, FONT, MONO } from '../theme';

const TILE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.055)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 22,
  boxShadow: '0 22px 60px rgba(0,0,0,0.26)',
};

const RESULTS = [
  { value: '1', label: 'Successful claim', sub: '200 OK · one winner', color: C.green, delay: 42 },
  { value: '35', label: 'Rejected claims', sub: '409 Conflict · no double-booking', color: C.pinkLight, delay: 56 },
  { value: '0', label: 'Overbooked claims', sub: 'stock and needs stay consistent', color: C.mauveLight, delay: 70 },
  { value: '0', label: 'HTTP 500 errors', sub: 'no server errors under load', color: C.amber, delay: 84 },
];

export const Scene10ProofClose: React.FC = () => {
  const frame = useCurrentFrame();

  const phaseA = interpolate(frame, [0, 8, 608, 620], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phaseB = clampInterp(frame, [612, 628], [0, 1]);
  const closeP = clampInterp(frame, [622, 662], [0, 1]);
  const closeT = clampInterp(frame, [628, 670], [0, 1]);
  const count = Math.round(clampInterp(frame, [16, 56], [0, 50]));
  const testsP = clampInterp(frame, [198, 220], [0, 1]);
  const smokeP = clampInterp(frame, [460, 482], [0, 1]);
  const devP = clampInterp(frame, [476, 498], [0, 1]);

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {/* Phase A: proof */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseA }}>
        <Bg tintA="rgba(212,115,212,0.16)" tintB="rgba(219,39,119,0.14)" />
        <TopBar />

        <div style={{ position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center' }}>
          <span style={{ fontFamily: FONT, fontSize: 15, fontWeight: 800, letterSpacing: '3.2px', textTransform: 'uppercase', color: C.pinkLight }}>
            Engineering proof · documented results
          </span>
        </div>

        {/* big 50 */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34 }}>
          <div style={{ fontFamily: MONO, fontSize: 150, fontWeight: 800, color: C.white, lineHeight: 0.9, letterSpacing: '-7px' }}>
            {count}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 800, letterSpacing: '1px', color: C.pinkSoft, textTransform: 'uppercase' }}>
              Simultaneous claims
            </div>
            <div style={{ fontFamily: FONT, fontSize: 18, color: C.textDim }}>
              Concurrency stress test · API Gateway + Lambda + DynamoDB
            </div>
          </div>
        </div>

        {/* result tiles */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 282, display: 'flex', justifyContent: 'center', gap: 18 }}>
          {RESULTS.map((r) => {
            const p = clampInterp(frame, [r.delay, r.delay + 16], [0, 1]);
            return (
              <div
                key={r.label}
                style={{
                  width: 350,
                  height: 126,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 14}px)`,
                  ...TILE,
                  padding: '16px 22px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ position: 'absolute', left: 0, top: 16, bottom: 16, width: 5, borderRadius: '0 4px 4px 0', background: r.color }} />
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span style={{ fontFamily: MONO, fontSize: 46, fontWeight: 800, color: r.color, lineHeight: 1 }}>{r.value}</span>
                  <span style={{ fontFamily: FONT, fontSize: 19, fontWeight: 750, color: C.white, lineHeight: 1.15 }}>{r.label}</span>
                </div>
                <div style={{ fontFamily: FONT, fontSize: 14, color: C.textDim, marginTop: 9 }}>{r.sub}</div>
              </div>
            );
          })}
        </div>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 424, textAlign: 'center', opacity: clampInterp(frame, [110, 130], [0, 1]) }}>
          <span style={{ fontFamily: FONT, fontSize: 16.5, color: C.textDim }}>
            Also recorded: <strong style={{ color: C.amber, fontWeight: 700 }}>14 HTTP 503</strong> responses from the Free-tier 10-concurrency Lambda cap.
          </span>
        </div>

        {/* unit tests */}
        <div
          style={{
            position: 'absolute',
            left: 300,
            top: 462,
            width: 1320,
            opacity: testsP,
            transform: `translateY(${(1 - testsP) * 20}px) scale(${0.97 + testsP * 0.03})`,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(115deg, rgba(219,39,119,0.94) 0%, rgba(184,92,184,0.94) 60%, rgba(212,115,212,0.92) 100%)',
              borderRadius: 24,
              padding: '20px 36px',
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              boxShadow: '0 26px 70px rgba(219,39,119,0.32)',
            }}
          >
            <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                <path d="M4 12.5 L9.5 18 L20 6.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 56, fontWeight: 800, color: '#fff', letterSpacing: '-2.5px', lineHeight: 1 }}>
              14/14
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ fontFamily: FONT, fontSize: 27, fontWeight: 800, color: '#fff', letterSpacing: '0.4px' }}>
                UNIT TESTS PASSED
              </div>
              <div style={{ fontFamily: FONT, fontSize: 16, color: 'rgba(255,255,255,0.84)' }}>
                planner 5/5 · RBAC 4/4 · escalation 3/3 · tier-2 weather 2/2
              </div>
            </div>
          </div>
        </div>

        {/* Benchmarks: smoke vs dev, shown separately */}
        <div style={{ position: 'absolute', left: 168, top: 588, width: 760, opacity: smokeP, transform: `translateY(${(1 - smokeP) * 16}px)` }}>
          <div style={{ ...TILE, padding: '18px 24px', height: 196, border: '1px solid rgba(74,222,128,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.9px', color: C.green, textTransform: 'uppercase' }}>
                Smoke benchmark
              </span>
              <span style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.green, padding: '4px 9px', borderRadius: 99, background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)' }}>
                Curated cases
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 46, fontWeight: 800, color: C.white, lineHeight: 1 }}>15/15</span>
              <span style={{ fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.pinkSoft }}>smoke cases passed</span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 15.5, color: C.textDim, marginTop: 8, lineHeight: 1.35 }}>
              Includes missing-field abstain cases, e.g. case 09: quantity left empty instead of guessed.
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13, color: C.textFaint, marginTop: 5 }}>
              Curated smoke set · not a held-out score
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 952, top: 588, width: 800, opacity: devP, transform: `translateY(${(1 - devP) * 16}px)` }}>
          <div style={{ ...TILE, padding: '18px 24px', height: 196, border: '1px solid rgba(244,114,182,0.4)', background: 'rgba(219,39,119,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 800, letterSpacing: '1.9px', color: C.pinkLight, textTransform: 'uppercase' }}>
                Dev evaluation · separate from smoke
              </span>
              <span style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: 700, color: C.pinkSoft, padding: '4px 9px', borderRadius: 99, background: 'rgba(219,39,119,0.16)', border: '1px solid rgba(244,114,182,0.35)' }}>
                70-message dev set
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 46, fontWeight: 800, color: C.white, lineHeight: 1 }}>51/70</span>
              <span style={{ fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.pinkSoft }}>72.9% strict 4-field exact match</span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 15.5, color: C.textDim, marginTop: 8, lineHeight: 1.35 }}>
              Intent · site · item · quantity must all match exactly.
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13, color: C.textFaint, marginTop: 5 }}>
              README results · holdout set not reported
            </div>
          </div>
        </div>
      </div>

      {/* Phase B: closing */}
      <div style={{ position: 'absolute', inset: 0, opacity: phaseB }}>
        <AbsoluteFill style={{ transform: `scale(${1.06 - closeP * 0.04})` }}>
          <Img src={staticFile('images/shelter_door.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(24,13,28,0.82) 0%, rgba(24,13,28,0.76) 45%, rgba(18,9,22,0.94) 100%)' }} />
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(212,115,212,0.16) 0%, transparent 58%)' }} />

        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: '30px 120px 150px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: closeT, transform: `translateY(${(1 - closeT) * 20}px)` }}>
            <LogoMark size={88} />
            <span style={{ fontFamily: FONT, fontSize: 82, fontWeight: 800, color: C.white, letterSpacing: '-3px', lineHeight: 1 }}>
              Blanket Run
            </span>
          </div>
          <div
            style={{
              marginTop: 26,
              textAlign: 'center',
              fontFamily: FONT,
              fontSize: 36,
              fontWeight: 650,
              color: C.white,
              lineHeight: 1.3,
              letterSpacing: '-0.6px',
              maxWidth: 1400,
              opacity: closeT,
              transform: `translateY(${(1 - closeT) * 18}px)`,
              textShadow: '0 8px 34px rgba(0,0,0,0.5)',
            }}
          >
            When a shelter's needs change on a cold night,
            <br />
            the delivery plan adjusts and nothing is promised twice.
          </div>
          <div
            style={{
              marginTop: 26,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '13px 24px',
              borderRadius: 16,
              background: 'rgba(219,39,119,0.2)',
              border: '1px solid rgba(244,114,182,0.55)',
              boxShadow: '0 16px 44px rgba(0,0,0,0.35)',
              opacity: closeT,
              transform: `translateY(${(1 - closeT) * 14}px)`,
            }}
          >
            <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, letterSpacing: '1.8px', color: C.pinkSoft, textTransform: 'uppercase' }}>Live app</span>
            <span style={{ fontFamily: MONO, fontSize: 25, fontWeight: 700, color: C.white }}>https://main.d2n06frn843j2w.amplifyapp.com</span>
          </div>
          <div
            style={{
              marginTop: 24,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: closeT,
            }}
          >
            {['Winter Hacks 2026', 'NIT Raipur NSS', 'Built on AWS'].map((chip) => (
              <span
                key={chip}
                style={{
                  fontFamily: FONT,
                  fontSize: 17,
                  fontWeight: 700,
                  color: C.pinkSoft,
                  padding: '9px 18px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(244,114,182,0.3)',
                }}
              >
                {chip}
              </span>
            ))}
          </div>
        </AbsoluteFill>
      </div>
    </AbsoluteFill>
  );
};
