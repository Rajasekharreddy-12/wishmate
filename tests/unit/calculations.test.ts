import { describe, it, expect } from 'vitest';
import {
  getNextBirthday,
  getDaysUntilBirthday,
  calculateAge,
  getUpcomingAge,
  isBirthdayToday,
  isLeapDay,
  formatBirthdayDisplay,
  getRelativeBirthdayText,
  generateIdempotencyKey,
} from '@/lib/birthdays/calculations';

describe('getNextBirthday', () => {
  it('returns today if birthday is today', () => {
    const today = new Date(2026, 7, 15); // Aug 15, 2026
    const result = getNextBirthday('1990-08-15', today);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(15);
    expect(result.getFullYear()).toBe(2026);
  });

  it('returns next year if birthday already passed this year', () => {
    const ref = new Date(2026, 7, 20); // Aug 20, 2026
    const result = getNextBirthday('1990-08-15', ref);
    expect(result.getFullYear()).toBe(2027);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(15);
  });

  it('returns this year if birthday is upcoming', () => {
    const ref = new Date(2026, 0, 15); // Jan 15, 2026
    const result = getNextBirthday('1990-08-15', ref);
    expect(result.getFullYear()).toBe(2026);
    expect(result.getMonth()).toBe(7);
    expect(result.getDate()).toBe(15);
  });

  it('handles December-to-January boundary', () => {
    const ref = new Date(2026, 11, 31); // Dec 31, 2026
    const result = getNextBirthday('1990-01-02', ref);
    expect(result.getFullYear()).toBe(2027);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(2);
  });

  it('handles Jan 1 birthday on Dec 31', () => {
    const ref = new Date(2026, 11, 31); // Dec 31, 2026
    const result = getNextBirthday('1990-01-01', ref);
    expect(result.getFullYear()).toBe(2027);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(1);
  });

  it('handles Feb 29 birthday in non-leap year with feb_28 preference', () => {
    const ref = new Date(2025, 0, 1); // Jan 1, 2025 (non-leap)
    const result = getNextBirthday('2000-02-29', ref, 'feb_28');
    expect(result.getMonth()).toBe(1); // Feb
    expect(result.getDate()).toBe(28);
  });

  it('handles Feb 29 birthday in non-leap year with mar_1 preference', () => {
    const ref = new Date(2025, 0, 1); // Jan 1, 2025 (non-leap)
    const result = getNextBirthday('2000-02-29', ref, 'mar_1');
    expect(result.getMonth()).toBe(2); // Mar
    expect(result.getDate()).toBe(1);
  });

  it('handles Feb 29 birthday in leap year', () => {
    const ref = new Date(2024, 0, 1); // Jan 1, 2024 (leap year)
    const result = getNextBirthday('2000-02-29', ref);
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(29);
    expect(result.getFullYear()).toBe(2024);
  });
});

describe('getDaysUntilBirthday', () => {
  it('returns 0 when birthday is today', () => {
    const today = new Date(2026, 7, 15);
    expect(getDaysUntilBirthday('1990-08-15', today)).toBe(0);
  });

  it('returns 1 for tomorrow birthday', () => {
    const today = new Date(2026, 7, 14);
    expect(getDaysUntilBirthday('1990-08-15', today)).toBe(1);
  });

  it('handles year boundary', () => {
    const dec31 = new Date(2026, 11, 31);
    const days = getDaysUntilBirthday('1990-01-01', dec31);
    expect(days).toBe(1);
  });

  it('returns correct days for upcoming birthday', () => {
    const ref = new Date(2026, 7, 1); // Aug 1
    const days = getDaysUntilBirthday('1990-08-15', ref);
    expect(days).toBe(14);
  });
});

describe('calculateAge', () => {
  it('returns null when birth year is unknown', () => {
    expect(calculateAge('1990-08-15', false)).toBeNull();
  });

  it('calculates correct age', () => {
    const ref = new Date(2026, 7, 20); // Aug 20, 2026
    expect(calculateAge('1990-08-15', true, ref)).toBe(36);
  });

  it('calculates age before birthday this year', () => {
    const ref = new Date(2026, 7, 10); // Aug 10, 2026
    expect(calculateAge('1990-08-15', true, ref)).toBe(35);
  });

  it('calculates age on birthday', () => {
    const ref = new Date(2026, 7, 15); // Aug 15, 2026
    expect(calculateAge('1990-08-15', true, ref)).toBe(36);
  });
});

describe('getUpcomingAge', () => {
  it('returns null when birth year is unknown', () => {
    expect(getUpcomingAge('1990-08-15', false)).toBeNull();
  });

  it('returns next age when birthday hasn\'t occurred', () => {
    const ref = new Date(2026, 6, 1); // Jul 1, 2026
    expect(getUpcomingAge('1990-08-15', true, ref)).toBe(36);
  });

  it('returns next age after birthday passed', () => {
    const ref = new Date(2026, 8, 1); // Sep 1, 2026
    expect(getUpcomingAge('1990-08-15', true, ref)).toBe(37);
  });
});

describe('isLeapDay', () => {
  it('identifies Feb 29', () => {
    expect(isLeapDay('2000-02-29')).toBe(true);
  });

  it('rejects non-leap dates', () => {
    expect(isLeapDay('2000-02-28')).toBe(false);
    expect(isLeapDay('2000-03-01')).toBe(false);
    expect(isLeapDay('2000-01-29')).toBe(false);
  });
});

describe('formatBirthdayDisplay', () => {
  it('formats with year when known', () => {
    const result = formatBirthdayDisplay('1990-08-15', true);
    expect(result).toContain('August');
    expect(result).toContain('15');
    expect(result).toContain('1990');
  });

  it('formats without year when unknown', () => {
    const result = formatBirthdayDisplay('1990-08-15', false);
    expect(result).toContain('August');
    expect(result).toContain('15');
    expect(result).not.toContain('1990');
  });
});

describe('getRelativeBirthdayText', () => {
  it('returns "Today" for 0 days', () => {
    expect(getRelativeBirthdayText(0)).toBe('Today');
  });

  it('returns "Tomorrow" for 1 day', () => {
    expect(getRelativeBirthdayText(1)).toBe('Tomorrow');
  });

  it('returns "In X days" for other values', () => {
    expect(getRelativeBirthdayText(5)).toBe('In 5 days');
    expect(getRelativeBirthdayText(30)).toBe('In 30 days');
  });
});

describe('generateIdempotencyKey', () => {
  it('generates consistent key', () => {
    const key = generateIdempotencyKey('user1', 'bday1', '2026-08-15', 'reminder', 'email');
    expect(key).toBe('user1:bday1:2026-08-15:reminder:email');
  });

  it('generates unique keys for different inputs', () => {
    const key1 = generateIdempotencyKey('u1', 'b1', '2026-08-15', 'reminder', 'email');
    const key2 = generateIdempotencyKey('u1', 'b1', '2026-08-15', 'auto_send', 'email');
    expect(key1).not.toBe(key2);
  });

  it('generates same key for same inputs', () => {
    const key1 = generateIdempotencyKey('u1', 'b1', '2026-08-15', 'reminder', 'email');
    const key2 = generateIdempotencyKey('u1', 'b1', '2026-08-15', 'reminder', 'email');
    expect(key1).toBe(key2);
  });
});
