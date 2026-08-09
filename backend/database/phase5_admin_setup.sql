-- ====================================================================
-- Pramiti Phase 5: Admin Schema, Role Delegation, & RLS Security
-- ====================================================================

-- 1. Ensure profiles table has role column
ALTER TABLE IF EXISTS profiles 
ADD COLUMN IF NOT EXISTS role VARCHAR(30) DEFAULT 'user';

-- 2. Super Admin Immutable Lock Function & Trigger
CREATE OR REPLACE FUNCTION protect_super_admin_role()
RETURNS TRIGGER AS $$
BEGIN
  -- Auto assign super_admin to primary email
  IF NEW.email = 'amankumarmishra341@gmail.com' THEN
    NEW.role := 'super_admin';
  ELSIF OLD.email = 'amankumarmishra341@gmail.com' AND NEW.role <> 'super_admin' THEN
    RAISE EXCEPTION 'Super Admin account (amankumarmishra341@gmail.com) role is immutable and cannot be altered.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_super_admin ON profiles;
CREATE TRIGGER trg_protect_super_admin
BEFORE INSERT OR UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION protect_super_admin_role();

-- 3. Row Level Security Policies for Admin Metrics & Users
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'amankumarmishra341@gmail.com' OR
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('super_admin', 'admin')
  )
);

DROP POLICY IF EXISTS "Super Admin can update user roles" ON profiles;
CREATE POLICY "Super Admin can update user roles"
ON profiles FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'amankumarmishra341@gmail.com' OR
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'super_admin'
  )
);

-- 4. Initial Seed for Super Admin
INSERT INTO profiles (id, email, full_name, role)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'amankumarmishra341@gmail.com',
  'Aman Mishra',
  'super_admin'
)
ON CONFLICT (email) 
DO UPDATE SET role = 'super_admin';
