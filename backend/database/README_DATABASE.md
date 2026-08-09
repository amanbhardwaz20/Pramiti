# Pramiti Database Setup & Security Engine Guide

This directory contains the complete database engine, security configuration, row-level security (RLS) policies, and automated maintenance scripts for **Pramiti** built on **Supabase PostgreSQL**.

---

## 📁 Directory Files

```
backend/database/
├── schema.sql           # Table schemas, extensions, super admin trigger & admin_users
├── rls_policies.sql     # Row Level Security policies for threads, messages, and admin_users
├── cron_cleanup.sql     # Automated 7-day chat thread & attachment cleanup cron engine
├── verify_db.js         # Diagnostic verification Node script
└── README_DATABASE.md   # Setup documentation
```

---

## 🛠️ Step-by-Step Supabase Setup

### Step 1: Open Supabase SQL Editor
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Select your Pramiti project.
3. In the left menu, navigate to **SQL Editor**.

---

### Step 2: Run `schema.sql`
1. Click **New Query**.
2. Copy the entire contents of [`database/schema.sql`](file:///d:/Pramiti/backend/database/schema.sql).
3. Paste into the SQL Editor and click **Run**.
4. **Result**: Creates `threads`, `messages`, and `admin_users` tables, seeds default Super Admin (`amanmishra.work@gmail.com`), creates the `protect_super_admin` trigger, and defines the non-recursive `is_admin()` helper function.

---

### Step 3: Run `rls_policies.sql`
1. Click **New Query**.
2. Copy the entire contents of [`database/rls_policies.sql`](file:///d:/Pramiti/backend/database/rls_policies.sql).
3. Paste into the SQL Editor and click **Run**.
4. **Result**: Enables Row Level Security on all tables and restricts data access based on ownership and admin roles.

---

### Step 4: Run `cron_cleanup.sql`
1. Click **New Query**.
2. Copy the entire contents of [`database/cron_cleanup.sql`](file:///d:/Pramiti/backend/database/cron_cleanup.sql).
3. Paste into the SQL Editor and click **Run**.
4. **Result**: Enables the `pg_cron` extension, creates the `delete_old_chat_threads_and_assets()` purging function, and schedules a daily cron job at midnight to delete threads and storage attachments older than 7 days.

---

## 🔍 Verifying Database Setup

Once you have executed the SQL scripts in Supabase, update your `backend/.env` with your project's Supabase credentials:

```env
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_actual_supabase_service_role_key
```

Run the Node verification diagnostic script:

```bash
cd backend
node database/verify_db.js
```

### Expected Verification Output:
```text
====================================================
🔍 Pramiti Database Connection & Schema Verification
====================================================

📡 Connecting to Supabase Project: https://your-supabase-project.supabase.co

✅ Table [threads]: Verified successfully! (Existing records: 0)
✅ Table [messages]: Verified successfully! (Existing records: 0)
✅ Table [admin_users]: Verified successfully! (Existing records: 1)

👑 Super Admin Verified: amanmishra.work@gmail.com (super_admin)

====================================================
🎉 ALL DATABASE VERIFICATION CHECKS PASSED SUCCESSFULLY!
   Pramiti database engine is fully operational.
====================================================
```
