// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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

  it('creates states and transitions in EDIT, then runs the edited machine', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /EDIT/ }));
    await user.click(screen.getByRole('button', { name: 'Add state' }));
    expect(screen.getByRole('textbox', { name: 'State identifier' })).toHaveValue('q0');
    await user.click(screen.getByRole('button', { name: 'Set initial' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Transition destination' }), 'accept');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Transition read' }), '1');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Transition write' }), '1');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Transition move' }), 'S');
    await user.click(screen.getByRole('button', { name: 'Add rule' }));
    await user.click(screen.getByRole('button', { name: 'RUN' }));
    const input = screen.getByRole('textbox', { name: 'Input string' });
    await user.clear(input);
    await user.type(input, '1');
    await user.click(screen.getByRole('button', { name: 'Step' }));
    expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
    expect(screen.getByText('/1 EVENTS')).toBeInTheDocument();
  });

  it('prevents duplicate rules without corrupting the executable machine', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /EDIT/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Transition read' }), '1');
    await user.click(screen.getByRole('button', { name: 'Add rule' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/duplicate transition/i);
    expect(within(screen.getByRole('group', { name: 'Machine facts' })).getByText('6')).toBeInTheDocument();
  });

  it('renames and removes a normal state, then removes the initial state safely', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /EDIT/ }));
    expect(screen.getByRole('button', { name: 'Delete state' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Add state' }));
    const identifier = screen.getByRole('textbox', { name: 'State identifier' });
    await user.clear(identifier);
    await user.type(identifier, 'work');
    await user.click(screen.getByRole('button', { name: 'Rename state' }));
    expect(screen.getByRole('button', { name: 'Inspect work' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete state' }));
    expect(screen.queryByRole('button', { name: 'Inspect work' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete state' }));
    expect(screen.queryByRole('button', { name: 'Inspect scan' })).not.toBeInTheDocument();
    expect(screen.getByText(/reassigned initial state/i)).toBeInTheDocument();
  });

  it('loads an empty editor preset with no rules and editable states', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Preset' }), 'empty');
    expect(screen.getByRole('textbox', { name: 'Input string' })).toHaveValue('');
    expect(within(screen.getByRole('group', { name: 'Machine facts' })).getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete state' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Add state' }));
    await user.click(screen.getByRole('button', { name: 'Delete state' }));
    expect(screen.queryByRole('button', { name: 'Inspect q1' })).not.toBeInTheDocument();
  });

  it('keeps editor controls usable while input text is invalid', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Input string' });
    await user.clear(input);
    await user.type(input, '2');
    await user.click(screen.getByRole('button', { name: /EDIT/ }));
    await user.click(screen.getByRole('button', { name: 'Add state' }));
    expect(screen.getByRole('button', { name: 'Inspect q0' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'RUN' }));
    expect(screen.getByRole('button', { name: 'Step' })).toBeDisabled();
  });

  it('creates nodes by double-clicking the empty graph in edit mode', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /EDIT/ }));
    fireEvent.doubleClick(screen.getByTestId('graph-background'), { clientX: 160, clientY: 120 });
    expect(screen.getByRole('button', { name: 'Inspect q0' })).toBeInTheDocument();
  });
});
