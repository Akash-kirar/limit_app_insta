-- Expose only the fields used by the public Netlify feed.
-- Existing RLS policies restrict insertions to the signed-in owner's UUID.
grant select (id, slug, author_id, caption, image_url, location, tags, created_at)
  on public.posts to anon, authenticated;
grant select (id, name, handle, avatar_url)
  on public.profiles to anon, authenticated;
grant select (bio, location) on public.profiles to authenticated;
grant insert (slug, author_id, caption, image_url, location, tags)
  on public.posts to authenticated;
grant insert (id, name, handle, avatar_url, bio)
  on public.profiles to authenticated;
