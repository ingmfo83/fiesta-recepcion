import { createClient } from "@supabase/supabase-js";

console.log("SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL ? "OK" : "MISSING");
console.log("SERVICE_KEY:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "OK" : "MISSING");

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// DATABASE_URL postgresql://postgres.vftcgmljmwiegqcwndqx:P182902o%24%24%23%23@aws-2-us-east-1.pooler.supabase.com:6543/postgres