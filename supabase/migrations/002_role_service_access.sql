begin;

grant select on public.appointment_settings,
  public.appointment_content,
  public.appointment_directions,
  public.appointment_services,
  public.appointment_schedule,
  public.appointment_schedule_exceptions,
  public.appointment_reviews,
  public.appointment_faq,
  public.appointment_events,
  public.appointment_terms_cache
to authenticated;

grant insert, update, delete on public.appointment_settings,
  public.appointment_content,
  public.appointment_directions,
  public.appointment_services,
  public.appointment_schedule,
  public.appointment_schedule_exceptions,
  public.appointment_reviews,
  public.appointment_faq,
  public.appointment_events,
  public.appointment_terms_cache
to authenticated;

drop policy if exists "Appointment: authenticated read settings" on public.appointment_settings;
create policy "Appointment: authenticated read settings" on public.appointment_settings
  for select to authenticated using (true);
drop policy if exists "Appointment: authenticated read content" on public.appointment_content;
create policy "Appointment: authenticated read content" on public.appointment_content
  for select to authenticated using (true);
drop policy if exists "Appointment: authenticated read published directions" on public.appointment_directions;
create policy "Appointment: authenticated read published directions" on public.appointment_directions
  for select to authenticated using (is_published = true);
drop policy if exists "Appointment: authenticated read published services" on public.appointment_services;
create policy "Appointment: authenticated read published services" on public.appointment_services
  for select to authenticated using (is_published = true);
drop policy if exists "Appointment: authenticated read schedule" on public.appointment_schedule;
create policy "Appointment: authenticated read schedule" on public.appointment_schedule
  for select to authenticated using (true);
drop policy if exists "Appointment: authenticated read schedule exceptions" on public.appointment_schedule_exceptions;
create policy "Appointment: authenticated read schedule exceptions" on public.appointment_schedule_exceptions
  for select to authenticated using (true);
drop policy if exists "Appointment: authenticated read published reviews" on public.appointment_reviews;
create policy "Appointment: authenticated read published reviews" on public.appointment_reviews
  for select to authenticated using (is_published = true);
drop policy if exists "Appointment: authenticated read published faq" on public.appointment_faq;
create policy "Appointment: authenticated read published faq" on public.appointment_faq
  for select to authenticated using (is_published = true);
drop policy if exists "Appointment: authenticated read published events" on public.appointment_events;
create policy "Appointment: authenticated read published events" on public.appointment_events
  for select to authenticated using (is_published = true);
drop policy if exists "Appointment: authenticated read terms cache" on public.appointment_terms_cache;
create policy "Appointment: authenticated read terms cache" on public.appointment_terms_cache
  for select to authenticated using (true);

do $$
declare
  v_table text;
  v_tables text[] := array[
    'appointment_settings',
    'appointment_content',
    'appointment_directions',
    'appointment_services',
    'appointment_schedule',
    'appointment_schedule_exceptions',
    'appointment_reviews',
    'appointment_faq',
    'appointment_events',
    'appointment_terms_cache'
  ];
begin
  foreach v_table in array v_tables loop
    execute format('drop policy if exists cc_service_access_gate on public.%I', v_table);
    execute format(
      'create policy cc_service_access_gate on public.%I as restrictive for all to anon, authenticated '
      'using ((select public.cc_maintenance_gate(%L))) '
      'with check ((select public.cc_maintenance_gate(%L)))',
      v_table, 'appointment', 'appointment'
    );
    execute format('drop policy if exists appointment_control_center_admin on public.%I', v_table);
    execute format(
      'create policy appointment_control_center_admin on public.%I for all to authenticated '
      'using ((select public.cc_can_manage_ecosystem())) '
      'with check ((select public.cc_can_manage_ecosystem()))',
      v_table
    );
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
