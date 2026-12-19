export {};
import { q, pool } from '../db.js';
console.log(await q(`SELECT l.id,l.name,e.course_code,e.lessons_total,(SELECT count(*) FROM lessons x WHERE x.enrollment_id=e.id AND x.status='completed')::int done FROM learners l JOIN enrollments e ON e.learner_id=l.id WHERE l.user_id IS NOT NULL`)); await pool.end();

