import { addYears, differenceInDays, differenceInYears, getDate, getMonth, getYear, isAfter, isBefore, isLeapYear, parse, setYear } from 'date-fns';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';

/**
 * Normalizes a birthdate to a Date object, handling leap years.
 */
function normalizeDate(birthDateStr: string, referenceYear: number, leapDayPref: 'feb_28' | 'mar_1' = 'feb_28'): Date {
  const [y, m, d] = birthDateStr.split('-').map(Number);
  
  if (m === 2 && d === 29 && !isLeapYear(new Date(referenceYear, 1, 1))) {
    if (leapDayPref === 'mar_1') {
      return new Date(referenceYear, 2, 1);
    }
    return new Date(referenceYear, 1, 28);
  }
  
  return new Date(referenceYear, m - 1, d);
}

export function getNextBirthday(birthDate: string, referenceDate: Date = new Date(), leapDayPref: 'feb_28' | 'mar_1' = 'feb_28'): Date {
  const refDateStart = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const refYear = refDateStart.getFullYear();
  
  let nextBday = normalizeDate(birthDate, refYear, leapDayPref);
  
  if (isBefore(nextBday, refDateStart)) {
    nextBday = normalizeDate(birthDate, refYear + 1, leapDayPref);
  }
  
  return nextBday;
}

export function getDaysUntilBirthday(birthDate: string, referenceDate: Date = new Date(), leapDayPref: 'feb_28' | 'mar_1' = 'feb_28'): number {
  const refDateStart = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const nextBday = getNextBirthday(birthDate, refDateStart, leapDayPref);
  
  return differenceInDays(nextBday, refDateStart);
}

export function calculateAge(birthDate: string, birthYearKnown: boolean, referenceDate: Date = new Date()): number | null {
  if (!birthYearKnown) return null;
  
  const [y, m, d] = birthDate.split('-').map(Number);
  const bDate = new Date(y, m - 1, d);
  
  return differenceInYears(referenceDate, bDate);
}

export function getUpcomingAge(birthDate: string, birthYearKnown: boolean, referenceDate: Date = new Date()): number | null {
  if (!birthYearKnown) return null;
  
  const ageNow = calculateAge(birthDate, birthYearKnown, referenceDate);
  if (ageNow === null) return null;
  
  const [y, m, d] = birthDate.split('-').map(Number);
  const refDateStart = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  
  // Create birthday date for current reference year to see if it passed
  const bDayThisYear = new Date(referenceDate.getFullYear(), m - 1, d);
  
  // If birthday hasn't happened yet this year, upcoming age is ageNow + 1
  // If it is today, ageNow is already the upcoming age for today
  if (isBefore(bDayThisYear, refDateStart) || bDayThisYear.getTime() === refDateStart.getTime()) {
     // Already had birthday this year, next one will be next year
     return ageNow + 1;
  }
  
  // Hasn't had birthday this year yet
  return ageNow + 1;
}

export function isBirthdayToday(birthDate: string, timezone: string, leapDayPref: 'feb_28' | 'mar_1' = 'feb_28'): boolean {
  const now = new Date();
  const zonedNow = toZonedTime(now, timezone);
  const todayStr = formatInTimeZone(zonedNow, timezone, 'yyyy-MM-dd');
  
  const [y, m, d] = birthDate.split('-').map(Number);
  const [ty, tm, td] = todayStr.split('-').map(Number);
  
  if (m === 2 && d === 29 && !isLeapYear(new Date(ty, 1, 1))) {
    if (leapDayPref === 'mar_1') {
      return tm === 3 && td === 1;
    }
    return tm === 2 && td === 28;
  }
  
  return m === tm && d === td;
}

export function isLeapDay(date: string): boolean {
  const [, m, d] = date.split('-');
  return m === '02' && d === '29';
}

export function formatBirthdayDisplay(birthDate: string, birthYearKnown: boolean): string {
  const [y, m, d] = birthDate.split('-');
  const dateObj = new Date(2000, parseInt(m, 10) - 1, parseInt(d, 10)); // Year doesn't matter for formatting day/month
  
  const monthDay = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  
  if (birthYearKnown) {
    return `${monthDay}, ${y}`;
  }
  
  return monthDay;
}

export function getRelativeBirthdayText(daysUntil: number): string {
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  return `In ${daysUntil} days`;
}

export function generateIdempotencyKey(userId: string, birthdayId: string, occurrenceDate: string, jobType: string, provider: string): string {
  return `${userId}:${birthdayId}:${occurrenceDate}:${jobType}:${provider}`;
}
