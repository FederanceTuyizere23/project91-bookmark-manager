-- =====================================================================
-- Sample data: 3 folders and 10 bookmarks.
-- Run this AFTER you have created a user (Authentication > Users > Add user).
-- It adds the data to the first user in the project.
-- =====================================================================
do $$
declare
  uid uuid := (select id from auth.users order by created_at limit 1);
  f_school bigint;
  f_tools  bigint;
  f_news   bigint;
begin
  if uid is null then
    raise exception 'No user found. Create a user first in Authentication > Users.';
  end if;

  insert into public.folders (user_id, name) values (uid, 'School') returning id into f_school;
  insert into public.folders (user_id, name) values (uid, 'Tools')  returning id into f_tools;
  insert into public.folders (user_id, name) values (uid, 'News')   returning id into f_news;

  insert into public.bookmarks (user_id, folder_id, title, url) values
    (uid, f_school, 'University of Rwanda',   'https://www.ur.ac.rw'),
    (uid, f_school, 'W3Schools',              'https://www.w3schools.com'),
    (uid, f_school, 'MDN Web Docs',           'https://developer.mozilla.org'),
    (uid, f_school, 'Python Documentation',   'https://docs.python.org'),
    (uid, f_tools,  'GitHub',                 'https://github.com'),
    (uid, f_tools,  'Figma',                  'https://www.figma.com'),
    (uid, f_tools,  'Supabase',               'https://supabase.com'),
    (uid, f_tools,  'Vercel',                 'https://vercel.com'),
    (uid, f_news,   'Hacker News',            'https://news.ycombinator.com'),
    (uid, f_news,   'BBC News',               'https://www.bbc.com/news');
end $$;
