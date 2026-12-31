import { safetyValid, SAFETY_TTL } from './rules';
const key = 'virtual-activity-safety-v1';
export function readSafety(userId: string, activityKey: string) {
 try { const sessions = JSON.parse(sessionStorage.getItem(key) || '[]'); const s = Array.isArray(sessions) ? sessions.find(s => safetyValid(s,userId,activityKey)) : undefined; return s?.expiresAt || 0; } catch { return 0; }
}
export function writeSafety(userId: string, activityKey: string, expiresAt = Date.now()+SAFETY_TTL) {
 let sessions: {userId:string;activityKey:string;expiresAt:number}[]=[];
 try { const old=JSON.parse(sessionStorage.getItem(key)||'[]'); if(Array.isArray(old)) sessions=old.filter(s=>s.userId===userId&&s.expiresAt>Date.now()&&s.activityKey!==activityKey); } catch { /* discard invalid session data */ }
 sessionStorage.setItem(key,JSON.stringify([...sessions,{userId,activityKey,expiresAt}])); return expiresAt;
}
