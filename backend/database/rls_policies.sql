-- ====================================================================
-- Pramiti Row Level Security (RLS) Policies
-- Target Environment: Supabase PostgreSQL
-- ====================================================================

-- 1. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Clean up existing policies if any
DROP POLICY IF EXISTS "Users and Admins can view threads" ON public.threads;
DROP POLICY IF EXISTS "Users can insert own threads" ON public.threads;
DROP POLICY IF EXISTS "Users can update own threads" ON public.threads;
DROP POLICY IF EXISTS "Users and Admins can delete threads" ON public.threads;

DROP POLICY IF EXISTS "Users and Admins can view messages" ON public.messages;
DROP POLICY IF EXISTS "Users can insert messages to own threads" ON public.messages;
DROP POLICY IF EXISTS "Users can update messages in own threads" ON public.messages;
DROP POLICY IF EXISTS "Users and Admins can delete messages" ON public.messages;

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Super Admin can manage admin_users" ON public.admin_users;

-- ====================================================================
-- 2. Policies for THREADS Table
-- ====================================================================

-- SELECT: Users can view their own threads, Admins can view all threads
CREATE POLICY "Users and Admins can view threads"
ON public.threads FOR SELECT
USING (
    auth.uid() = user_id OR public.is_admin()
);

-- INSERT: Users can create threads for themselves
CREATE POLICY "Users can insert own threads"
ON public.threads FOR INSERT
WITH CHECK (
    auth.uid() = user_id
);

-- UPDATE: Users can update their own threads
CREATE POLICY "Users can update own threads"
ON public.threads FOR UPDATE
USING (
    auth.uid() = user_id
)
WITH CHECK (
    auth.uid() = user_id
);

-- DELETE: Users can delete their own threads, Admins can delete any thread
CREATE POLICY "Users and Admins can delete threads"
ON public.threads FOR DELETE
USING (
    auth.uid() = user_id OR public.is_admin()
);

-- ====================================================================
-- 3. Policies for MESSAGES Table
-- ====================================================================

-- SELECT: View messages belonging to owned threads or if Admin
CREATE POLICY "Users and Admins can view messages"
ON public.messages FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.threads t
        WHERE t.id = messages.thread_id
          AND (t.user_id = auth.uid() OR public.is_admin())
    )
);

-- INSERT: Insert messages into owned threads
CREATE POLICY "Users can insert messages to own threads"
ON public.messages FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.threads t
        WHERE t.id = messages.thread_id
          AND t.user_id = auth.uid()
    )
);

-- UPDATE: Update messages in owned threads
CREATE POLICY "Users can update messages in own threads"
ON public.messages FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.threads t
        WHERE t.id = messages.thread_id
          AND t.user_id = auth.uid()
    )
);

-- DELETE: Delete messages in owned threads or if Admin
CREATE POLICY "Users and Admins can delete messages"
ON public.messages FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.threads t
        WHERE t.id = messages.thread_id
          AND (t.user_id = auth.uid() OR public.is_admin())
    )
);

-- ====================================================================
-- 4. Policies for ADMIN_USERS Table
-- ====================================================================

-- SELECT: Admins can view admin list
CREATE POLICY "Admins can view admin_users"
ON public.admin_users FOR SELECT
USING (
    public.is_admin()
);

-- ALL (INSERT/UPDATE/DELETE): Only Super Admin (amankumarmishra341@gmail.com) can manage admin users
CREATE POLICY "Super Admin can manage admin_users"
ON public.admin_users FOR ALL
USING (
    NULLIF(current_setting('request.jwt.claims', true)::json->>'email', '') = 'amankumarmishra341@gmail.com'
)
WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true)::json->>'email', '') = 'amankumarmishra341@gmail.com'
);
