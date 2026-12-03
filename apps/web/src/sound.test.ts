import { describe, expect, it } from 'vitest';
import { createSilentSoundPlayer } from './sound';

describe('sound boundary', () => {
  it('is safe to use before audio is implemented', async () => {
    const player = createSilentSoundPlayer();
    expect(() => player.play('startup.read')).not.toThrow();
    expect(await player.unlock()).toBe(false);
    expect(() => player.dispose()).not.toThrow();
  });
});
