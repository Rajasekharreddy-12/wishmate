// Types matching the database schema exactly

export interface Profile {
  id: string;
  display_name: string | null;
  timezone: string;
  default_reminder_time: string;
  default_reminder_days_before: number;
  notification_preferences: {
    email: boolean;
    browser: boolean;
  };
  leap_day_preference: 'feb_28' | 'mar_1';
  created_at: string;
  updated_at: string;
}

export type ProfileUpdate = Partial<Pick<Profile,
  'display_name' | 'timezone' | 'default_reminder_time' |
  'default_reminder_days_before' | 'notification_preferences' | 'leap_day_preference'
>>;

export interface Birthday {
  id: string;
  user_id: string;
  full_name: string;
  birth_date: string; // YYYY-MM-DD
  birth_year_known: boolean;
  relationship: 'friend' | 'family' | 'classmate' | 'colleague' | 'partner' | 'other' | null;
  email: string | null;
  phone: string | null;
  preferred_platform: 'email' | 'whatsapp' | 'manual' | 'browser';
  custom_message: string | null;
  reminder_mode: 'reminder_only' | 'auto_send';
  reminder_days_before: number;
  reminder_time: string;
  timezone: string;
  auto_send_enabled: boolean;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type BirthdayInsert = Omit<Birthday, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type BirthdayUpdate = Partial<BirthdayInsert>;

export interface MessageTemplate {
  id: string;
  user_id: string;
  name: string;
  content: string;
  relationship: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export type MessageTemplateInsert = Omit<MessageTemplate, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type MessageTemplateUpdate = Partial<Pick<MessageTemplate, 'name' | 'content' | 'relationship' | 'is_default'>>;

export interface NotificationJob {
  id: string;
  user_id: string;
  birthday_id: string;
  scheduled_at: string;
  job_type: 'reminder' | 'auto_send';
  provider: string;
  status: 'pending' | 'processing' | 'sent' | 'failed' | 'skipped';
  retry_count: number;
  max_retries: number;
  idempotency_key: string;
  last_error: string | null;
  attempted_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface DeliveryLog {
  id: string;
  user_id: string;
  birthday_id: string;
  provider: string;
  status: 'sent' | 'failed' | 'skipped';
  provider_reference: string | null;
  error_category: string | null;
  error_message: string | null;
  sent_at: string | null;
  created_at: string;
}

export interface PushSubscription {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth_key: string;
  created_at: string;
  last_used_at: string | null;
}

// Dashboard types
export interface DashboardStats {
  todayCount: number;
  next30DaysCount: number;
  totalBirthdays: number;
  autoWishesEnabled: number;
  todayBirthdays?: (Birthday & { currentAge?: number | null })[];
  upcomingBirthdays?: (Birthday & { daysUntil?: number; daysUntilText?: string; currentAge?: number | null; upcomingAge?: number | null })[];
  recentActivity?: ActivityItem[];
}

export interface CalendarDay {
  date: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  birthdays: Birthday[];
}

export interface CalendarMonth {
  year: number;
  month: number; // 1-12
  days: CalendarDay[];
}

export interface ActivityItem {
  id: string;
  type?: 'reminder' | 'auto_send' | 'delivery';
  job_type?: 'reminder' | 'auto_send';
  status: string;
  provider: string;
  birthday_name?: string;
  contact_name?: string;
  person_name?: string;
  birthday_id: string;
  timestamp?: string;
  created_at?: string;
  error_message: string | null;
  retry_count?: number;
}

// Provider types
export interface Recipient {
  name: string;
  email?: string;
  phone?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface SendMessageRequest {
  recipient: Recipient;
  content: string;
  subject?: string;
  idempotencyKey?: string;
}

export interface SendMessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface MessageProvider {
  name: string;
  isConfigured(): Promise<boolean>;
  validateRecipient(recipient: Recipient): Promise<ValidationResult>;
  sendMessage(request: SendMessageRequest): Promise<SendMessageResult>;
}

// Relationship options
export const RELATIONSHIP_OPTIONS = [
  { value: 'friend', label: 'Friend' },
  { value: 'family', label: 'Family' },
  { value: 'classmate', label: 'Classmate' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'partner', label: 'Partner' },
  { value: 'other', label: 'Other' },
] as const;

export const PLATFORM_OPTIONS = [
  { value: 'manual', label: 'Manual (Reminder Only)' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'browser', label: 'Browser Notification' },
] as const;

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;
