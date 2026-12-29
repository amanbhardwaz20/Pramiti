import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from parent .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('====================================================');
console.log('🔍 Pramiti Database Connection & Schema Verification');
console.log('====================================================\n');

if (!supabaseUrl || !supabaseServiceRoleKey || supabaseUrl.includes('your-supabase-project')) {
  console.error('❌ Error: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not configured in .env file.');
  console.error('   Please populate SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env before running verification.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false }
});

async function verifyDatabase() {
  const tables = ['threads', 'messages', 'admin_users'];
  let allPassed = true;

  console.log(`📡 Connecting to Supabase Project: ${supabaseUrl}\n`);

  for (const tableName of tables) {
    try {
      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error(`❌ Table [${tableName}]: Verification FAILED!`);
        console.error(`   Details: ${error.message} (Code: ${error.code})`);
        allPassed = false;
      } else {
        console.log(`✅ Table [${tableName}]: Verified successfully! (Existing records: ${count ?? 0})`);
      }
    } catch (err) {
      console.error(`❌ Table [${tableName}]: Diagnostic Exception!`, err.message);
      allPassed = false;
    }
  }

  // Verify Super Admin Seed
  try {
    const { data: admin, error } = await supabase
      .from('admin_users')
      .select('email, role')
      .eq('email', 'amankumarmishra341@gmail.com')
      .maybeSingle();

    if (error) {
      console.warn(`⚠️ Super Admin Seed Check: ${error.message}`);
    } else if (admin) {
      console.log(`\n👑 Super Admin Verified: ${admin.email} (${admin.role})`);
    } else {
      console.warn(`\n⚠️ Super Admin 'amankumarmishra341@gmail.com' not found in admin_users table. Run schema.sql!`);
    }
  } catch (err) {
    console.warn(`⚠️ Super Admin Check Error:`, err.message);
  }

  console.log('\n====================================================');
  if (allPassed) {
    console.log('🎉 ALL DATABASE VERIFICATION CHECKS PASSED SUCCESSFULLY!');
    console.log('   Pramiti database engine is fully operational.');
  } else {
    console.error('❌ SOME VERIFICATION CHECKS FAILED!');
    console.error('   Please run backend/database/schema.sql in your Supabase SQL Editor.');
  }
  console.log('====================================================\n');
}

verifyDatabase();
