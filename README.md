# Bookmark Manager (Project 91)

Client-Server Programming CAT by TUYIZERE Federance.

## Live links
- Frontend: https://project91-bookmark-manager-jvd4.vercel.app
- Backend API health check: https://project91-bookmark-manager.onrender.com/api/health
- Note: the backend runs on a free plan and sleeps when idle. The first request can take up to a minute.

## Architecture
- Frontend: Next.js (folder `frontend`), deployed on Vercel
- Backend: Django API (folder `backend`), deployed on Render
- Database and login: Supabase (Postgres with Row Level Security, Supabase Auth). SQL scripts in `database/`

## Features
- Anyone can create their own account with the Sign up form, then log in (Supabase Auth, role: user)
- Create, list, view, edit and delete bookmarks (title, URL, folder)
- Folder sidebar with search, sorting and pagination
- Analytics: bookmarks per folder
- Server rules: URL validation, duplicate detection, 400 for bad input, 404 for missing records
- Each user only sees their own data
- Loading, empty and error states

## API endpoints
All under `/api`. A login token is required except for `/health`.

- GET /health
- GET /me
- GET, POST /folders
- GET, POST /bookmarks
- GET, PATCH, DELETE /bookmarks/{id}
- GET /analytics/bookmarks-per-folder

## Testing
See `backend/CURL_TESTS.md` for the curl commands and `ANSWERS.md` for the written answers.

## Run locally
- Backend: copy `backend/.env.example` to `backend/.env`, then run `pip install -r requirements.txt` and `python manage.py runserver 8000`.
- Frontend: copy `frontend/.env.example` to `frontend/.env.local`, then run `npm install` and `npm run dev`.