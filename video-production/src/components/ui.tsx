import React, { CSSProperties, ReactNode } from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { C, FONT } from '../theme';

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const clampInterp = (
  frame: number,
  input: [number, number],
  output: [number, number],
  easing: (t: number) => number = EASE
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

export const LogoMark: React.FC<{ size?: number }> = ({ size = 58 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background: 'linear-gradient(135deg, #F472B6 0%, #BE185D 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 10px 30px rgba(190,24,93,0.45)',
      flexShrink: 0,
    }}
  >
    {/* Official Material Symbols Outlined icon used by the Blanket Run app: volunteer_activism */}
    <svg width={size * 0.66} height={size * 0.66} viewBox="0 -960 960 960" fill="none">
      <path
        d="M640-440 474-602q-31-30-52.5-66.5T400-748q0-55 38.5-93.5T532-880q32 0 60 13.5t48 36.5q20-23 48-36.5t60-13.5q55 0 93.5 38.5T880-748q0 43-21 79.5T807-602L640-440Zm0-112 109-107q19-19 35-40.5t16-48.5q0-22-15-37t-37-15q-14 0-26.5 5.5T700-778l-60 72-60-72q-9-11-21.5-16.5T532-800q-22 0-37 15t-15 37q0 27 16 48.5t35 40.5l109 107ZM280-220l278 76 238-74q-5-9-14.5-15.5T760-240H558q-27 0-43-2t-33-8l-93-31 22-78 81 27q17 5 40 8t68 4q0-11-6.5-21T578-354l-234-86h-64v220ZM40-80v-440h304q7 0 14 1.5t13 3.5l235 87q33 12 53.5 42t20.5 66h80q50 0 85 33t35 87v40L560-60l-280-78v58H40Zm80-80h80v-280h-80v280Zm520-546Z"
        fill="white"
      />
    </svg>
  </div>
);

export const Brand: React.FC<{ size?: number; fontSize?: number; light?: boolean }> = ({
  size = 40,
  fontSize = 26,
  light = true,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <LogoMark size={size} />
    <span
      style={{
        fontFamily: FONT,
        fontSize,
        fontWeight: 800,
        letterSpacing: '-0.5px',
        color: light ? C.white : C.plum,
      }}
    >
      Blanket Run
    </span>
  </div>
);

export const TopBar: React.FC<{ light?: boolean }> = ({ light = true }) => (
  <div
    style={{
      position: 'absolute',
      top: 38,
      left: 72,
      right: 72,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 30,
    }}
  >
    <Brand size={38} fontSize={24} light={light} />
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '9px 18px',
        borderRadius: 99,
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.14)',
        color: C.textDim,
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: '0.5px',
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 99, background: C.pinkLight }} />
      Winter Hacks 2026 · NIT Raipur NSS
    </div>
  </div>
);

export const Kicker: React.FC<{ children: ReactNode; color?: string }> = ({ children, color = C.pinkLight }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      fontFamily: FONT,
      fontSize: 16,
      fontWeight: 700,
      letterSpacing: '3.2px',
      textTransform: 'uppercase',
      color,
    }}
  >
    <span style={{ width: 26, height: 2, background: color, borderRadius: 2 }} />
    {children}
  </div>
);

export const Reveal: React.FC<{
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ delay = 0, duration = 20, y = 24, x = 0, style, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE,
  });
  return (
    <div
      style={{
        opacity: p,
        transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const SceneFade: React.FC<{ durationInFrames: number; children: ReactNode }> = ({
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 11, durationInFrames - 12, durationInFrames - 1],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const Bg: React.FC<{ tintA?: string; tintB?: string }> = ({
  tintA = 'rgba(212,115,212,0.20)',
  tintB = 'rgba(219,39,119,0.16)',
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 84% 8%, ${tintA}, transparent 44%), radial-gradient(circle at 6% 94%, ${tintB}, transparent 48%), linear-gradient(155deg, #190D1D 0%, #25112B 55%, #180D1C 100%)`,
    }}
  />
);

export const Snow: React.FC<{ count?: number; opacity?: number }> = ({ count = 34, opacity = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const flakes = Array.from({ length: count }).map((_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const seed2 = ((i + 7) * 4093 + 12345) % 99991;
    const r2 = seed2 / 99991;
    const size = 2 + r * 3.2;
    const x = r2 * 1920 + Math.sin(t * (0.35 + r2 * 0.5) + r * 6) * 36;
    const y = ((r * 1080 + t * (16 + r2 * 25)) % 1140) - 30;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: size,
          height: size,
          borderRadius: '50%',
          background: 'white',
          opacity: (0.12 + r * 0.3) * opacity,
          filter: 'blur(0.4px)',
        }}
      />
    );
  });
  return <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>{flakes}</AbsoluteFill>;
};

export const SceneTitle: React.FC<{
  kicker: string;
  title: string;
  sub?: string;
  delay?: number;
  compact?: boolean;
}> = ({ kicker, title, sub, delay = 0, compact = false }) => (
  <div style={{ position: 'absolute', top: compact ? 106 : 118, left: 80, right: 80, zIndex: 10 }}>
    <Reveal delay={delay} y={16}>
      <Kicker>{kicker}</Kicker>
    </Reveal>
    <Reveal delay={delay + 5} y={20}>
      <h2
        style={{
          fontFamily: FONT,
          fontSize: compact ? 48 : 58,
          fontWeight: 800,
          color: C.white,
          margin: '12px 0 0',
          letterSpacing: '-1.6px',
          lineHeight: 1.05,
        }}
      >
        {title}
      </h2>
    </Reveal>
    {sub && (
      <Reveal delay={delay + 11} y={16}>
        <p
          style={{
            fontFamily: FONT,
            fontSize: 22,
            color: C.textDim,
            margin: '10px 0 0',
            lineHeight: 1.35,
          }}
        >
          {sub}
        </p>
      </Reveal>
    )}
  </div>
);

export const ImageBg: React.FC<{
  src: string;
  overlay?: string;
  scale?: number;
  objectPosition?: string;
  style?: CSSProperties;
}> = ({ src, overlay, scale = 1.04, objectPosition = 'center', style }) => (
  <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition,
        transform: `scale(${scale})`,
      }}
    />
    {overlay && <AbsoluteFill style={{ background: overlay }} />}
  </AbsoluteFill>
);

export const Cursor: React.FC<{
  x: number;
  y: number;
  label?: string;
  color?: string;
  clicked?: boolean;
  opacity?: number;
  size?: number;
  labelPos?: 'below' | 'above';
}> = ({ x, y, label, color = C.pink, clicked = false, opacity = 1, size = 34, labelPos = 'below' }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      zIndex: 50,
      opacity,
      display: 'flex',
      alignItems: 'flex-start',
      gap: 4,
      pointerEvents: 'none',
    }}
  >
    <div style={{ position: 'relative' }}>
      {clicked && (
        <div
          style={{
            position: 'absolute',
            left: -12,
            top: -12,
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: `3px solid ${color}`,
            opacity: 0.7,
          }}
        />
      )}
      <svg width={size} height={size * 1.15} viewBox="0 0 24 28">
        <path
          d="M3 2 L3 22 L9.3 16.4 L13.2 25 L16.4 23.6 L12.5 15.2 L20.4 14.6 Z"
          fill={color}
          stroke="white"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    {label && (
      <span
        style={{
          marginTop: labelPos === 'above' ? -size * 0.5 : size * 0.95,
          marginLeft: labelPos === 'above' ? size * 0.55 : -6,
          padding: '7px 14px',
          borderRadius: 10,
          background: color,
          color: 'white',
          fontFamily: FONT,
          fontSize: 19,
          fontWeight: 700,
          whiteSpace: 'nowrap',
          boxShadow: '0 8px 22px rgba(0,0,0,0.35)',
        }}
      >
        {label}
      </span>
    )}
  </div>
);
