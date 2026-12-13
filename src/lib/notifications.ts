// Retired learning notifications must never enter lists or unread badges.
export const RETIRED_NOTIFICATION_TYPES = ['new_lesson', 'quiz_deadline', 'streak_reminder', 'certificate', 'achievement', 'course', 'lesson', 'quiz'] as const;
export const activeNotificationFilter = `(${RETIRED_NOTIFICATION_TYPES.join(',')})`;
export function isActiveNotification(notification: { type?: unknown; link?: unknown; title_en?: unknown; message_en?: unknown }): boolean {
  if (typeof notification.type === 'string' && RETIRED_NOTIFICATION_TYPES.some(type => type === notification.type)) return false;
  if (typeof notification.link === 'string' && /^\/(learn|courses|lessons|quizzes|certificates|flashcards|leaderboard|element-quiz|verify)(\/|$)/.test(notification.link)) return false;
  return !/\b(certificate earned|lessons? completed|quiz deadline|new course)\b/i.test(`${notification.title_en ?? ''} ${notification.message_en ?? ''}`);
}
