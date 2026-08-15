-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name text,
    timezone text DEFAULT 'UTC',
    default_reminder_time time DEFAULT '09:00',
    default_reminder_days_before integer DEFAULT 1,
    notification_preferences jsonb DEFAULT '{"email": true, "browser": false}'::jsonb,
    leap_day_preference text DEFAULT 'feb_28' CHECK (leap_day_preference IN ('feb_28', 'mar_1')),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Birthdays table
CREATE TABLE birthdays (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text NOT NULL CHECK (char_length(full_name) <= 200),
    birth_date date NOT NULL,
    birth_year_known boolean DEFAULT true,
    relationship text CHECK (relationship IN ('friend', 'family', 'classmate', 'colleague', 'partner', 'other')),
    email text,
    phone text,
    preferred_platform text DEFAULT 'manual' CHECK (preferred_platform IN ('email', 'whatsapp', 'manual', 'browser')),
    custom_message text CHECK (char_length(custom_message) <= 1000),
    reminder_mode text DEFAULT 'reminder_only' CHECK (reminder_mode IN ('reminder_only', 'auto_send')),
    reminder_days_before integer DEFAULT 1 CHECK (reminder_days_before >= 0 AND reminder_days_before <= 30),
    reminder_time time DEFAULT '09:00',
    timezone text DEFAULT 'UTC',
    auto_send_enabled boolean DEFAULT false,
    notes text CHECK (char_length(notes) <= 500),
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Message templates table
CREATE TABLE message_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL CHECK (char_length(name) <= 100),
    content text NOT NULL CHECK (char_length(content) <= 2000),
    relationship text,
    is_default boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Notification jobs table
CREATE TABLE notification_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    birthday_id uuid NOT NULL REFERENCES birthdays(id) ON DELETE CASCADE,
    scheduled_at timestamptz NOT NULL,
    job_type text NOT NULL CHECK (job_type IN ('reminder', 'auto_send')),
    provider text NOT NULL,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'skipped')),
    retry_count integer DEFAULT 0,
    max_retries integer DEFAULT 3,
    idempotency_key text NOT NULL UNIQUE,
    last_error text,
    attempted_at timestamptz,
    completed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- Delivery logs table
CREATE TABLE delivery_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    birthday_id uuid NOT NULL REFERENCES birthdays(id) ON DELETE CASCADE,
    provider text NOT NULL,
    status text NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
    provider_reference text,
    error_category text,
    error_message text,
    sent_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- Push subscriptions table
CREATE TABLE push_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth_key text NOT NULL,
    created_at timestamptz DEFAULT now(),
    last_used_at timestamptz
);

-- Indexes
CREATE INDEX idx_birthdays_user_id ON birthdays(user_id);
CREATE INDEX idx_birthdays_birth_date ON birthdays(birth_date);
CREATE INDEX idx_message_templates_user_id ON message_templates(user_id);
CREATE INDEX idx_notification_jobs_user_id ON notification_jobs(user_id);
CREATE INDEX idx_notification_jobs_scheduled_at_status ON notification_jobs(scheduled_at, status);
CREATE INDEX idx_delivery_logs_user_id ON delivery_logs(user_id);
CREATE INDEX idx_push_subscriptions_user_id ON push_subscriptions(user_id);

-- Trigger function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_birthdays_updated_at
    BEFORE UPDATE ON birthdays
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_message_templates_updated_at
    BEFORE UPDATE ON message_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
