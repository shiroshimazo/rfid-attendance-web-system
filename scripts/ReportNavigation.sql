-- Run before deploying the report panel. Base-table RLS applies to each reader.
create or replace view public.report_subject_sessions with (security_invoker = true) as
select max(id) as id, schedule_id, attendance_date, time_start, time_end,
       course_code, course_name, teacher_name, program_code, year_level, section, campus,
       count(*) filter (where attendance_status = 'Present') as present,
       count(*) filter (where attendance_status = 'Late') as late,
       count(*) filter (where attendance_status = 'Absent') as absent
from public.subject_attendance
group by schedule_id, attendance_date, time_start, time_end, course_code, course_name,
         teacher_name, program_code, year_level, section, campus;

revoke all on public.report_subject_sessions from public, anon, authenticated;
grant select on public.report_subject_sessions to authenticated;

-- Optional indexes for the range report and student history sort orders.
create index if not exists attendance_records_report_order_idx
on public.attendance_records (attendance_date, time_in, id);
create index if not exists attendance_records_student_history_idx
on public.attendance_records (student_id, attendance_date desc, id desc);
