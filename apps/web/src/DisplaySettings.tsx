import { SoundPreview } from './SoundPreview';
import { crtControls, crtOptions, defaultDisplay, defaultTuning, MAX_CRT_INTENSITY, type DisplayPreferences, type Display } from './displayPreferences';
import { themes, type Theme } from './useMachineSession';

export function DisplaySettings({ preferences, onChange, onBack }: {
  preferences: DisplayPreferences;
  onChange: (next: DisplayPreferences) => void;
  onBack: () => void;
}) {
  const { mode, intensity, theme, tuning } = preferences;
  const effective = crtOptions(preferences);
  return <div className="wb-page wb-display-settings">
    <h2>Display</h2>
    <p>Adjust the phosphor display. Changes apply immediately and are saved on this device.</p>
    <label>Display mode <select aria-label="Display mode" value={mode} onChange={e => onChange({...preferences, mode: e.target.value as Display})}>
      <option value="authentic">Authentic CRT</option><option value="clean">Clean CRT</option><option value="digital">Digital</option>
    </select></label>
    <div className="wb-intensity" data-crt-protect>
      <label htmlFor="crt-intensity">CRT intensity <output>{mode === 'digital' ? 0 : intensity}%</output></label>
      <input id="crt-intensity" aria-label="CRT intensity" type="range" min={0} max={MAX_CRT_INTENSITY} step={1} value={mode === 'digital' ? 0 : intensity} disabled={mode === 'digital'} onChange={e => onChange({...preferences, intensity: Number(e.target.value)})}/>
      <div className="wb-range-labels"><span>0 / Off</span><span>100 / Full profile</span></div>
      <p>Overall strength of the active CRT profile.</p>
    </div>
    <label>Phosphor palette <select aria-label="Hardware theme" value={theme} onChange={e => onChange({...preferences, theme: e.target.value as Theme})}>{themes.map(t => <option key={t.key} value={t.key}>{t.name}</option>)}</select></label>
    <details className="wb-advanced-crt" data-crt-protect>
      <summary>Advanced CRT <span>Individual parameters</span></summary>
      <p>Customize Authentic CRT independently. Values below describe the full profile; the master intensity scales the visible effect. Clean CRT retains its readable preset, and Digital bypasses the filter.</p>
      {mode !== 'authentic' && <p role="status">Choose Authentic CRT to edit and preview your custom profile.</p>}
      <div className="wb-crt-grid">
        {crtControls.map(control => {
          const id = `crt-${control.key}`;
          const unit = control.key === 'scanlineSpacing' ? ' px' : control.key === 'grainFPS' ? ' fps' : '';
          const digits = control.step === 1 ? 0 : control.step === .005 ? 3 : 2;
          return <div className="wb-crt-control" key={control.key}>
            <label htmlFor={id}>{control.label}<output htmlFor={id}>{tuning[control.key].toFixed(digits)}{unit}</output></label>
            <input id={id} type="range" min={control.min} max={control.max} step={control.step} value={tuning[control.key]} disabled={mode !== 'authentic'} aria-describedby={`${id}-hint`} onChange={e => onChange({...preferences, tuning: {...tuning, [control.key]: Number(e.target.value)}})}/>
            <small id={`${id}-hint`}>{control.help}{mode === 'authentic' && <span className="wb-effective"> Applied: {Number(effective[control.key]).toFixed(control.step === 1 ? 0 : 3)}{unit}</span>}</small>
          </div>;
        })}
      </div>
      <button onClick={() => onChange({...preferences, tuning: defaultTuning()})}>Reset advanced CRT</button>
    </details>
    <SoundPreview/>
    <div className="wb-display-actions"><button onClick={() => onChange({...defaultDisplay, tuning: defaultTuning()})}>Restore display defaults</button><button onClick={onBack}>Back to machine</button></div>
  </div>;
}
