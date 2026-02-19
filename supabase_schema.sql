-- Create a table for bookmarks
create table if not exists bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  url text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table bookmarks enable row level security;

-- Set replica identity to full so that DELETE events include user_id (needed for realtime filtering)
alter table bookmarks replica identity full;

-- Policy: Users can see their own bookmarks
create policy "Users can view their own bookmarks"
on bookmarks for select
to authenticated
using (auth.uid() = user_id);

-- Policy: Users can create their own bookmarks
create policy "Users can create their own bookmarks"
on bookmarks for insert
to authenticated
with check (auth.uid() = user_id);

-- Policy: Users can delete their own bookmarks
create policy "Users can delete their own bookmarks"
on bookmarks for delete
to authenticated
using (auth.uid() = user_id);

-- Prepare for Realtime
alter publication supabase_realtime add table bookmarks;
