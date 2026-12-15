# Bookmark Manager: Next.js client (Project 91)

Pages: `/login`, `/bookmarks` (list + folder sidebar + search + sort + pages), `/bookmarks/new`, `/bookmarks/[id]` (detail, edit, delete), `/analytics`.
Every page except login needs a Supabase login. The client sends the login token to the Django API on each request.

## Run on your laptop
1. Install Node.js (LTS) from nodejs.org.
2. In this folder: `npm install`
3. Copy `.env.example` to `.env.local` and fill in the three values.
4. Start the Django server (see `../backend/README.md`), then: `npm run dev`
5. Open http://localhost:3000 and log in with the user you created in Supabase.

## Deploy on Vercel
Import the GitHub repository, set **Root Directory** to `frontend`, add the three environment variables from `.env.example`, and deploy.
