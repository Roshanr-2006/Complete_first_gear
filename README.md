# FirstGear Driving School Management System

One platform from first enquiry to licence in hand: CRM, enrollment with e-sign, constraint-safe scheduling, instructor app, progress tracking,
licence/RTO tracker, fleet, GST billing and an owner dashboard.

Stack: React + Vite + Tailwind (PWA-friendly) · Node + Express + TypeScript · PostgreSQL · JWT + bcrypt · Zod · Server-Sent Events.

## Run (Windows, no Docker needed)
Three terminals, from `D:\firstgear`:
1. `cd server; npm run db`       (embedded PostgreSQL on :5433, data in `pgdata/`)
2. `cd server; npm run seed; npm start`   (API on :4000; seed = 120 learners, 12 cars, 6 scooters, 10 instructors)
3. `cd client; npm run dev`      (http://localhost:5173)

Demo logins (password `demo1234`): owner@firstgear.in, staff@firstgear.in, instructor2@firstgear.in (Meera, woman instructor), learner@firstgear.in (Nikhil, 18/20 lessons), parent1@mail.in (his parent).

## Hard rules and where they live
| Rule | Enforced by |
|---|---|
| Instructor or car never in two lessons at once | PostgreSQL `EXCLUDE USING gist` on `tstzrange` (schema.sql) + global advisory lock + retry. `npm test` runs 30 concurrent bookings: exactly 1 wins |
| Lessons 6 AM to 8 PM, 45 min car / 30 min scooter, instructor shifts | rules.ts, scheduler.ts |
| Cancel < 3 h before still counts | `isLateCancel` (unit tested at 2h59 / 3h01) |
| 20-lesson counter | derived from lesson rows (`lessonBalance`), never a stored number |
| Extra lessons charged Rs 450 | auto invoice when balance is 0 |
| Test date >= 30 days after LL, before 6-month expiry | rules.ts + DB CHECK on `licences` + generated columns |
| Cannot book test with balance due | /api/licences PATCH |
| GST invoice with govt fees apart | invoice lines `kind: school | govt`; price treated as GST-inclusive (assumption) |
| Breakdown / sick instructor | `reassign()` moves lessons to free car/instructor, flags the rest `needs_reschedule`, notifies learners |
| Fines traced to driver | /api/fines finds the lesson using that car at that instant |

## Tests
`cd server; npm test` (rules) and `node node_modules/tsx/dist/cli.mjs src/tests/concurrency.test.ts` (API must be running).

## Assumptions (not in the brief)
GST 18% on school fees, price inclusive; govt fees Rs 200 + 300 + 200 on Car + Licence; instructor shifts morning 6-13, evening 13-20; instructor hourly rates seeded 220-320.
