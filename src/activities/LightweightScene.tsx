import { useEffect, useRef } from 'react';
import { Activity } from './catalog';
import { useLanguage } from '@/contexts/LanguageContext';
import { labels } from './i18n';
export default function LightweightScene({activity,selected,onSelect,playing,replay}:{activity:Activity;selected:string;onSelect:(id:string)=>void;playing:boolean;replay:number}) {
 const {tx}=useLanguage(); const svg=useRef<SVGSVGElement>(null);
 useEffect(()=>{if(playing)svg.current?.unpauseAnimations?.();else svg.current?.pauseAnimations?.();},[playing,replay]);
 return <div className="h-full flex flex-col p-4 bg-muted/25"><p className="text-sm text-muted-foreground mb-4">{tx(labels.fallbackInfo.am,labels.fallbackInfo.en,labels.fallbackInfo.or)}</p><svg ref={svg} key={replay} viewBox="0 0 700 360" role="img" aria-label={tx(activity.environment.am,activity.environment.en,activity.environment.or)} className="w-full flex-1 min-h-0"><rect x="20" y="280" width="660" height="15" rx="6" fill="currentColor" opacity="0.25"/>{activity.objects.map((o,i)=>{const x=90+(i%3)*235,y=50+Math.floor(i/3)*125;return <g key={o.id} onClick={()=>onSelect(o.id)} className="cursor-pointer"><rect x={x-48} y={y} width="95" height="85" rx={o.kind==='soap'?16:8} fill={o.color} opacity={selected===o.id?1:0.65} stroke={selected===o.id?'#f1d38a':'#859aa5'} strokeWidth="3"/><path d={`M ${x-35} ${y+30} H ${x+35} M ${x-35} ${y+55} H ${x+35}`} stroke="#ecf1f5" opacity="0.6"/><circle cx={x} cy={y+40} r="9" fill="#e4f4f6"><animate attributeName="cy" values={`${y+20};${y+64};${y+20}`} dur="4s" repeatCount="indefinite" begin="0s"/></circle></g>;})}<path d="M 100 310 H 600" stroke={activity.accent} strokeWidth="4" strokeDasharray="8 10"/></svg></div>;
}
