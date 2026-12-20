import React, { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { FONT } from '../theme';

type BrowserFrameProps = {
  file: string;
  width: number;
  url?: string;
  zoom?: number;
  focusX?: number;
  focusY?: number;
  chrome?: boolean;
  style?: CSSProperties;
  overlay?: ReactNode;
  imgFilter?: string;
  srcWidth?: number;
  srcHeight?: number;
};

export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  file,
  width,
  url = 'main.d2n06frn843j2w.amplifyapp.com',
  zoom = 1,
  focusX = 0.5,
  focusY = 0.5,
  chrome = true,
  style,
  overlay,
  imgFilter,
  srcWidth = 1920,
  srcHeight = 1080,
}) => {
  const chromeH = chrome ? 46 : 0;
  const height = Math.round((width * srcHeight) / srcWidth);
  const scale = width / srcWidth;

  return (
    <div
      style={{
        width,
        borderRadius: 18,
        overflow: 'hidden',
        background: '#1D1322',
        border: '1px solid rgba(255,255,255,0.15)',
        boxShadow: '0 38px 90px rgba(0,0,0,0.55)',
        ...style,
      }}
    >
      {chrome && (
        <div
          style={{
            height: chromeH,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 18px',
            background: '#2B1B31',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
              <span key={c} style={{ width: 11, height: 11, borderRadius: 99, background: c, opacity: 0.92 }} />
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.68)',
                fontFamily: FONT,
                fontSize: 14,
                padding: '6px 20px',
                borderRadius: 99,
                display: 'flex',
                alignItems: 'center',
                gap: 9,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 99, background: '#4ADE80' }} />
              {url}
            </div>
          </div>
          <div style={{ width: 55 }} />
        </div>
      )}
      <div style={{ position: 'relative', width, height, overflow: 'hidden', background: '#FDF7FB' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: srcWidth,
            height: srcHeight,
            transformOrigin: 'top left',
            transform: `scale(${scale})`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: srcWidth,
              height: srcHeight,
              transformOrigin: `${focusX * 100}% ${focusY * 100}%`,
              transform: `scale(${zoom})`,
            }}
          >
            <Img
              src={staticFile(file)}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: srcWidth,
                height: srcHeight,
                objectFit: 'cover',
                display: 'block',
                filter: imgFilter,
              }}
            />
            {overlay}
          </div>
        </div>
      </div>
    </div>
  );
};

export const HighlightBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  labelPos?: 'top' | 'bottom';
  opacity?: number;
  color?: string;
  pulse?: number;
  fontSize?: number;
}> = ({ x, y, w, h, label, labelPos = 'top', opacity = 1, color = '#DB2777', pulse = 0, fontSize = 27 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity, zIndex: 30 }}>
    <div
      style={{
        position: 'absolute',
        inset: -8,
        borderRadius: 20,
        border: `4px solid ${color}`,
        boxShadow: `0 0 0 ${6 + pulse * 8}px rgba(219,39,119,${0.16 - pulse * 0.08}), 0 0 40px rgba(219,39,119,0.35)`,
        background: 'rgba(219,39,119,0.06)',
      }}
    />
    {label && (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: labelPos === 'top' ? -(fontSize + 36) : h + 20,
          background: color,
          color: 'white',
          fontFamily: FONT,
          fontSize,
          fontWeight: 700,
          padding: '9px 18px',
          borderRadius: 12,
          whiteSpace: 'nowrap',
          boxShadow: '0 10px 26px rgba(0,0,0,0.3)',
        }}
      >
        {label}
      </div>
    )}
  </div>
);
