require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const seed = require('./seed-data.json');
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const ok = async (p) => { const { data, error } = await p; if (error) throw error; return data; };

async function seedDb(force) {
  if (!force) {
    const { count, error } = await sb.from('employees').select('*', { count: 'exact', head: true });
    if (error) throw error;
    if (count > 0) return false;
  }
  await ok(sb.from('rosters').delete().neq('month', ''));
  await ok(sb.from('leaves').delete().gt('id', 0));
  await ok(sb.from('brand_processes').delete().gte('id', 0));
  await ok(sb.from('brands').delete().gte('id', 0));
  await ok(sb.from('employees').delete().gte('id', 0));
  await ok(sb.from('pods').delete().gte('id', 0));
  await ok(sb.from('holidays').delete().neq('date', ''));
  await ok(sb.from('pods').insert(seed.pods));
  await ok(sb.from('employees').insert(seed.employees));
  await ok(sb.from('brands').insert(seed.brands));
  await ok(sb.from('brand_processes').insert(seed.rules));
  await ok(sb.from('leaves').insert(seed.leaves));
  await ok(sb.from('holidays').insert(seed.holidays));
  return true;
}
module.exports = { sb, ok, seedDb };
