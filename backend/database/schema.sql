-- ====================================================================
-- Pramiti PostgreSQL Schema Initialization Script
-- Target Environment: Supabase PostgreSQL
-- ====================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Threads Table
CREATE TABLE IF NOT EXISTS public.threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'New Conversation',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast thread lookups by user
CREATE INDEX IF NOT EXISTS idx_threads_user_id ON public.threads(user_id);
CREATE INDEX IF NOT EXISTS idx_threads_created_at ON public.threads(created_at);

-- 3. Create Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    thread_id UUID NOT NULL REFERENCES public.threads(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    model_used TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast message retrieval by thread
CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON public.messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);

-- 4. Create Admin Users Table
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin')),
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Seed Default Super Admin
INSERT INTO public.admin_users (email, role)
VALUES ('amankumarmishra341@gmail.com', 'super_admin')
ON CONFLICT (email) DO NOTHING;

-- 6. Trigger Function to Protect Super Admin Row from Edits / Deletions
CREATE OR REPLACE FUNCTION public.protect_super_admin_func()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.email = 'amankumarmishra341@gmail.com' OR OLD.role = 'super_admin') THEN
        RAISE EXCEPTION 'Super Admin user (%) cannot be updated or deleted.', OLD.email;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS protect_super_admin ON public.admin_users;

CREATE TRIGGER protect_super_admin
BEFORE UPDATE OR DELETE ON public.admin_users
FOR EACH ROW
EXECUTE FUNCTION public.protect_super_admin_func();

-- 7. Non-recursive Admin Security Helper Function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
DECLARE
    current_email TEXT;
    is_admin_user BOOLEAN := FALSE;
BEGIN
    -- Extract email from JWT app_metadata / claims safely
    current_email := NULLIF(current_setting('request.jwt.claims', true)::json->>'email', '');

    IF current_email IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Check if email exists in admin_users table
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users
        WHERE email = current_email
    ) INTO is_admin_user;

    RETURN is_admin_user;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 8. Grant Schema Permissions to API Roles
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;

