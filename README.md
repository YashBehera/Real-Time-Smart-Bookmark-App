# Smart Bookmark App

A real-time bookmark manager built with **Next.js 15 (App Router)**, **Supabase** (Auth, Database, Realtime), and **Tailwind CSS**.

## Features

- **Google OAuth**: Secure sign-in without passwords.
- **Private Bookmarks**: Row Level Security (RLS) ensures users only see their own data.
- **Real-time Updates**: Bookmarks sync instantly across devices/tabs using Supabase Realtime.
- **Apple-inspired UI**: Minimalist, glassmorphic design with smooth animations and dark mode support.
- **Optimistic UI**: Instant feedback on interactions like deletion.

## Tech Stack

- **Framework**: Next.js 15
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

1.  **Clone the repo** and install dependencies:
    ```bash
    npm install
    ```

2.  **Set up Environment Variables**:
    Create `.env.local` and add:
    ```bash
    NEXT_PUBLIC_SUPABASE_URL=your_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## Challenges & Solutions

During the development of this application, I encountered and solved several key challenges:

### 1. Next.js 15 Async Cookies API
**Problem:**
I encountered a `TypeError: cookieStore.get is not a function` error. This happens because in Next.js 15+, the `cookies()` API is asynchronous, but my initial Supabase server client implementation treated it as synchronous.

**Solution:**
I updated `src/utils/supabase/server.ts` to `await cookies()` before using it, and consequently made the `createClient` function asynchronous. I then updated all server components (e.g., `page.tsx`) and route handlers (e.g., `auth/callback/route.ts`) to `await createClient()`.

### 2. Real-time DELETE Events with RLS
**Problem:**
While `INSERT` events were syncing correctly between tabs, `DELETE` events were not updating the UI in other tabs. This is because I enabled Row Level Security (RLS) and filtered real-time events by `user_id` for security (`filter: user_id=eq.${user.id}`). However, by default, PostgreSQL `DELETE` events only contain the primary key, not the `user_id`, so the filter was failing to match.

**Solution:**
I enabled `replica identity full` on the `bookmarks` table. This instructs Postgres to include the entire row data in the delete event payload, allowing the `user_id` filter to work correctly.
```sql
alter table bookmarks replica identity full;
```

### 3. UI Latency on Deletion
**Problem:**
Deleting a bookmark felt sluggish because the UI waited for the server response before removing the item from the list.

**Solution:**
I implemented **Optimistic UI Updates**. When a user clicks delete, I immediately remove the item from the local state so the UI feels instant. If the API call fails (rare), I revert the change and show an error.

### 4. Google OAuth Configuration
**Problem:**
I faced an `Unsupported provider` error when trying to sign in.

**Solution:**
This was due to the Google provider not being enabled in the Supabase dashboard. I walked through the process of creating a Google Cloud Project, obtaining the Client ID and Secret, and configuring them in Supabase, along with setting the correct Redirect URL (`/auth/callback`).
