import { describe, it, expect } from 'vitest';
import { birthdaySchema, templateSchema, loginSchema, registerSchema, profileUpdateSchema } from '@/lib/validation/schemas';

describe('birthdaySchema', () => {
  const validBirthday = {
    full_name: 'John Doe',
    birth_date: '1990-08-15',
    birth_year_known: true,
    relationship: 'friend',
    preferred_platform: 'manual',
    reminder_mode: 'reminder_only',
    reminder_days_before: 1,
    reminder_time: '09:00',
    timezone: 'UTC',
    auto_send_enabled: false,
    is_active: true,
  };

  it('accepts valid birthday data', () => {
    const result = birthdaySchema.safeParse(validBirthday);
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, full_name: '' });
    expect(result.success).toBe(false);
  });

  it('rejects name over 200 chars', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, full_name: 'a'.repeat(201) });
    expect(result.success).toBe(false);
  });

  it('rejects invalid date format', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, birth_date: '15-08-1990' });
    expect(result.success).toBe(false);
  });

  it('rejects impossible date', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, birth_date: '2000-02-30' });
    expect(result.success).toBe(false);
  });

  it('rejects future date when year is known', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      birth_date: '2099-01-01',
      birth_year_known: true,
    });
    expect(result.success).toBe(false);
  });

  it('allows future date when year is unknown', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      birth_date: '2099-01-01',
      birth_year_known: false,
    });
    expect(result.success).toBe(true);
  });

  it('validates email format when provided', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, email: 'invalid' });
    expect(result.success).toBe(false);
  });

  it('accepts valid email', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, email: 'test@example.com' });
    expect(result.success).toBe(true);
  });

  it('accepts empty string email (converts to null)', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, email: '' });
    expect(result.success).toBe(true);
  });

  it('requires email when auto-send with email platform', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      auto_send_enabled: true,
      preferred_platform: 'email',
      email: null,
    });
    expect(result.success).toBe(false);
  });

  it('requires phone when auto-send with whatsapp', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      auto_send_enabled: true,
      preferred_platform: 'whatsapp',
      phone: null,
    });
    expect(result.success).toBe(false);
  });

  it('rejects reminder_days_before over 30', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, reminder_days_before: 31 });
    expect(result.success).toBe(false);
  });

  it('rejects negative reminder_days_before', () => {
    const result = birthdaySchema.safeParse({ ...validBirthday, reminder_days_before: -1 });
    expect(result.success).toBe(false);
  });

  it('rejects custom message over 1000 chars', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      custom_message: 'a'.repeat(1001),
    });
    expect(result.success).toBe(false);
  });

  it('rejects notes over 500 chars', () => {
    const result = birthdaySchema.safeParse({
      ...validBirthday,
      notes: 'a'.repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

describe('templateSchema', () => {
  it('accepts valid template', () => {
    const result = templateSchema.safeParse({
      name: 'Test Template',
      content: 'Happy Birthday, {{name}}!',
      is_default: false,
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = templateSchema.safeParse({
      name: '',
      content: 'Hello',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty content', () => {
    const result = templateSchema.safeParse({
      name: 'Test',
      content: '',
    });
    expect(result.success).toBe(false);
  });

  it('rejects name over 100 chars', () => {
    const result = templateSchema.safeParse({
      name: 'a'.repeat(101),
      content: 'Hello',
    });
    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'notanemail',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts valid registration', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'Password1',
      full_name: 'Test User',
    });
    expect(result.success).toBe(true);
  });

  it('rejects password without uppercase', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password1',
      full_name: 'Test',
    });
    expect(result.success).toBe(false);
  });

  it('rejects password without number', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'Password',
      full_name: 'Test',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'Pa1',
      full_name: 'Test',
    });
    expect(result.success).toBe(false);
  });
});

describe('profileUpdateSchema', () => {
  it('accepts valid update', () => {
    const result = profileUpdateSchema.safeParse({
      display_name: 'John',
      timezone: 'Asia/Kolkata',
      leap_day_preference: 'feb_28',
    });
    expect(result.success).toBe(true);
  });

  it('accepts partial update', () => {
    const result = profileUpdateSchema.safeParse({
      timezone: 'UTC',
    });
    expect(result.success).toBe(true);
  });

  it('validates leap day preference values', () => {
    const result = profileUpdateSchema.safeParse({
      leap_day_preference: 'invalid' as 'feb_28',
    });
    expect(result.success).toBe(false);
  });
});
