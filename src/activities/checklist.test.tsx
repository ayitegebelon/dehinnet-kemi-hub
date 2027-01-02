import { render,screen,fireEvent } from '@testing-library/react';
import { describe,it,expect } from 'vitest';
import SafetyChecklist from '@/components/safety/SafetyChecklist';
import { LanguageProvider } from '@/contexts/LanguageContext';
describe('safety checklist interaction',()=>{it('checks once when the checkbox is clicked',()=>{localStorage.setItem('dehinnet-language','en');render(<LanguageProvider><SafetyChecklist/></LanguageProvider>);const box=screen.getByRole('checkbox',{name:'Safety Goggles'});fireEvent.click(box);expect(box).toHaveAttribute('aria-checked','true');fireEvent.click(box);expect(box).toHaveAttribute('aria-checked','false');});});
