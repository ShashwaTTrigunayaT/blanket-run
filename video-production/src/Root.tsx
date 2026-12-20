import React from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from 'remotion';
import timing from './timing.json';
import { SceneFade } from './components/ui';
import { CaptionLayer } from './components/CaptionLayer';
import { Scene01Opening } from './scenes/Scene01Opening';
import { Scene02Problem } from './scenes/Scene02Problem';
import { Scene03ProductReveal } from './scenes/Scene03ProductReveal';
import { Scene04Allocation } from './scenes/Scene04Allocation';
import { Scene05Reliability } from './scenes/Scene05Reliability';
import { Scene06AIIntake } from './scenes/Scene06AIIntake';
import { Scene07Weather } from './scenes/Scene07Weather';
import { Scene08Automation } from './scenes/Scene08Automation';
import { Scene09Architecture } from './scenes/Scene09Architecture';
import { Scene10ProofClose } from './scenes/Scene10ProofClose';

const FPS = timing.fps;
const TOTAL_FRAMES = Math.round(timing.totalSeconds * FPS);

const SCENE_COMPONENTS: Record<string, React.FC> = {
  scene01: Scene01Opening,
  scene02: Scene02Problem,
  scene03: Scene03ProductReveal,
  scene04: Scene04Allocation,
  scene05: Scene05Reliability,
  scene06: Scene06AIIntake,
  scene07: Scene07Weather,
  scene08: Scene08Automation,
  scene09: Scene09Architecture,
  scene10: Scene10ProofClose,
};

type Scene08Timing = {
  start: number;
  audioStart: number;
  narration: number;
  pollyGap?: number | null;
  pollyDuration?: number;
};
const SCENE08 = timing.scenes.find((s) => s.id === 'scene08') as Scene08Timing | undefined;
const POLLY_AT =
  SCENE08 && SCENE08.pollyGap != null
    ? SCENE08.start + SCENE08.audioStart + SCENE08.narration + SCENE08.pollyGap
    : null;
const POLLY_FRAMES = SCENE08?.pollyDuration ? Math.ceil(SCENE08.pollyDuration * FPS) + 6 : 0;

const SCENE10 = timing.scenes.find((s) => s.id === 'scene10');
const CLOSING_CHIME_AT = (SCENE10?.start ?? 183.8) + 20.3;

const WHOOSHES = timing.scenes.slice(1).map((s, i) => ({
  at: Math.max(0, s.start - 0.2),
  volume: i % 2 === 0 ? 0.2 : 0.17,
}));

export const BlanketRunFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#180D1C' }}>
      {/* Music bed with fade in and fade out */}
      <Audio
        src={staticFile('audio/music_bed.wav')}
        volume={(f) => {
          const fadeIn = Math.min(1, f / (FPS * 2.5));
          const fadeOut = Math.min(1, (TOTAL_FRAMES - f) / (FPS * 3.5));
          return 0.5 * fadeIn * fadeOut;
        }}
      />
      {/* Opening winter ambience */}
      <Sequence from={0} durationInFrames={Math.round(FPS * 10.6)}>
        <Audio src={staticFile('audio/ambience_winter.wav')} volume={0.65} />
      </Sequence>
      {/* Chimes */}
      <Sequence from={Math.round(FPS * 6.4)} durationInFrames={Math.round(FPS * 1.4)}>
        <Audio src={staticFile('audio/chime.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={Math.round(FPS * CLOSING_CHIME_AT)} durationInFrames={Math.round(FPS * 1.4)}>
        <Audio src={staticFile('audio/chime.wav')} volume={0.3} />
      </Sequence>
      {/* Real recorded Amazon Polly confirmation clip inside Scene 8 */}
      {POLLY_AT !== null && POLLY_FRAMES > 0 && (
        <Sequence from={Math.round(POLLY_AT * FPS)} durationInFrames={POLLY_FRAMES}>
          <Audio src={staticFile('audio/polly_real.mp3')} volume={1} />
        </Sequence>
      )}
      {/* Scene transitions */}
      {WHOOSHES.map((w) => (
        <Sequence key={w.at} from={Math.round(w.at * FPS)} durationInFrames={Math.round(FPS * 0.9)}>
          <Audio src={staticFile('audio/whoosh.wav')} volume={w.volume} />
        </Sequence>
      ))}

      {/* Scenes + narration */}
      {timing.scenes.map((s) => {
        const Comp = SCENE_COMPONENTS[s.id];
        const from = Math.round(s.start * FPS);
        const dur = Math.round(s.duration * FPS);
        const audioFrom = from + Math.round(s.audioStart * FPS);
        if (!Comp) return null;
        return (
          <React.Fragment key={s.id}>
            <Sequence from={from} durationInFrames={dur}>
              <SceneFade durationInFrames={dur}>
                <Comp />
              </SceneFade>
            </Sequence>
            <Sequence from={audioFrom} durationInFrames={dur - Math.round(s.audioStart * FPS)}>
              <Audio src={staticFile(`audio/${s.id}.mp3`)} volume={1} />
            </Sequence>
          </React.Fragment>
        );
      })}

      {/* Burned-in subtitles, synced to narration word timings */}
      <CaptionLayer />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="BlanketRunFilm"
    component={BlanketRunFilm}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={timing.width}
    height={timing.height}
  />
);
