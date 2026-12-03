// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { parseMachine } from '@turin/core';
import { BootSequence } from './BootSequence';
import { presets } from './useMachineSession';

afterEach(cleanup);

const machine = parseMachine(presets['binary-increment']);

describe('BootSequence', () => {
  it('presents the loaded machine and can be skipped without stepping it', () => {
    const onComplete = vi.fn();
    render(<BootSequence machine={machine} input="1011" head={0} onComplete={onComplete} />);

    expect(screen.getByRole('dialog')).toHaveTextContent('No computation has started.');
    expect(screen.getByRole('button', { name: 'Skip startup / Esc' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip startup / Esc' }));

    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('supports Escape as a startup cancel action', () => {
    const onComplete = vi.fn();
    render(<BootSequence machine={machine} input="1011" head={0} onComplete={onComplete} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onComplete).toHaveBeenCalledOnce();
  });
});
