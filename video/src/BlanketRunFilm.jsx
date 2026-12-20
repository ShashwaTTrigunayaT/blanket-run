import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import {
  Scene1Opening,
  Scene2Problem,
  Scene3ProductReveal,
  Scene4Allocation,
  Scene5Reliability,
  Scene6AIIntake,
  Scene7Tracking,
  Scene8Automation,
  Scene9Architecture,
  Scene10Proof,
} from './scenes/AllScenes.jsx';

const SCENES = [
  { from: 0, dur: 360, Comp: Scene1Opening, audio: 'audio/scene_1.mp3' },
  { from: 360, dur: 480, Comp: Scene2Problem, audio: 'audio/scene_2.mp3' },
  { from: 840, dur: 450, Comp: Scene3ProductReveal, audio: 'audio/scene_3.mp3' },
  { from: 1290, dur: 750, Comp: Scene4Allocation, audio: 'audio/scene_4.mp3' },
  { from: 2040, dur: 750, Comp: Scene5Reliability, audio: 'audio/scene_5.mp3' },
  { from: 2790, dur: 600, Comp: Scene6AIIntake, audio: 'audio/scene_6.mp3' },
  { from: 3390, dur: 600, Comp: Scene7Tracking, audio: 'audio/scene_7.mp3' },
  { from: 3990, dur: 450, Comp: Scene8Automation, audio: 'audio/scene_8.mp3' },
  { from: 4440, dur: 450, Comp: Scene9Architecture, audio: 'audio/scene_9.mp3' },
  { from: 4890, dur: 510, Comp: Scene10Proof, audio: 'audio/scene_10.mp3' },
];

export const BlanketRunFilm = () => (
  <>
    {SCENES.map(({ from, dur, Comp, audio }, idx) => (
      <Sequence key={idx} from={from} durationInFrames={dur}>
        <Comp />
        <Audio src={staticFile(audio)} />
      </Sequence>
    ))}
  </>
);
