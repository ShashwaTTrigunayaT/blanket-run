import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BrowserFrame } from '../components/BrowserFrame.jsx';
import { TitleCard } from '../components/TitleCard.jsx';

const BG = {
  background: 'linear-gradient(160deg, #0B1324 0%, #14213D 60%, #1B2B4B 100%)',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const Scene1Opening = () => {
  const frame = useCurrentFrame();
  const snow = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 83) % 1920,
    y: ((i * 97 + frame * (1.2 + (i % 3))) % 1120) - 20,
    r: 1.8 + (i % 2.5),
  }));
  return (
    <AbsoluteFill style={BG}>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.4 }}>
        {snow.map((s, idx) => <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#E2E8F0" />)}
      </svg>
      <TitleCard
        badge="Amazon Winter Hacks 2026"
        title="Blanket Run"
        subtitle="When needs change, relief adapts."
      />
    </AbsoluteFill>
  );
};

export const Scene2Problem = () => (
  <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 36, padding: 80 }}>
    <TitleCard
      badge="The Coordination Challenge"
      title="Collecting donations is only half the problem."
      subtitle="On a cold night, shelter requirements shift, perishable food expires, and scarce resources risk conflicting claims."
    />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, width: 1320 }}>
      {[
        ['Changing Needs', 'Shelters fill up unexpectedly'],
        ['Limited Stock', 'Not enough for every request'],
        ['Conflicting Claims', 'Two volunteers claim the same pickup'],
        ['Uncoordinated Drops', 'No live visibility across teams'],
      ].map(([h, s]) => (
        <div key={h} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 14, padding: 24 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#FF944D' }}>{h}</div>
          <div style={{ fontSize: 16, color: '#CBD5E1', marginTop: 8 }}>{s}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const Scene3ProductReveal = () => {
  const frame = useCurrentFrame();
  const scrollY = interpolate(frame, [0, 450], [0, -240], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={BG}>
      <BrowserFrame>
        <Img src={staticFile('recordings/02_tonight_full.png')} style={{ width: '100%', transform: `translateY(${scrollY}px)` }} />
      </BrowserFrame>
    </AbsoluteFill>
  );
};

export const Scene4Allocation = () => {
  const frame = useCurrentFrame();
  const showNeeds = frame > 360;
  return (
    <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {['Priority Score', 'People > Animals', 'Distance', 'Waiting Bonus (+2)', 'Expired Food Excluded'].map((tag) => (
          <span key={tag} style={{ padding: '8px 16px', borderRadius: 999, background: 'rgba(217,87,11,0.2)', border: '1px solid #D9570B', color: '#FF944D', fontWeight: 700, fontSize: 15 }}>
            {tag}
          </span>
        ))}
      </div>
      <BrowserFrame zoom={0.92}>
        <Img src={staticFile(showNeeds ? 'recordings/08_needs_top.png' : 'recordings/02_tonight_top.png')} style={{ width: '100%' }} />
      </BrowserFrame>
    </AbsoluteFill>
  );
};

export const Scene5Reliability = () => {
  const frame = useCurrentFrame();
  const step = frame < 375 ? 0 : 1;
  return (
    <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {['Atomic Transaction', '409 Conflict Rejected', 'No Double-Booking', 'WebSocket Live Replan'].map((c) => (
          <span key={c} style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(16,185,129,0.18)', border: '1px solid #10B981', color: '#6EE7B7', fontWeight: 700, fontSize: 15 }}>
            {c}
          </span>
        ))}
      </div>
      <BrowserFrame zoom={0.92}>
        <Img src={staticFile(step === 0 ? 'recordings/03_board_top.png' : 'recordings/03_board_scroll.png')} style={{ width: '100%' }} />
      </BrowserFrame>
    </AbsoluteFill>
  );
};

export const Scene6AIIntake = () => {
  const frame = useCurrentFrame();
  const showPhoto = frame > 300;
  return (
    <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 20 }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#FF944D' }}>From voice and images to structured information</div>
      <BrowserFrame zoom={0.92}>
        <Img src={staticFile(showPhoto ? 'recordings/07_stock_top.png' : 'recordings/04_inbox_top.png')} style={{ width: '100%' }} />
      </BrowserFrame>
    </AbsoluteFill>
  );
};

export const Scene7Tracking = () => (
  <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 20 }}>
    <div style={{ display: 'flex', gap: 16 }}>
      {['Cold-Night Boost (<= 10°C)', 'Consent-Based GPS', 'Live Scooter Route & ETA'].map((t) => (
        <span key={t} style={{ padding: '8px 16px', borderRadius: 999, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 15 }}>
          {t}
        </span>
      ))}
    </div>
    <BrowserFrame zoom={0.92}>
      <Img src={staticFile('recordings/05_live_top.png')} style={{ width: '100%' }} />
    </BrowserFrame>
  </AbsoluteFill>
);

export const Scene8Automation = () => (
  <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 32, padding: 80 }}>
    <TitleCard
      badge="Automation & Security (Levels 6–13)"
      title="Operational Reliability End-to-End"
      subtitle="Stale-claim auto-release, waiting-time priority (+2), Cognito & Cedar RBAC, Step Functions escalation, and Polly Hindi confirmations."
    />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, width: 1320 }}>
      {[
        ['Auto-Release', 'EventBridge 1-min claim timeout'],
        ['Cedar RBAC', 'Coordinator · Volunteer · Shelter'],
        ['Escalation', 'Step Functions remind → alert'],
        ['Polly hi-IN', 'Spoken shelter confirmations'],
      ].map(([t, s]) => (
        <div key={t} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 14, padding: 24 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#FF944D' }}>{t}</div>
          <div style={{ fontSize: 16, color: '#CBD5E1', marginTop: 8 }}>{s}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const Scene9Architecture = () => (
  <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 32, padding: 80 }}>
    <TitleCard
      badge="AWS Serverless Architecture"
      title="14 Implemented Levels on AWS"
      subtitle="Amplify · API Gateway (HTTP + WebSocket) · 7 Lambdas + DepsLayer · 12 DynamoDB Tables + Streams · EventBridge · Step Functions · S3 · Cognito & Verified Permissions · Transcribe · Bedrock · Polly"
    />
  </AbsoluteFill>
);

export const Scene10Proof = () => (
  <AbsoluteFill style={{ ...BG, flexDirection: 'column', gap: 36, padding: 80 }}>
    <TitleCard
      badge="50 Simultaneous Claims · Live Stress Test & Unit Suite"
      title="Proven Under Concurrency"
      subtitle="When a shelter's needs change on a cold night, the delivery plan adjusts and nothing is promised twice."
    />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, width: 1360 }}>
      {[
        ['1', 'Successful Claim (200 OK)', '#10B981'],
        ['35', 'Rejected (409 Conflict)', '#FF944D'],
        ['14', '503 (Free-Tier Cap)', '#94A3B8'],
        ['0', 'Overbooked / 500 Errors', '#6EE7B7'],
        ['14 / 14', 'Unit Tests Passed', '#10B981'],
      ].map(([v, l, c]) => (
        <div key={l} style={{ background: 'rgba(255,255,255,0.08)', border: `2px solid ${c}`, borderRadius: 14, padding: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: c }}>{v}</div>
          <div style={{ fontSize: 15, color: '#CBD5E1', marginTop: 6 }}>{l}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
