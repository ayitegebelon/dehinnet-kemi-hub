import { describe, expect, test } from 'bun:test';
import { isActiveNotification } from './notifications';
describe('retired learning notifications', () => {
  for (const type of ['certificate', 'new_lesson', 'quiz_deadline', 'streak_reminder', 'achievement', 'course', 'lesson', 'quiz']) {
    test(`excludes ${type}`, () => expect(isActiveNotification({type})).toBe(false));
  }
  test('excludes General Chemistry I certificate even with a generic type', () => {
    expect(isActiveNotification({type:'info',title_en:'Certificate Earned! 🎓',message_en:'You earned a certificate for completing "General Chemistry I"'})).toBe(false);
  });
  test('excludes Organic Chemistry certificate links', () => expect(isActiveNotification({type:'info',link:'/certificates/organic-chemistry'})).toBe(false));
  test('preserves unrelated safety announcements', () => expect(isActiveNotification({type:'warning',title_en:'Chemical storage alert',link:'/safety'})).toBe(true));
});
