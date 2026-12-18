-- Keep the post media bucket aligned with the client upload limits.
update storage.buckets
set
  file_size_limit = 2097152,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/ogg'
  ]::text[]
where id = 'post-images';

-- Public buckets still need object policies for authenticated operations such
-- as listing or replacing files in an owner's folder.
drop policy if exists "authenticated users read own post images" on storage.objects;
create policy "authenticated users read own post images"
on storage.objects for select to authenticated
using (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "authenticated users update own post images" on storage.objects;
create policy "authenticated users update own post images"
on storage.objects for update to authenticated
using (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
