import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChemistryProject, projectLevels, projectCategories } from '@/data/chemistryProjects';
import { getActivity } from '@/activities/catalog';
import { labels } from '@/activities/i18n';
import { activityPath } from '@/activities/rules';
import { readSafety } from '@/activities/safety';
import { Clock, Shield, Play, Beaker } from 'lucide-react';
interface ProjectDetailModalProps {project:ChemistryProject|null;onClose:()=>void;}
const ProjectDetailModal:React.FC<ProjectDetailModalProps>=({project,onClose})=>{
 const {tx}=useLanguage();const {user}=useAuth();if(!project)return null;const a=getActivity(`project:${project.id}`)!;const l=(v:{en:string;am:string;or:string})=>tx(v.am,v.en,v.or);const verified=user&&readSafety(user.id,a.key)>Date.now();
 return <Dialog open={!!project} onOpenChange={()=>onClose()}><DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto"><DialogHeader><p className="text-xs text-muted-foreground uppercase tracking-widest">{l(a.environment)}</p><DialogTitle className="text-2xl">{l(a.title)}</DialogTitle><DialogDescription>{l(a.description)}</DialogDescription></DialogHeader><div className="flex flex-wrap gap-2"><Badge variant="secondary">{l(projectCategories[project.category])}</Badge><Badge variant="outline">{l(projectLevels[project.level])}</Badge><Badge variant="outline"><Clock className="w-3 h-3 mr-1"/>{project.duration}</Badge><Badge variant="outline"><Shield className="w-3 h-3 mr-1"/>{tx('ደህንነት','Safety','Nageenya')}</Badge></div><section className="rounded-xl bg-muted/30 p-4 space-y-3"><h3 className="font-semibold flex gap-2"><Beaker className="w-5 h-5"/>{l(labels.objects)}</h3><div className="flex flex-wrap gap-2">{a.objects.map(o=><Badge key={o.id} variant="outline">{l(o.name)}</Badge>)}</div><p className="text-sm text-muted-foreground leading-relaxed">{l(a.explanation)}</p></section><p className="text-sm text-warning rounded-xl border border-warning/30 p-4">{l(a.limitation)}</p><Button asChild size="lg" className="w-full"><Link to={verified?activityPath(a.key):`/safety?activity=${encodeURIComponent(a.key)}`}><Play className="h-4 w-4 mr-2"/>{l(labels.continue)}</Link></Button></DialogContent></Dialog>;
};
export default ProjectDetailModal;
