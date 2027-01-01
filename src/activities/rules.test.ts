import { describe,it,expect } from 'vitest';
import { activities } from './catalog';
import { allChemistryProjects } from '@/data/chemistryProjects';
import { initialProgress,canComplete,progressPercent,safetyValid,normalizeProgress,libraryPath } from './rules';
describe('preserved activity inventory',()=>{
 it('keeps 25 separate projects and four recipes',()=>{expect(allChemistryProjects).toHaveLength(25);expect(activities.filter(a=>a.kind==='project')).toHaveLength(25);expect(activities.filter(a=>a.kind==='recipe')).toHaveLength(4);});
 it('gives every project and activity an independent identity',()=>{expect(new Set(allChemistryProjects.map(p=>p.id)).size).toBe(25);expect(new Set(activities.map(a=>a.key)).size).toBe(29);});
 it.each(activities)('$key has selectable objects, translations and a scientific model',a=>{expect(a.objects.length).toBeGreaterThanOrEqual(4);expect(new Set(a.objects.map(o=>o.id)).size).toBe(a.objects.length);for(const lang of ['am','en','or'] as const){expect(a.title[lang].length).toBeGreaterThan(0);expect(a.explanation[lang].length).toBeGreaterThan(20);expect(a.question[lang].length).toBeGreaterThan(0);}expect(a.answers).toHaveLength(2);});
});
describe('activity progression',()=>{
 it('never completes on opening',()=>{expect(canComplete(initialProgress(),['water'])).toBe(false);expect(progressPercent(initialProgress(),['water'])).toBe(0);});
 it('requires inspecting every activity object',()=>{const p={...initialProgress(),inspected:['water'],explored:true,checks:[0,1]};expect(canComplete(p,['water','filter'])).toBe(false);expect(canComplete({...p,inspected:['water','filter']},['water','filter'])).toBe(true);});
 it('requires exploring the animation',()=>{expect(canComplete({...initialProgress(),inspected:['water'],checks:[0,1]},['water'])).toBe(false);});
 it('requires both correct knowledge checks',()=>{expect(canComplete({...initialProgress(),inspected:['water'],explored:true,checks:[0]},['water'])).toBe(false);});
 it('does not increase progress for unrelated objects or repeated checks',()=>{expect(progressPercent({...initialProgress(),inspected:['irrelevant'],checks:[]},['water'])).toBe(0);expect(normalizeProgress({checks:[0,0,1,9]}).checks).toEqual([0,1]);});
});
describe('activity-scoped safety',()=>{
 const session={userId:'user-a',activityKey:'project:water-filter',expiresAt:1000};
 it('accepts the correct user and activity before expiry',()=>expect(safetyValid(session,'user-a','project:water-filter',999)).toBe(true));
 it('does not authorize another activity',()=>expect(safetyValid(session,'user-a','project:water-filtration',999)).toBe(false));
 it('does not authorize another user',()=>expect(safetyValid(session,'user-b','project:water-filter',999)).toBe(false));
 it('expires even when the page remains open',()=>expect(safetyValid(session,'user-a','project:water-filter',1000)).toBe(false));
 it('returns recipes to Recipes and projects to Projects',()=>{expect(libraryPath('recipe:default-1')).toBe('/recipes');expect(libraryPath('project:water-filter')).toBe('/projects');});
});
