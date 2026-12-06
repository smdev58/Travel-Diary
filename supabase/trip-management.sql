alter table public.trips add column photo_path text;
alter table public.trips add constraint trips_photo_owner check (photo_path is null or split_part(photo_path, '/', 1) = owner_id::text);
grant insert (place_name, country, description, visit_date, would_visit_again, photo_path) on public.trips to authenticated;
grant update (place_name, country, description, visit_date, would_visit_again, photo_path, photo_url) on public.trips to authenticated;
grant delete on public.trips to authenticated;
create policy "Create own trips" on public.trips for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own trips" on public.trips for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Delete own trips" on public.trips for delete to authenticated using ((select auth.uid()) = owner_id);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-photos', 'trip-photos', false, 5242880, array['image/jpeg']);
create policy "Read own trip photos" on storage.objects for select to authenticated using (bucket_id = 'trip-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Upload own trip photos" on storage.objects for insert to authenticated with check (bucket_id = 'trip-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Delete own trip photos" on storage.objects for delete to authenticated using (bucket_id = 'trip-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
