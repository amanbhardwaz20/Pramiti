import cron from 'node-cron';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://rhrlpoivovwwpxrlglxg.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey || 'placeholder');

// Memory tracker for last purge execution
let lastPurgeLog = {
  timestamp: null,
  purgedThreads: 0,
  purgedMessages: 0,
  status: 'Idle'
};

export async function purgeExpiredData() {
  console.log('[PurgeJob] Starting 7-day automated data retention purge...');
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  try {
    // 1. Delete expired messages older than 7 days
    const { data: deletedMsgs, error: msgErr } = await supabase
      .from('messages')
      .delete()
      .lt('created_at', sevenDaysAgo)
      .select('id');

    const msgCount = deletedMsgs ? deletedMsgs.length : 0;
    if (msgErr) console.warn('[PurgeJob] Message purge warning:', msgErr.message);

    // 2. Delete expired threads older than 7 days
    const { data: deletedThreads, error: threadErr } = await supabase
      .from('threads')
      .delete()
      .lt('created_at', sevenDaysAgo)
      .select('id');

    const threadCount = deletedThreads ? deletedThreads.length : 0;
    if (threadErr) console.warn('[PurgeJob] Thread purge warning:', threadErr.message);

    lastPurgeLog = {
      timestamp: new Date().toISOString(),
      purgedThreads: threadCount,
      purgedMessages: msgCount,
      status: 'Success'
    };

    console.log(`[PurgeJob] Cleaned up ${threadCount} expired threads & ${msgCount} expired messages.`);
    return lastPurgeLog;
  } catch (err) {
    console.error('[PurgeJob] Purge operation error:', err.message);
    lastPurgeLog = {
      timestamp: new Date().toISOString(),
      purgedThreads: 0,
      purgedMessages: 0,
      status: `Failed: ${err.message}`
    };
    return lastPurgeLog;
  }
}

export function getLastPurgeStatus() {
  return lastPurgeLog;
}

// Schedule daily automated purge at midnight (00:00)
export function initPurgeCronJob() {
  cron.schedule('0 0 * * *', async () => {
    await purgeExpiredData();
  });
  console.log('[PurgeJob] Automated 7-Day Data Retention Purge Cron Job initialized (Daily at Midnight).');
}
