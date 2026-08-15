import { z } from 'zod';

// Date validation helper
const birthDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format').refine((val) => {
  const [y, m, d] = val.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}, { message: 'Must be a valid calendar date' });

// Base birthday object schema (without refinements, for .partial() usage)
const birthdayBaseSchema = z.object({
  full_name: z.string().min(1, 'Name is required').max(200, 'Name must be under 200 characters'),
  birth_date: birthDateSchema,
  birth_year_known: z.boolean().default(true),
  relationship: z.enum(['friend', 'family', 'classmate', 'colleague', 'partner', 'other']).nullable().default(null),
  email: z.string().email('Must be a valid email').nullable().default(null).or(z.literal('').transform(() => null)),
  phone: z.string().min(7, 'Phone number too short').max(20, 'Phone number too long').nullable().default(null).or(z.literal('').transform(() => null)),
  preferred_platform: z.enum(['email', 'whatsapp', 'manual', 'browser']).default('manual'),
  custom_message: z.string().max(1000, 'Message must be under 1000 characters').nullable().default(null).or(z.literal('').transform(() => null)),
  reminder_mode: z.enum(['reminder_only', 'auto_send']).default('reminder_only'),
  reminder_days_before: z.coerce.number().int().min(0, 'Must be 0 or more').max(30, 'Must be 30 or less').default(1),
  reminder_time: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:MM format').default('09:00'),
  timezone: z.string().min(1).default('UTC'),
  auto_send_enabled: z.boolean().default(false),
  notes: z.string().max(500, 'Notes must be under 500 characters').nullable().default(null).or(z.literal('').transform(() => null)),
  is_active: z.boolean().default(true),
});

// Full birthday schema with cross-field refinements (for create)
export const birthdaySchema = birthdayBaseSchema
  .refine(data => {
    if (data.birth_year_known) {
      const [y] = data.birth_date.split('-').map(Number);
      if (y > new Date().getFullYear()) return false;
      const date = new Date(data.birth_date);
      if (date > new Date()) return false;
    }
    return true;
  }, { message: 'Birth date cannot be in the future when year is known', path: ['birth_date'] })
  .refine(data => {
    if (data.auto_send_enabled && data.preferred_platform === 'email' && !data.email) {
      return false;
    }
    return true;
  }, { message: 'Email is required for auto-sending via email', path: ['email'] })
  .refine(data => {
    if (data.auto_send_enabled && data.preferred_platform === 'whatsapp' && !data.phone) {
      return false;
    }
    return true;
  }, { message: 'Phone number is required for auto-sending via WhatsApp', path: ['phone'] });

// Update schema: partial base (no refinements needed for partial updates)
export const birthdayUpdateSchema = birthdayBaseSchema.partial();

export const profileUpdateSchema = z.object({
  display_name: z.string().max(200, 'Name must be under 200 characters').nullable().optional(),
  timezone: z.string().min(1, 'Timezone is required').optional(),
  default_reminder_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  default_reminder_days_before: z.coerce.number().int().min(0).max(30).optional(),
  notification_preferences: z.object({
    email: z.boolean(),
    browser: z.boolean(),
  }).optional(),
  leap_day_preference: z.enum(['feb_28', 'mar_1']).optional(),
});

export const templateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be under 100 characters'),
  content: z.string().min(1, 'Content is required').max(2000, 'Content must be under 2000 characters'),
  relationship: z.string().nullable().default(null).or(z.literal('').transform(() => null)),
  is_default: z.boolean().default(false),
});

export const templateUpdateSchema = templateSchema.partial();

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  full_name: z.string().min(1, 'Name is required').max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

export type BirthdayFormData = z.infer<typeof birthdaySchema>;
export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;
export type TemplateFormData = z.infer<typeof templateSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
