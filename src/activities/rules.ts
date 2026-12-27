export const SAFETY_TTL = 24 * 60 * 60 * 1000;
export interface ActivityProgress { mode: 'guided' | 'free'; stage: number; inspected: string[]; explored: boolean; checks: number[]; completed: boolean; }
export const initialProgress = (): ActivityProgress => ({ mode: 'guided', stage: 0, inspected: [], explored: false, checks: [], completed: false });
export function normalizeProgress(value: unknown): ActivityProgress {
  const v = value && typeof value === 'object' ? value as Partial<ActivityProgress> : {};
  return { mode: v.mode === 'free' ? 'free' : 'guided', stage: Number.isInteger(v.stage) ? Math.max(0, Math.min(3, v.stage!)) : 0, inspected: Array.isArray(v.inspected) ? [...new Set(v.inspected.filter(x => typeof x === 'string'))] : [], explored: v.explored === true, checks: Array.isArray(v.checks) ? [...new Set(v.checks.filter(x => Number.isInteger(x) && x >= 0 && x < 2))] : [], completed: v.completed === true };
}
export function canComplete(p: ActivityProgress, objectIds: string[]): boolean { return p.explored && objectIds.every(id => p.inspected.includes(id)) && p.checks.includes(0) && p.checks.includes(1); }
export function progressPercent(p: ActivityProgress, objectIds: string[]): number { const inspected = objectIds.filter(x => p.inspected.includes(x)).length / Math.max(1, objectIds.length); return Math.round(inspected * 40 + (p.explored ? 30 : 0) + p.checks.filter(x => x === 0 || x === 1).length * 15); }
export function safetyValid(session: { userId: string; activityKey: string; expiresAt: number } | undefined, userId: string, activityKey: string, now = Date.now()) { return !!session && session.userId === userId && session.activityKey === activityKey && session.expiresAt > now; }
export function activityPath(key: string) { return `/activities/${encodeURIComponent(key)}`; }
export function libraryPath(key: string) { return key.startsWith('recipe:') ? '/recipes' : '/projects'; }
