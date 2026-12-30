import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("SUPABASE_URL:", supabaseUrl ? "OK" : "MISSING");
console.log("SERVICE_KEY:", supabaseKey ? "OK" : "MISSING");

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// DATABASE_URL postgresql://postgres.vftcgmljmwiegqcwndqx:P182902o%24%24%23%23@aws-2-us-east-1.pooler.supabase.com:6543/postgres