const express = require('express'), cors = require('cors'), path = require('path');
const { sb, ok, seedDb } = require('./db');
const app = express();
app.use(cors(), express.json({ limit: '5mb' }));
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => res.status(500).json({ error: e.message }));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Everything the UI needs for one month. Auto-seeds an empty database on first call.
app.get('/api/state', wrap(async (req, res) => {
  await seedDb(false);
  const month = String(req.query.month || '');
  const [employees, brands, rules, leaves, holidays, roster] = await Promise.all([
    ok(sb.from('employees').select('*').order('id')),
    ok(sb.from('brands').select('*').order('id')),
    ok(sb.from('brand_processes').select('*').order('id')),
    ok(sb.from('leaves').select('*').order('date')),
    ok(sb.from('holidays').select('*')),
    ok(sb.from('rosters').select('*').eq('month', month).maybeSingle()),
  ]);
  res.json({ employees, brands, rules, leaves, holidays, roster });
}));

// Edit a brand-process rule (calendar, min staff, weekend min, assigned employees).
app.put('/api/rules/:id', wrap(async (req, res) => {
  const { cal, min, mw, emp_ids } = req.body;
  if (!['ALL', 'NOHOL', 'NOSUN'].includes(cal) || !Array.isArray(emp_ids) || !emp_ids.length || !(min >= 0))
    return res.status(400).json({ error: 'Invalid rule' });
  res.json(await ok(sb.from('brand_processes').update({ cal, min, mw: mw || null, emp_ids }).eq('id', req.params.id).select()));
}));

app.post('/api/leaves', wrap(async (req, res) => {
  const { employee_id, date, type } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !['L', 'CO'].includes(type)) return res.status(400).json({ error: 'Invalid leave' });
  res.json(await ok(sb.from('leaves').insert({ employee_id, date, type }).select()));
}));

app.put('/api/roster/:month', wrap(async (req, res) => {
  const { cells, cov, status } = req.body;
  res.json(await ok(sb.from('rosters').upsert({ month: req.params.month, cells, cov, status, updated_at: new Date().toISOString() }).select()));
}));

app.post('/api/reset', wrap(async (req, res) => { await seedDb(true); res.json({ ok: true }); }));

app.use(express.static(path.join(__dirname, '../public')));
app.listen(process.env.PORT || 3000, () => console.log('Roster app running on port ' + (process.env.PORT || 3000)));
