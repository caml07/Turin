// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

afterEach(cleanup);

describe('Turin web alpha user journeys', () => {
  it('steps the actual tape and resets to the initial runtime', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('textbox', { name: 'Input string' })).toHaveValue('1011');
    await user.click(screen.getByRole('button', { name: 'Step' }));
    expect(screen.getByText('/1 EVENTS')).toBeInTheDocument();
    expect(screen.getByText('HEAD INDEX')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('/0 EVENTS')).toBeInTheDocument();
  });

  it('switches CRT theme without resetting the running tape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Step' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Hardware theme' }), 'amber');
    expect(screen.getByText('/1 EVENTS')).toBeInTheDocument();
    expect(screen.getByAltText('Wyse 120 photographed CRT frame')).toHaveAttribute('src', expect.stringContaining('amber-frame.png'));
  });

  it('blocks execution for invalid input until corrected', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Input string' });
    await user.clear(input);
    await user.type(input, '2');
    expect(screen.getByRole('alert')).toHaveTextContent('not in input alphabet');
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Step' })).toBeDisabled();
    await user.clear(input);
    await user.type(input, '10');
    expect(screen.getByRole('button', { name: 'Step' })).toBeEnabled();
  });

  it('prevents invalid Nmax from causing a step-time exception', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nmax = screen.getByRole('spinbutton', { name: 'Maximum steps' });
    await user.clear(nmax);
    expect(screen.getByRole('button', { name: 'Step' })).toBeDisabled();
    await user.type(nmax, '2');
    expect(screen.getByRole('button', { name: 'Step' })).toBeEnabled();
  });

  it('loads Busy Beaver preset and reaches accepted after six steps', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Preset' }), 'busy-beaver-2');
    expect(screen.getByRole('textbox', { name: 'Input string' })).toHaveValue('');
    for (let i = 0; i < 6; i++) await user.click(screen.getByRole('button', { name: 'Step' }));
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
    expect(screen.getByText('/6 EVENTS')).toBeInTheDocument();
  });

  it('loads unary multiplication as a third executable machine', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Preset' }), 'unary-multiplication');
    expect(screen.getByRole('textbox', { name: 'Input string' })).toHaveValue('11#111');
    expect(screen.getByRole('button', { name: 'Inspect findSeparator' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Step' }));
    expect(screen.getByText('/1 EVENTS')).toBeInTheDocument();
  });
});
