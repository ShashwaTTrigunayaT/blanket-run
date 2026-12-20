import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brand, EASE, LogoMark, Snow } from '../components/ui';
import { C, FONT } from '../theme';

export const Scene01Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;

  const imgScale = interpolate(t, [0, dur], [1.14, 1.0], { extrapolateRight: 'clamp' });
  const dim = interpolate(t, [0, 1.5, 5.6, 7.0], [0.35, 0.46, 0.6, 0.83], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const blur = interpolate(t, [5.6, 7.2], [0, 3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const line1 = interpolate(t, [1.5, 2.2, 4.2, 4.8], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const line2 = interpolate(t, [4.6, 5.3, 6.1, 6.7], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineY = (t0: number) => interpolate(t, [t0, t0 + 5], [22, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const logoP = interpolate(t, [6.6, 7.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  const taglineP = interpolate(t, [7.7, 8.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${imgScale})`, filter: `blur(${blur}px)` }}>
        <Img
          src={staticFile('images/signin_hero.jpg')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(24,13,28,${dim - 0.18}) 0%, rgba(24,13,28,${dim}) 55%, rgba(24,13,28,${Math.min(0.96, dim + 0.12)}) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(15,7,18,0.62) 100%)',
        }}
      />
      <Snow count={38} opacity={0.55} />

      {/* Opening lines */}
      <div style={{ position: 'absolute', left: 112, bottom: 208, maxWidth: 1200 }}>
        <div
          style={{
            opacity: line1,
            transform: `translateY(${lineY(1.5)}px)`,
            fontFamily: FONT,
            fontSize: 66,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-2px',
            color: C.white,
            textShadow: '0 8px 40px rgba(0,0,0,0.55)',
          }}
        >
          A cold winter night.
        </div>
        <div
          style={{
            opacity: line2,
            transform: `translateY(${lineY(4.6)}px)`,
            fontFamily: FONT,
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: '-1.6px',
            color: C.pinkSoft,
            textShadow: '0 8px 40px rgba(0,0,0,0.55)',
            marginTop: 6,
          }}
        >
          A blanket can mean warmth.
        </div>
      </div>

      {/* Logo reveal */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          opacity: logoP,
          transform: `scale(${0.93 + logoP * 0.07})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 760,
            height: 760,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212,115,212,0.20), transparent 66%)',
          }}
        />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <LogoMark size={108} />
          <div
            style={{
              fontFamily: FONT,
              fontSize: 98,
              fontWeight: 800,
              letterSpacing: '-3.5px',
              color: C.white,
              marginTop: 26,
              lineHeight: 1,
            }}
          >
            Blanket Run
          </div>
          <div
            style={{
              opacity: taglineP,
              transform: `translateY(${(1 - taglineP) * 18}px)`,
              marginTop: 24,
              fontFamily: FONT,
              fontSize: 34,
              fontWeight: 500,
              letterSpacing: '-0.3px',
              color: C.mauveLight,
            }}
          >
            When needs change, relief adapts.
          </div>
          <div
            style={{
              opacity: taglineP * 0.85,
              marginTop: 34,
              display: 'flex',
              gap: 12,
              fontFamily: FONT,
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)',
            }}
          >
            <span>Winter Hacks 2026</span>
            <span style={{ color: C.pinkLight }}>·</span>
            <span>Intelligent Winter Relief</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
