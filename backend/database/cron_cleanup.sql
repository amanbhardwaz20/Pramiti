-- ====================================================================
-- Pramiti Automated 7-Day Cleanup Cron Engine
-- Target Environment: Supabase PostgreSQL with pg_cron
-- ====================================================================

-- 1. Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 2. Create cleanup function for threads, messages, and storage assets
CREATE OR REPLACE FUNCTION public.delete_old_chat_threads_and_assets()
RETURNS VOID AS $$
DECLARE
    deleted_count INTEGER := 0;
BEGIN
    -- Delete storage attachment objects associated with threads older than 7 days
    -- Assuming storage files are stored under bucket 'chat-attachments'
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'storage' AND table_name = 'objects'
    ) THEN
        DELETE FROM storage.objects
        WHERE bucket_id = 'chat-attachments'
          AND created_at < NOW() - INTERVAL '7 days';
    END IF;

    -- Delete threads where last query / activity occurred more than 7 days ago (based on updated_at)
    -- Note: ON DELETE CASCADE on messages table will automatically remove associated messages
    WITH deleted_threads AS (
        DELETE FROM public.threads
        WHERE updated_at < NOW() - INTERVAL '7 days'
        RETURNING id
    )
    SELECT COUNT(*) INTO deleted_count FROM deleted_threads;

    RAISE NOTICE 'Automated Cleanup Completed: % chat threads with no queries in the last 7 days were purged.', deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Unschedule existing job if already scheduled
SELECT cron.unschedule('purge-7-day-old-chats')
WHERE EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'purge-7-day-old-chats'
);

-- 4. Schedule daily cron job to run at midnight (00:00 UTC)
SELECT cron.schedule(
    'purge-7-day-old-chats',
    '0 0 * * *',
    'SELECT delete_old_chat_threads_and_assets()'
);
