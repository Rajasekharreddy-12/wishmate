import { SupabaseClient } from '@supabase/supabase-js';
import { generateIdempotencyKey } from '@/lib/birthdays/calculations';
import { getProvider } from '@/lib/providers/registry';
import { renderTemplate } from '@/lib/templates/render';
import { NotificationJob } from '@/lib/types';

export async function createNotificationJob(
  supabase: SupabaseClient,
  userId: string,
  birthdayId: string,
  occurrenceDate: string,
  jobType: 'reminder' | 'auto_send',
  provider: string,
  scheduledAt: string,
): Promise<NotificationJob | null> {
  const idempotencyKey = generateIdempotencyKey(userId, birthdayId, occurrenceDate, jobType, provider);

  const { data, error } = await supabase
    .from('notification_jobs')
    .insert({
      user_id: userId,
      birthday_id: birthdayId,
      job_type: jobType,
      provider,
      scheduled_at: scheduledAt,
      idempotency_key: idempotencyKey,
      status: 'pending',
    })
    .select()
    .single();

  // Ignore unique constraint violation (job already exists)
  if (error && error.code === '23505') {
    return null;
  }
  if (error) {
    throw new Error(`Failed to create notification job: ${error.message}`);
  }

  return data;
}

export async function processNotificationJobs(serviceClient: SupabaseClient): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
  skipped: number;
}> {
  const summary = { processed: 0, succeeded: 0, failed: 0, skipped: 0 };

  // Fetch pending jobs that are due
  const { data: jobs, error } = await serviceClient
    .from('notification_jobs')
    .select('*, birthdays(*)')
    .eq('status', 'pending')
    .lte('scheduled_at', new Date().toISOString())
    .order('scheduled_at', { ascending: true })
    .limit(50);

  if (error) {
    console.error('[SCHEDULER] Error fetching jobs:', error.message);
    return summary;
  }

  if (!jobs || jobs.length === 0) {
    return summary;
  }

  for (const job of jobs) {
    summary.processed++;
    const result = await processSingleJob(serviceClient, job);
    if (result === 'sent') summary.succeeded++;
    else if (result === 'failed') summary.failed++;
    else summary.skipped++;
  }

  return summary;
}

async function processSingleJob(
  serviceClient: SupabaseClient,
  job: NotificationJob & { birthdays: { full_name: string; email: string | null; phone: string | null; custom_message: string | null } },
): Promise<'sent' | 'failed' | 'skipped'> {
  try {
    // Mark as processing
    await serviceClient
      .from('notification_jobs')
      .update({ status: 'processing', attempted_at: new Date().toISOString(), retry_count: job.retry_count + 1 })
      .eq('id', job.id);

    const birthday = job.birthdays;
    if (!birthday) {
      await markJobStatus(serviceClient, job.id, 'skipped', 'Birthday record not found');
      await logDelivery(serviceClient, job, 'skipped', null, 'Birthday not found');
      return 'skipped';
    }

    // Get provider
    const provider = getProvider(job.provider);
    const isConfigured = await provider.isConfigured();

    if (!isConfigured && job.job_type === 'auto_send') {
      await markJobStatus(serviceClient, job.id, 'skipped', 'Provider not configured');
      await logDelivery(serviceClient, job, 'skipped', null, 'Provider not configured');
      return 'skipped';
    }

    // Build message
    const message = birthday.custom_message
      ? renderTemplate(birthday.custom_message, { name: birthday.full_name })
      : `Happy Birthday, ${birthday.full_name}! 🎂 Wishing you a wonderful day!`;

    // If auto_send, try to send
    if (job.job_type === 'auto_send') {
      const result = await provider.sendMessage({
        recipient: {
          name: birthday.full_name,
          email: birthday.email ?? undefined,
          phone: birthday.phone ?? undefined,
        },
        content: message,
        subject: `🎂 Happy Birthday, ${birthday.full_name}!`,
        idempotencyKey: job.idempotency_key,
      });

      if (result.success) {
        await markJobStatus(serviceClient, job.id, 'sent');
        await logDelivery(serviceClient, job, 'sent', result.messageId);
        return 'sent';
      } else {
        // Check if retryable
        if (job.retry_count + 1 >= job.max_retries) {
          await markJobStatus(serviceClient, job.id, 'failed', result.error);
          await logDelivery(serviceClient, job, 'failed', null, result.error);
          return 'failed';
        } else {
          await serviceClient
            .from('notification_jobs')
            .update({ status: 'pending', last_error: result.error })
            .eq('id', job.id);
          return 'failed';
        }
      }
    }

    // For reminder type, just mark as sent (the reminder is the job being processed)
    await markJobStatus(serviceClient, job.id, 'sent');
    await logDelivery(serviceClient, job, 'sent');
    return 'sent';

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[SCHEDULER] Error processing job ${job.id}:`, message);

    if (job.retry_count + 1 >= job.max_retries) {
      await markJobStatus(serviceClient, job.id, 'failed', message);
      await logDelivery(serviceClient, job, 'failed', null, message);
      return 'failed';
    }

    await serviceClient
      .from('notification_jobs')
      .update({ status: 'pending', last_error: message })
      .eq('id', job.id);
    return 'failed';
  }
}

async function markJobStatus(supabase: SupabaseClient, jobId: string, status: string, error?: string | null) {
  await supabase
    .from('notification_jobs')
    .update({
      status,
      last_error: error ?? null,
      completed_at: status === 'sent' || status === 'failed' || status === 'skipped' ? new Date().toISOString() : null,
    })
    .eq('id', jobId);
}

async function logDelivery(
  supabase: SupabaseClient,
  job: NotificationJob,
  status: 'sent' | 'failed' | 'skipped',
  providerRef?: string | null,
  errorMsg?: string | null,
) {
  await supabase.from('delivery_logs').insert({
    user_id: job.user_id,
    birthday_id: job.birthday_id,
    provider: job.provider,
    status,
    provider_reference: providerRef ?? null,
    error_category: status === 'failed' ? 'delivery_error' : null,
    error_message: errorMsg ?? null,
    sent_at: status === 'sent' ? new Date().toISOString() : null,
  });
}
