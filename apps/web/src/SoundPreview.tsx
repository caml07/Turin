import { useRef, useState } from 'react';
import { useMountEffect } from './hooks';

const families = [
  { key:'tape', label:'Tape movement', group:'simulation', files:[1,2,3,4].map(n=>`card-place-${n}.ogg`) },
  { key:'menu', label:'Menu feedback', group:'interface', files:[1,2,3,4,5].map(n=>`pepSound${n}.ogg`) },
  { key:'selection', label:'Machine selection', group:'interface', files:Array.from({length:8},(_,i)=>`select_00${i+1}.ogg`) },
  { key:'special', label:'Special actions', group:'simulation', files:Array.from({length:5},(_,i)=>`forceField_00${i}.ogg`) },
] as const;
type Family = typeof families[number]['key'];
type Group = typeof families[number]['group'];
type Preferences = { selected:Record<Family,string>; interface:number; simulation:number };
const storageKey = 'turin.sound-audition.v1';
function readPreferences(): Preferences {
  let raw:Partial<Preferences> = {};
  try { raw = JSON.parse(localStorage.getItem(storageKey)??'{}')??{}; } catch { /* No storage required. */ }
  const level=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):35;
  return {selected:Object.fromEntries(families.map(f=>[f.key,f.files.includes(raw.selected?.[f.key]??'')?raw.selected![f.key]:''])) as Record<Family,string>,interface:level(raw.interface),simulation:level(raw.simulation)};
}

/** An opt-in listening bench, not yet an automatic event sound mapping. */
export function SoundPreview() {
  const [prefs,setPrefs] = useState(readPreferences);
  const [status,setStatus] = useState('No sample playing.');
  const current = useRef<HTMLAudioElement|null>(null);
  function stop() { if(current.current){current.current.pause();current.current=null;} }
  useMountEffect(()=>stop);
  function update(next:Preferences) { setPrefs(next); try {localStorage.setItem(storageKey,JSON.stringify(next));} catch { /* Remains usable in memory. */ } }
  function preview(file:string,group:Group) {
    if(!file) return;
    stop();
    const audio = new Audio(`/sound-preview/${file}`);
    current.current=audio;
    audio.volume=prefs[group]/100;
    audio.onended=()=>{if(current.current===audio){current.current=null;setStatus('Preview finished.');}};
    audio.onerror=()=>{if(current.current===audio){current.current=null;setStatus('Preview unavailable. Try another sample.');}};
    setStatus(`Loading ${file}…`);
    void audio.play().then(()=>{if(current.current===audio)setStatus(`Playing ${file}.`);},()=>{if(current.current===audio){current.current=null;setStatus('Playback blocked or unavailable. Try Preview again.');}});
  }
  return <section className="wb-sound-preview" aria-labelledby="sound-audition-title" data-crt-protect>
    <h2 id="sound-audition-title">Sound audition</h2>
    <p>Listen to the original samples and save your preferred variants. Simulation remains silent until the event mapping is approved.</p>
    <div className="wb-sound-levels">{(['interface','simulation'] as const).map(group=><label key={group} htmlFor={`sound-level-${group}`}><span>{group==='interface'?'Interface preview volume':'Simulation preview volume'} <output>{prefs[group]}%</output></span><input id={`sound-level-${group}`} type="range" min="0" max="100" value={prefs[group]} onChange={e=>{stop();setStatus('Preview stopped.');update({...prefs,[group]:Number(e.target.value)});}}/></label>)}</div>
    {families.map(f=><div className="wb-sound-row" key={f.key}><label htmlFor={`sound-${f.key}`}>{f.label}<select id={`sound-${f.key}`} aria-label={f.label} value={prefs.selected[f.key]} onChange={e=>{stop();setStatus('Preview stopped.');update({...prefs,selected:{...prefs.selected,[f.key]:e.target.value}});}}><option value="">Select a sample</option>{f.files.map(file=><option key={file}>{file}</option>)}</select></label><button disabled={!prefs.selected[f.key]} aria-label={`Preview ${f.label}`} onClick={()=>preview(prefs.selected[f.key],f.group)}>Preview</button></div>)}
    <div className="wb-sound-footer"><span role="status">{status}</span><button onClick={()=>{stop();setStatus('Preview stopped.');}}>Stop preview</button></div>
    <p>Original Kenney samples, CC0. <a href="/sound-preview/manifest.json" target="_blank" rel="noreferrer">Source manifest</a>.</p>
  </section>;
}
