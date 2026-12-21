const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

let supabase = null;
if (
  process.env.NODE_ENV !== 'test' &&
  supabaseUrl &&
  supabaseKey &&
  !supabaseUrl.includes('your-project-id')
) {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });
}

module.exports = { supabase };
