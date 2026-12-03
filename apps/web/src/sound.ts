/**
 * Sound is intentionally a boundary rather than an implementation detail of
 * the simulator. The first version ships silent, but UI events can already
 * announce stable cue names for a future Web Audio or sampled-effects layer.
 */
export type SoundCue =
  | 'startup.read'
  | 'startup.write'
  | 'startup.move'
  | 'startup.ready'
  | 'execution.step'
  | 'execution.accept'
  | 'execution.reject'
  | 'execution.error';

export interface SoundPlayer {
  play(cue: SoundCue): void;
  unlock(): Promise<boolean>;
  dispose(): void;
}

export function createSilentSoundPlayer(): SoundPlayer {
  return {
    play: () => undefined,
    unlock: async () => false,
    dispose: () => undefined,
  };
}
