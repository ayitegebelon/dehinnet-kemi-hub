import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ActivityProgress, normalizeProgress, initialProgress } from './rules';
import { readSafety, writeSafety } from './safety';
import type { Json } from '@/integrations/supabase/types';
export function useActivitySession(activityKey:string) {
 const { user }=useAuth(); const qc=useQueryClient();
 const [progress,setProgress]=useState(initialProgress); const current=useRef(progress); const [ready,setReady]=useState(false); const [saving,setSaving]=useState(false); const [saveError,setSaveError]=useState(false); const hydrated=useRef(''); const queue=useRef(Promise.resolve());
 const query=useQuery({queryKey:['virtual-activity',user?.id,activityKey],enabled:!!user, queryFn:async()=>{const {data,error}=await supabase.from('experiments').select('id,activity_progress,start_time').eq('user_id',user!.id).eq('activity_key',activityKey).maybeSingle();if(error)throw error;return data;}});
 const [safetyExpires,setSafetyExpires]=useState(()=>user?readSafety(user.id,activityKey):0);
 useEffect(()=>{ if(!user||query.isPending||query.isError||hydrated.current===`${user.id}:${activityKey}`)return;hydrated.current=`${user.id}:${activityKey}`;const p=normalizeProgress(query.data?.activity_progress);current.current=p;setProgress(p);const stored=query.data?.activity_progress as {safetyExpiresAt?:number}|null;let expires=readSafety(user.id,activityKey);if(stored?.safetyExpiresAt && stored.safetyExpiresAt>Date.now()) expires=Math.max(expires,stored.safetyExpiresAt);if(expires)writeSafety(user.id,activityKey,expires);setSafetyExpires(expires);setReady(true); },[query.data,query.isPending,query.isError,user?.id,activityKey]);
 const mutation=useMutation({ mutationFn:async({p,expires}:{p:ActivityProgress;expires:number})=>{if(!user)throw Error('Authentication required');const {error}=await supabase.from('experiments').upsert({user_id:user.id,activity_key:activityKey,activity_progress:{...p,safetyExpiresAt:expires} as unknown as Json,status:p.completed?'completed':'in_progress',safety_checklist_completed:true,start_time:query.data?.start_time||new Date().toISOString(),end_time:p.completed?new Date().toISOString():null,success:p.completed?true:null},{onConflict:'user_id,activity_key'});if(error)throw error;},onSuccess:()=>{qc.invalidateQueries({queryKey:['virtual-activity',user?.id,activityKey]});qc.invalidateQueries({queryKey:['experiments']});}});
 const pending=useRef(0);
 const save=(p:ActivityProgress,expires=safetyExpires)=>{pending.current++;setSaving(true);queue.current=queue.current.catch(()=>{}).then(async()=>{try{await mutation.mutateAsync({p,expires});setSaveError(false);}catch{setSaveError(true);}finally{pending.current--;setSaving(pending.current>0);}});};
 const update=(change:Partial<ActivityProgress>)=>{if(!ready||!user||!readSafety(user.id,activityKey))return;const p={...current.current,...change};current.current=p;setProgress(p);save(p);};
 const authorize=()=>{if(!user)return;const expires=writeSafety(user.id,activityKey);setSafetyExpires(expires);if(ready)save(current.current,expires);};
 return {progress,update,ready,loading:query.isPending,loadError:query.isError,reload:query.refetch,saving,saveError,retry:()=>save(current.current),authorize,safetyExpires};
}
