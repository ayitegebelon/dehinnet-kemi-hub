import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useLanguage } from '@/contexts/LanguageContext';
import { labels, Localized } from './i18n';
export function ActivityAudio({script,sound,onSound}:{script:string;sound:boolean;onSound:(v:boolean)=>void}) {
 const {language,tx}=useLanguage();const l=(v:Localized)=>tx(v.am,v.en,v.or);const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);const [speaking,setSpeaking]=useState(false);const [paused,setPaused]=useState(false);const [subtitles,setSubtitles]=useState(true);const [volume,setVolume]=useState(0.35);const utterance=useRef<SpeechSynthesisUtterance>();
 useEffect(()=>{if(!('speechSynthesis' in window))return;const refresh=()=>setVoices(window.speechSynthesis.getVoices());refresh();window.speechSynthesis.addEventListener('voiceschanged',refresh);return()=>{window.speechSynthesis.removeEventListener('voiceschanged',refresh);window.speechSynthesis.cancel();};},[]);
 useEffect(()=>{if('speechSynthesis'in window)window.speechSynthesis.cancel();setSpeaking(false);setPaused(false);},[language,script]);
 const voice=voices.find(v=>v.lang.toLowerCase().split('-')[0]===(language==='or'?'om':language));
 const speak=()=>{if(!voice)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(script);u.voice=voice;u.lang=voice.lang;u.volume=volume;u.onend=()=>{setSpeaking(false);setPaused(false);};u.onerror=()=>setSpeaking(false);utterance.current=u;setSpeaking(true);setPaused(false);window.speechSynthesis.speak(u);};
 return <section className="rounded-xl border p-4 space-y-3">
 <div className="flex flex-wrap gap-2 items-center"><Button size="sm" variant="outline" disabled={!voice} onClick={speaking?()=>{window.speechSynthesis.cancel();setSpeaking(false);setPaused(false);}:speak}>{l(speaking?labels.stopVoice:labels.narration)}</Button>{speaking&&<Button size="sm" variant="outline" onClick={()=>{if(paused)window.speechSynthesis.resume();else window.speechSynthesis.pause();setPaused(!paused);}}>{l(paused?labels.resumeVoice:labels.pauseVoice)}</Button>}
 <label className="flex items-center gap-2 text-sm"><span>{l(labels.volume)}</span><input aria-label={l(labels.volume)} type="range" min="0" max="1" step="0.05" value={volume} onChange={e=>setVolume(Number(e.target.value))} className="w-24" /></label>
 <label className="flex items-center gap-2 text-sm"><Checkbox checked={sound} onCheckedChange={v=>onSound(v===true)} />{l(labels.sound)}</label><label className="flex items-center gap-2 text-sm"><Checkbox checked={subtitles} onCheckedChange={v=>setSubtitles(v===true)} />{l(labels.subtitles)}</label></div>
 {!voice&&<p className="text-xs text-muted-foreground">{l(labels.noVoice)}</p>}{subtitles&&<p className="text-sm text-muted-foreground leading-relaxed" aria-live="polite">{script}</p>}
 </section>;
}
// Quiet synthesized interface cue; no autoplay or microphone access.
let audio:AudioContext|undefined;
export function interactionSound(enabled:boolean){if(!enabled)return;try{audio??=new AudioContext();void audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();gain.gain.setValueAtTime(0.025,audio.currentTime);gain.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+0.12);osc.frequency.setValueAtTime(540,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(270,audio.currentTime+0.12);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+0.12);}catch{/* Optional sound does not block activity */}}
