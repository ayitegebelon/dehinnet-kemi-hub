import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { defaultRecipes, Recipe } from '@/data/activityRecipes';
import { getActivity, recipeActivityKey } from '@/activities/catalog';
import { labels, text, Localized } from '@/activities/i18n';
import { readSafety } from '@/activities/safety';
import { activityPath } from '@/activities/rules';
import { Search, FlaskConical, Clock, Star, Lock, Shield, Play, Beaker } from 'lucide-react';
const Recipes:React.FC=()=>{
 const {t,tx}=useLanguage();const {user,profile}=useAuth();const l=(v:Localized)=>tx(v.am,v.en,v.or);const [search,setSearch]=useState('');const [category,setCategory]=useState('all');const [selected,setSelected]=useState<Recipe|null>(null);
 const premium=profile?.subscription_tier==='premium'||profile?.subscription_tier==='institution';
 const query=useQuery({queryKey:['recipes'],queryFn:async()=>{const {data,error}=await supabase.from('recipes').select('*').order('created_at',{ascending:false});if(error)throw error;return data as Recipe[];}});
 const recipes=query.data?.length?query.data:defaultRecipes as Recipe[];
 const activity=(r:Recipe)=>getActivity(recipeActivityKey(r)||'');
 const title=(r:Recipe)=>{const a=activity(r);return a?l(a.title):tx(r.name_am,r.name_en);};const description=(r:Recipe)=>{const a=activity(r);return a?l(a.description):tx(r.description_am,r.description_en);};
 const filtered=recipes.filter(r=>(title(r).toLowerCase().includes(search.toLowerCase())||r.name_en.toLowerCase().includes(search.toLowerCase())||r.name_am.includes(search))&&(category==='all'||r.category===category));
 const cats={all:text('All','ሁሉም','Hunda'),soap:text('Soap','ሳሙና','Saamunaa'),detergent:text('Detergent','ማጠቢያ','Detergent'),cleaner:text('Cleaner','ማጽጃ','Qulqulleessaa'),cosmetic:text('Cosmetic','መዋቢያ','Miidhagina')};const a=selected?activity(selected):undefined;
 return <Layout><div className="container mx-auto px-4 py-8"><div className="flex flex-wrap justify-between items-center gap-4 mb-6"><div className="flex gap-3 items-center"><div className="rounded-xl bg-primary/15 p-3 text-primary"><FlaskConical/></div><div><h1 className="text-2xl font-bold">{t('nav.recipes')}</h1><p className="text-muted-foreground">{tx(`${recipes.length} ተفاعላዊ ሪሰፕቶችን ያስሱ`,`Explore ${recipes.length} Interactive Recipes`,`Qophii walitti hirmaannaa ${recipes.length} sakatta’i`)}</p></div></div><div className="relative w-full md:w-72"><Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground"/><Input className="pl-10" aria-label={t('periodic.search')} placeholder={t('periodic.search')} value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
 {query.isError&&<div role="alert" className="rounded-xl border border-warning p-4 mb-4"><p>{tx('የተቀመጡ ሪሰፕቶችን መጫን አልተቻለም። ዋናዎቹ አራት ሪሰፕቶች በታች ይገኛሉ።','Saved recipes could not be loaded. The four built-in recipes remain available below.','Qophii olkaa’ame fe’uun hin danda’amne. Qophiin afran bu’uuraa gadii jiru.')}</p><Button variant="outline" size="sm" onClick={()=>query.refetch()}>{l(labels.retry)}</Button></div>}
 <Tabs value={category} onValueChange={setCategory} className="mb-6"><TabsList className="flex flex-wrap h-auto">{Object.entries(cats).map(([key,v])=><TabsTrigger key={key} value={key}>{l(v)}</TabsTrigger>)}</TabsList></Tabs>
 {query.isPending?<p role="status" className="p-12 text-center">{l(labels.loading)}</p>:<div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{filtered.map(r=><Card key={r.id} className="overflow-hidden flex flex-col"><div className="h-36 bg-gradient-to-br from-primary/20 via-card to-accent/20 flex items-center justify-center"><FlaskConical className="w-14 h-14 text-primary/70"/></div><CardHeader><div className="flex gap-2 justify-between"><Badge variant="secondary">{tx('',r.difficulty==='beginner'?'Beginner':r.difficulty==='intermediate'?'Intermediate':'Advanced')}</Badge>{r.is_premium&&<Badge variant="outline"><Lock className="w-3 h-3 mr-1"/>{tx('ፕሪሚየም','Premium','Premium')}</Badge>}</div><CardTitle className="text-lg">{title(r)}</CardTitle></CardHeader><CardContent className="space-y-4 flex-1 flex flex-col"><p className="text-sm text-muted-foreground flex-1">{description(r)}</p><div className="flex justify-between text-sm text-muted-foreground"><span className="flex gap-1"><Clock className="w-4 h-4"/>{r.estimated_time_minutes} {tx('ደቂቃ','min','daqiiqaa')}</span><span className="flex gap-1"><Star className="w-4 h-4"/>{r.success_rate_percent}%</span></div><Button variant="outline" className="w-full" onClick={()=>setSelected(r)}>{tx('ሪሰፒ እይ','View Recipe','Qophii ilaali')}</Button></CardContent></Card>)}</div>}
 {!query.isPending&&filtered.length===0&&<p className="text-center p-12">{tx('ሪሰፒ አልተገኘም','No recipes found','Qophiin hin argamne')}</p>}
 <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">{selected&&<><DialogHeader><DialogTitle>{title(selected)}</DialogTitle><DialogDescription>{description(selected)}</DialogDescription></DialogHeader><div className="flex gap-3 flex-wrap"><Badge variant="outline"><Clock className="w-3 h-3 mr-1"/>{selected.estimated_time_minutes} {tx('ደቂቃ','min','daqiiqaa')}</Badge><Badge variant="outline">{selected.success_rate_percent}%</Badge></div>{a&&<section className="rounded-xl border p-4 space-y-3"><h3 className="font-semibold flex gap-2"><Beaker className="w-5 h-5"/>{l(labels.objects)}</h3><div className="flex flex-wrap gap-2">{a.objects.map(o=><Badge key={o.id} variant="secondary">{l(o.name)}</Badge>)}</div><p className="text-sm text-muted-foreground">{l(a.explanation)}</p></section>}<p className="text-warning text-sm flex gap-2 border border-warning/30 rounded-xl p-3"><Shield className="w-5 h-5 shrink-0"/>{l(labels.safety)}</p>{selected.is_premium&&!premium?<p>{l(labels.premium)}</p>:a?<Button asChild><Link to={user&&readSafety(user.id,a.key)>Date.now()?activityPath(a.key):`/safety?activity=${encodeURIComponent(a.key)}`}><Play className="w-4 h-4 mr-2"/>{l(labels.continue)}</Link></Button>:<p>{tx('ለዚህ ሪሰፒ የ3D ተግባር ገና የለም።','A 3D activity has not yet been prepared for this recipe.','Qophii kanaaf gochi 3D ammatti hin qophoofne.')}</p>}<Button variant="outline" onClick={()=>setSelected(null)}>{t('common.back')}</Button></>}</DialogContent></Dialog>
 </div></Layout>;
};
export default Recipes;
