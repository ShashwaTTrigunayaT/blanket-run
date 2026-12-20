import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import timing from '../timing.json';
import captionsData from '../captions.json';
import { FONT } from '../theme';

type Cue = { start: number; end: number; text: string; sub?: string };
const CAPTIONS = captionsData as unknown as Record<string, Cue[]>;

export const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  for (const scene of timing.scenes) {
    if (t < scene.start || t >= scene.start + scene.duration) continue;
    const cues = CAPTIONS[scene.id] || [];
    const local = t - scene.start;
    const cue = cues.find((c) => local >= c.start && local < c.end);
    if (!cue) return null;

    return (
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: 16,
          zIndex: 100,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            maxWidth: cue.sub ? 1680 : 1580,
            padding: '10px 28px',
            background: 'rgba(14,7,18,0.88)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 16,
            boxShadow: '0 12px 34px rgba(0,0,0,0.45)',
            textAlign: 'center',
            fontFamily: FONT,
          }}
        >
          <div
            style={{
              fontSize: cue.sub ? 28 : 31,
              fontWeight: 650,
              lineHeight: 1.3,
              color: '#FFFFFF',
              letterSpacing: '0.1px',
              whiteSpace: 'pre-wrap',
            }}
          >
            {cue.text}
          </div>
          {cue.sub && (
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                lineHeight: 1.3,
                color: 'rgba(255,255,255,0.82)',
                marginTop: 3,
              }}
            >
              {cue.sub}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }
  return null;
};
