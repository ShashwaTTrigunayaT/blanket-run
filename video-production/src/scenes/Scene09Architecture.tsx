import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Bg, SceneTitle, TopBar, clampInterp } from '../components/ui';
import { C, FONT, MONO } from '../theme';

type NodeProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  delay: number;
  accent?: string;
  mono?: boolean;
  titleSize?: number;
  subSize?: number;
};

const ArchNode: React.FC<NodeProps> = ({
  x,
  y,
  w,
  h,
  title,
  sub,
  delay,
  accent = 'rgba(255,255,255,0.12)',
  mono = false,
  titleSize = 19,
  subSize = 14,
}) => {
  const frame = useCurrentFrame();
  const p = clampInterp(frame, [delay, delay + 16], [0, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
        borderRadius: 14,
        background: 'rgba(24,13,28,0.72)',
        border: `1px solid ${accent}`,
        boxShadow: '0 10px 26px rgba(0,0,0,0.22)',
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 3,
        zIndex: 5,
      }}
    >
      <div
        style={{
          fontFamily: mono ? MONO : FONT,
          fontSize: titleSize,
          fontWeight: 750,
          color: C.white,
          lineHeight: 1.15,
          letterSpacing: mono ? '0.2px' : '-0.2px',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      {sub && (
        <div style={{ fontFamily: FONT, fontSize: subSize, fontWeight: 500, color: C.textDim, lineHeight: 1.25 }}>
          {sub}
        </div>
      )}
    </div>
  );
};

const GroupBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  delay: number;
}> = ({ x, y, w, h, label, delay }) => {
  const frame = useCurrentFrame();
  const p = clampInterp(frame, [delay, delay + 18], [0, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: p,
        borderRadius: 22,
        background: 'rgba(255,255,255,0.028)',
        border: '1px solid rgba(255,255,255,0.10)',
        zIndex: 2,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: 10,
          fontFamily: FONT,
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: '2px',
          textTransform: 'uppercase',
          color: 'rgba(244,114,182,0.8)',
        }}
      >
        {label}
      </div>
    </div>
  );
};

const FlowLabel: React.FC<{ x: number; y: number; text: string; delay: number }> = ({ x, y, text, delay }) => {
  const frame = useCurrentFrame();
  const p = clampInterp(frame, [delay, delay + 15], [0, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: p,
        zIndex: 8,
        padding: '3px 9px',
        borderRadius: 8,
        background: '#1D1022',
        border: '1px solid rgba(255,255,255,0.10)',
        fontFamily: FONT,
        fontSize: 13,
        fontWeight: 650,
        color: 'rgba(255,255,255,0.72)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const FLOWS: { d: string; delay: number }[] = [
  { d: 'M 310 336 L 402 336', delay: 120 },
  { d: 'M 405 418 C 365 418 365 392 314 392', delay: 132 },
  { d: 'M 645 338 L 735 318', delay: 140 },
  { d: 'M 1142 311 L 1225 332', delay: 160 },
  { d: 'M 1380 376 L 1380 393', delay: 170 },
  { d: 'M 1380 452 L 1380 467', delay: 178 },
  { d: 'M 1550 500 C 1576 500 1578 480 1578 440 L 1578 224 L 535 224 L 535 384', delay: 186 },
  { d: 'M 1600 334 C 1584 334 1584 461 1556 461 L 1166 461', delay: 200 },
  { d: 'M 1722 480 L 1722 497', delay: 212 },
  { d: 'M 950 563 L 950 698', delay: 220 },
  { d: 'M 525 465 C 525 640 300 640 300 755', delay: 230 },
  { d: 'M 1160 583 L 1224 583', delay: 176 },
];

const AUTH_PATH = 'M 190 420 C 190 640 300 640 300 755';

export const Scene09Architecture: React.FC = () => {
  const frame = useCurrentFrame();

  // Packet dots travel along the flow paths; auth pulse runs Client -> Cognito + Verified Permissions.
  const packetDots: { key: string; x: number; y: number; d: string; pct: number; opacity: number }[] = [];
  FLOWS.forEach((f, i) => {
    if (frame < f.delay + 10) return;
    [0, 1].forEach((k) => {
      const p = (((frame - f.delay) * 0.011 + k * 0.5) % 1 + 1) % 1;
      packetDots.push({
        key: `${i}-${k}`,
        x: 0,
        y: 0,
        d: f.d,
        pct: p * 100,
        opacity: Math.sin(p * Math.PI) * clampInterp(frame, [f.delay + 10, f.delay + 22], [0, 1]),
      });
    });
  });
  const authPulseP = frame > 228 ? (((frame - 228) % 72) / 72) : -1;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Bg tintA="rgba(212,115,212,0.16)" tintB="rgba(219,39,119,0.13)" />
      <TopBar />
      <SceneTitle kicker="Serverless on AWS" title="Built on managed AWS services." compact />

      {/* Groups */}
      <GroupBox x={385} y={270} w={280} h={195} label="API Gateway" delay={8} />
      <GroupBox x={740} y={245} w={420} h={318} label="AWS Lambda" delay={14} />
      <GroupBox x={1210} y={250} w={340} h={400} label="Data" delay={20} />
      <GroupBox x={1600} y={255} w={245} h={342} label="Orchestration" delay={26} />
      <GroupBox x={70} y={700} w={1760} h={170} label="Identity & AI services" delay={32} />

      {/* Client */}
      <ArchNode x={70} y={300} w={240} h={120} title="React + Tailwind" sub="AWS Amplify Hosting" delay={4} accent="rgba(233,179,233,0.4)" titleSize={21} />

      {/* API inner */}
      <ArchNode x={405} y={308} w={240} h={60} title="HTTP API" sub="REST requests" delay={10} />
      <ArchNode x={405} y={388} w={240} h={60} title="WebSocket API" sub="live push to browsers" delay={15} />

      {/* Lambdas */}
      <ArchNode x={758} y={288} w={384} h={44} title="ApiFunction" sub="writes, reads, validation" delay={20} accent="rgba(244,114,182,0.45)" titleSize={18} subSize={13} />
      <ArchNode x={758} y={340} w={384} h={44} title="Planner Lambda" sub="networkx.min_cost_flow · PLANNER_LOCK" delay={25} accent="rgba(244,114,182,0.45)" titleSize={18} subSize={13} />
      <ArchNode x={758} y={392} w={384} h={44} title="Intake Lambda" sub="Transcribe hi-IN + Bedrock / Gemini" delay={30} titleSize={18} subSize={13} />
      <ArchNode x={758} y={444} w={384} h={44} title="AutoRelease Lambda" sub="stale claims → replan" delay={35} titleSize={18} subSize={13} />
      <ArchNode x={758} y={496} w={384} h={44} title="Weather Lambda" sub="Open-Meteo · ≤ 10°C boost" delay={40} titleSize={18} subSize={13} />

      {/* Data */}
      <ArchNode x={1230} y={288} w={300} h={88} title="DynamoDB" sub="10 tables · TransactWriteItems" delay={24} accent="rgba(244,114,182,0.45)" titleSize={21} subSize={14} />
      <ArchNode x={1230} y={396} w={300} h={56} title="DynamoDB Streams" sub="table change events" delay={29} titleSize={18} subSize={13} />
      <ArchNode x={1230} y={470} w={300} h={60} title="BroadcastFunction" sub="Lambda · pushes live events" delay={34} accent="rgba(244,114,182,0.4)" titleSize={18} subSize={13} />
      <ArchNode x={1230} y={548} w={300} h={70} title="S3" sub="voice notes + donation photos" delay={39} titleSize={20} subSize={13} />

      {/* Orchestration */}
      <ArchNode x={1600} y={290} w={245} h={88} title="EventBridge" sub={'1-min stale claims\n6-hr forecast check'} delay={30} titleSize={19} subSize={13} />
      <ArchNode x={1600} y={398} w={245} h={82} title="Step Functions" sub="EscalationStateMachine" delay={35} titleSize={19} subSize={13} />
      <ArchNode x={1600} y={500} w={245} h={82} title="Escalation Lambda" sub="remind → escalate" delay={40} titleSize={18} subSize={13} />

      {/* AI & Identity */}
      <ArchNode x={108} y={760} w={440} h={86} title="Cognito + Verified Permissions" sub="JWT groups · Cedar RBAC policies" delay={46} accent="rgba(233,179,233,0.4)" titleSize={20} />
      <ArchNode x={576} y={760} w={270} h={86} title="Amazon Transcribe" sub="hi-IN voice notes" delay={51} titleSize={19} />
      <ArchNode x={876} y={760} w={270} h={86} title="Bedrock Vision" sub="donation pile photo count" delay={56} titleSize={19} />
      <ArchNode x={1176} y={760} w={270} h={86} title="Amazon Polly" sub="hi-IN spoken confirmations" delay={61} titleSize={19} />
      <ArchNode x={1476} y={760} w={270} h={86} title="Open-Meteo API" sub="cold-night forecast source" delay={66} accent="rgba(251,191,36,0.35)" titleSize={19} />

      {/* Flows */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}>
        <defs>
          <marker id="archArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="rgba(244,114,182,0.85)" />
          </marker>
        </defs>
        {FLOWS.map((f, i) => {
          const p = clampInterp(frame, [f.delay, f.delay + 20], [0, 1]);
          return (
            <path
              key={i}
              d={f.d}
              fill="none"
              stroke="rgba(244,114,182,0.72)"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="9 10"
              strokeDashoffset={-frame * 1.1}
              markerEnd="url(#archArrow)"
              opacity={p}
            />
          );
        })}
      </svg>

      {/* Moving packets + auth pulse */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
        {packetDots.map((dot) => (
          <div
            key={dot.key}
            style={{
              position: 'absolute',
              left: dot.x,
              top: dot.y,
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: '#FFE4F6',
              boxShadow: '0 0 14px 3px rgba(244,114,182,0.9)',
              offsetPath: `path("${dot.d}")`,
              offsetDistance: `${dot.pct}%`,
              offsetRotate: '0deg',
              opacity: dot.opacity,
            } as React.CSSProperties}
          />
        ))}
        {authPulseP >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 15,
              height: 15,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: '0 0 0 5px rgba(244,114,182,0.38), 0 0 26px rgba(244,114,182,0.95)',
              offsetPath: `path("${AUTH_PATH}")`,
              offsetDistance: `${authPulseP * 100}%`,
              offsetRotate: '0deg',
              opacity: clampInterp(frame, [228, 242], [0, 1]) * Math.sin(authPulseP * Math.PI),
            } as React.CSSProperties}
          />
        )}
      </div>

      {/* Flow labels */}
      <FlowLabel x={320} y={306} text="REST" delay={126} />
      <FlowLabel x={300} y={356} text="live push" delay={138} />
      <FlowLabel x={662} y={292} text="invoke" delay={146} />
      <FlowLabel x={1112} y={278} text="TransactWriteItems" delay={166} />
      <FlowLabel x={1388} y={424} text="change events" delay={176} />
      <FlowLabel x={1120} y={196} text="WS push" delay={192} />
      <FlowLabel x={1340} y={440} text="schedules" delay={206} />
      <FlowLabel x={958} y={612} text="AI calls" delay={226} />
      <FlowLabel x={328} y={604} text="JWT → Cedar check" delay={236} />
      <FlowLabel x={1176} y={556} text="files" delay={182} />

      <div style={{ position: 'absolute', left: 80, top: 884, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT, fontSize: 14, color: C.textFaint }}>
        <span style={{ width: 8, height: 8, borderRadius: 99, background: C.pinkLight }} />
        ap-southeast-2 · API Gateway v2 · 10 DynamoDB tables · architecture follows the README and backend source
      </div>
    </AbsoluteFill>
  );
};
