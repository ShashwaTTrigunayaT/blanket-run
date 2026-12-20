import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bg, Reveal, SceneTitle, TopBar } from '../components/ui';
import { BrowserFrame } from '../components/BrowserFrame';
import { C, FONT } from '../theme';

const SHOTS = [
  { file: 'recordings/02_tonight_top.png', label: 'Tonight', sub: 'the night plan at a glance', callout: 'Live plan: 39 available · 55 needed · 16 unmet', start: 0.0, end: 1.15, fx: 0.5, fy: 0.3, z: 1.1 },
  { file: 'recordings/03_board_top.png', label: 'Board', sub: 'pickup lines, claims and teams', callout: 'Claim, assign and share GPS', start: 1.15, end: 2.35, fx: 0.5, fy: 0.42, z: 1.06 },
  { file: 'recordings/07_stock_top.png', label: 'Stock', sub: 'available items by collection point', callout: 'Expired food is excluded from the plan', start: 2.35, end: 3.45, fx: 0.42, fy: 0.55, z: 1.09 },
  { file: 'recordings/08_needs_top.png', label: 'Needs', sub: 'urgency, waiting time and quantities', callout: 'Priority = urgency + waiting time', start: 3.45, end: 4.55, fx: 0.42, fy: 0.52, z: 1.09 },
  { file: 'recordings/04_inbox_top.png', label: 'Inbox', sub: 'voice, message and photo drafts', callout: 'Voice, Hinglish and photo drafts', start: 4.55, end: 5.75, fx: 0.55, fy: 0.55, z: 1.08 },
  { file: 'recordings/09_places_top.png', label: 'Places', sub: 'shelters, collection points and spots', callout: 'Shelters, collection points and street spots', start: 5.75, end: 6.75, fx: 0.45, fy: 0.5, z: 1.06 },
  { file: 'recordings/06_reports_top.png', label: 'Reports', sub: 'new street spots spotted by volunteers', callout: 'Volunteers flag new spots on the street', start: 6.75, end: 7.75, fx: 0.45, fy: 0.5, z: 1.06 },
  { file: 'recordings/10_visits_top.png', label: 'Visits', sub: 'scheduled shelter rounds', callout: 'Scheduled shelter rounds', start: 7.75, end: 8.65, fx: 0.45, fy: 0.5, z: 1.06 },
  { file: 'recordings/11_people_top.png', label: 'People', sub: 'roles, roster and delivery history', callout: 'Roles, roster and delivery history', start: 8.65, end: 9.65, fx: 0.45, fy: 0.42, z: 1.08 },
  { file: 'recordings/12_updates_top.png', label: 'Updates', sub: 'live timeline of claims and alerts', callout: 'Claims, replans and escalation alerts', start: 9.65, end: 10.95, fx: 0.5, fy: 0.36, z: 1.08 },
];

const FADE = 0.18;

export const Scene03ProductReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg />
      <TopBar />
      <SceneTitle kicker="Introducing Blanket Run" title="One intelligent system for a cold night." delay={2} compact />

      {/* Active page label + callout */}
      <div style={{ position: 'absolute', top: 114, right: 80, zIndex: 20 }}>
        {SHOTS.map((s, i) => {
          const o = interpolate(t, [s.start, s.start + FADE, s.end - FADE, s.end], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          if (o <= 0) return null;
          return (
            <div
              key={s.file}
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                opacity: o,
                transform: `translateY(${(1 - o) * 8}px)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 8,
                whiteSpace: 'nowrap',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '9px 18px',
                  borderRadius: 99,
                  background: 'rgba(219,39,119,0.18)',
                  border: '1px solid rgba(244,114,182,0.4)',
                }}
              >
                <span style={{ fontFamily: FONT, fontSize: 14, fontWeight: 700, color: C.pinkLight, letterSpacing: '1.5px' }}>
                  {String(i + 1).padStart(2, '0')}/10
                </span>
                <span style={{ fontFamily: FONT, fontSize: 20, fontWeight: 750, color: C.white }}>{s.label}</span>
                <span style={{ fontFamily: FONT, fontSize: 17, color: C.textDim }}>· {s.sub}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '7px 15px',
                  borderRadius: 12,
                  background: 'rgba(14,7,18,0.86)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: 99, background: C.pinkLight }} />
                <span style={{ fontFamily: FONT, fontSize: 17, fontWeight: 650, color: C.pinkSoft }}>{s.callout}</span>
              </div>
            </div>
          );
        })}
      </div>

      <Reveal delay={8} y={8} style={{ position: 'absolute', left: 80, top: 196 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: C.green }} />
          <span style={{ fontFamily: FONT, fontSize: 14, color: C.textFaint, fontWeight: 500 }}>
            Actual deployed app · coordinator workspace · 10 views in one shared system
          </span>
        </div>
      </Reveal>

      <div style={{ position: 'absolute', top: 226, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        {SHOTS.map((s) => {
          const o = interpolate(t, [s.start, s.start + FADE, s.end - FADE, s.end], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          if (o <= 0) return null;
          const local = (t - s.start) / (s.end - s.start);
          const zoom = 1 + (s.z - 1) * (0.35 + local * 0.65);
          return (
            <div
              key={s.file}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                opacity: o,
                transform: `translateY(${(1 - o) * 14}px) scale(${0.985 + o * 0.015})`,
              }}
            >
              <BrowserFrame
                file={s.file}
                width={1040}
                srcWidth={1440}
                srcHeight={900}
                zoom={zoom}
                focusX={s.fx}
                focusY={s.fy}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
