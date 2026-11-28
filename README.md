# Smart Roster Management System

Browser-based roster tool for an ops team managing 25 D2C brands, 33 employees, 4 pods. It generates a monthly roster, validates it, flags coverage gaps with explanations, and suggests fixes when something changes.

**Live app:** `<paste deployed URL>`  |  **Stack:** Node.js + Express API, Supabase (Postgres), vanilla JS frontend in `public/` (`index.html`, `style.css`, `script.js`)

## Run / deploy
1. Create a Supabase project, open the SQL editor and run `server/schema.sql`.
2. `cp .env.example .env` and fill `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` (Project Settings, API, service_role key). Keep this key server-side only.
3. `npm install`, then `npm start` (the first request auto-seeds the sample data; `npm run seed` or the Reset button re-seeds). Open http://localhost:3000.
4. Deploy: push to GitHub, create a Render (or Railway) Web Service with build `npm install`, start `npm start`, and set the same env vars.

## Backend
- `GET /api/state?month=YYYY-MM` returns employees, brands, rules, leaves, holidays and the saved roster.
- `PUT /api/rules/:id` edits a brand-process rule and its assigned employees. `POST /api/leaves` adds leave. `PUT /api/roster/:month` saves the roster (cells, cross-covers, publish status). `POST /api/reset` re-seeds.
- Tables: pods, employees, brands, brand_processes (calendar, min staff, weekend min, emp_ids), leaves, holidays, rosters (jsonb per month). RLS is on; only the server's service key writes.
- Scheduling logic (generator, validator, suggestions) runs in the browser (`public/script.js`) and the result is persisted. If the API is unreachable the UI still works in local-only mode.

## Approach note (for the email)
Employees, brands, processes and pods are plain config data, separate from the scheduling engine. A generator assigns weekly offs under hard constraints (coverage, leave, max 6 working days in a row) and soft ones (preferences, staggering), and a single validator re-checks every roster, whether auto-generated or hand-edited. Gaps are never hidden: they are flagged with a reason and ranked fix suggestions.

## Data model
- **Employee**: id, name, pod, isLead, preferred weekly off.
- **Brand** and **BrandProcess**: each brand has one or more processes (CS, ACC, NDR, RET), each with a calendar (`ALL` = 365 days, `NOHOL` = every day except public holidays, `NOSUN` = Sundays and holidays off), `min` staff, and optional `weekend min`.
- **Assignment**: the list of employees on a BrandProcess. One employee can sit on several (employee 19 works two brands), and several employees can share one process.
- **Leave**: employee, date, type (planned or comp-off). **Holidays**: date map.
- **Roster**: per employee per day a status (`W`, `WO`, `PH`, `L`, `CO`, `X`) plus a `locked` flag for manual edits.
- The brand operating calendar (`open()`) is deliberately separate from the employee's status, so a brand can be open on Sunday while a given employee is off.
- All of this is editable in the UI (Rules and assignments panel) without code changes.

## Tell Us How You Think
1. **Modelling.** Pods own employees. Brands own BrandProcesses. Assignments link employees to BrandProcesses many-to-many. Coverage is always computed per BrandProcess per date, never per employee.
2. **Generation and verification.** For each employee, rolling windows of 7 days must contain a rest day (existing leave, holiday or closed day counts, otherwise a weekly off is placed). The day for each weekly off is chosen by cost: a huge penalty if it breaks min coverage, then small penalties for missing the preferred day, stacking offs within one brand, and crowding the team on one day. Employees with the fewest backups are scheduled first. The validator then recomputes every issue from scratch: coverage gaps, runs of 7+ working days, preference violations (warning), single-point-of-failure brands (info).
3. **Single vs multi-employee brands.** Single-resource brands are scheduled first because they have no slack. They are flagged as a single point of failure. When such an employee takes a weekly off on an open day, the generator auto-assigns a pod buddy with the same process skill as cross-cover (one brand per buddy per day). Leave-caused gaps are not auto-covered and stay as errors. Multi-employee brands get their offs staggered so remaining staff keep coverage (for example Beautique needs 2 of 3 people on weekends).
4. **Sole employee unavailable.** The day shows as a red gap in the coverage row and in the Issues list with who is assigned and their status. "Suggest fixes" offers, ranked by remaining errors: a swap or comp-off from a person on weekly off, or cross-cover from someone with the same process skill and spare capacity (same pod preferred). If nothing works it says a human decision is needed.
5. **Conflicts and insufficient staffing.** Mandatory rules (coverage, leave, max consecutive days) beat preferences, and the warning says so. An unsatisfiable day is never silently "fixed": it stays as an ERROR, and Publish asks for an override reason.
6. **Automated vs human.** Automated: weekly-off placement, validation, fix ranking. Human: approving leave, applying a fix, manual edits (locked cells survive regeneration), and the publish override. Cross-cover and comp-off pay are business decisions, so the tool recommends but does not apply them on its own.
7. **If the team and brands doubled.** Move the engine to a backend with a Postgres database (indexes on employee, brandProcess, date), run generation as a background job, and replace the greedy cost heuristic with a CP-SAT solver for global optimality. Add roles for pod leads and multi-tenant isolation.
8. **One more week.** Automated tests (Vitest) for the engine, a persistent database and auth, an approval workflow with notifications, alternative-plan comparison, skill tags and allocation percentages for overload detection, and proper Excel export.

## Assumptions
- Max 6 consecutive working days; 1 weekly off per 7 days; closed days and public holidays count as rest.
- Holidays in the sample are Christmas, New Year and Republic Day; edit the `HOL` map in the script.
- Leave is not offset against the weekly off, and leave days count as rest for the consecutive-days rule.
- Cross-cover requires the same process skill and spare capacity on that day.

## Known limitations
- Employees and brands are seeded in the database but edited only through SQL or the Supabase dashboard; the UI edits rules, assignments and leaves. No auth, so anyone with the URL can edit. No automated test suite yet. CSV export is copy-to-clipboard. Greedy heuristic, not a global optimiser.

## Demo script (3-5 min)
1. Open the app, pick December 2026, click **Generate roster**. Explain the stats row and legend.
2. Switch tabs: Company, Pod, Brand (pick Beautique, weekend 2/3 coverage) and a single-resource brand (365-day) to show different calendars.
3. Show Issues: the seeded gaps (sole resource on leave, Trendora both CS staff on leave on 6 Dec). Click **Suggest fixes**, **Apply**, and watch the error count drop.
4. Change flow: click **Demo: Sunday leave for a sole resource**, show the before/after panel and the new gap, then apply a suggested fix.
5. Edit rules: change a brand's min staff or remove an assignment in **Rules and assignments**, show the roster revalidate.
6. Try **Publish** with errors to show the override prompt, then close with the 8 answers above.
