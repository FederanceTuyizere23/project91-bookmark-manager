# Bookmark Manager: Django API (Project 91)

Server for the Bookmark Manager. Next.js (frontend) calls it, it reads and writes the
Supabase database, and it checks the Supabase login token before every protected action.

## Endpoints (all JSON; send `Authorization: Bearer <Supabase access token>`)
| Method | Path | What it does | Status codes |
|---|---|---|---|
| GET | /api/health | Is the server up (no login) | 200 |
| GET | /api/me | Who am I (id, email, role `user`) | 200, 401 |
| GET | /api/folders | Folders with bookmark counts | 200, 401 |
| POST | /api/folders | Create a folder | 201, 400, 401 |
| GET | /api/bookmarks?folder=&q=&sort=&page=&page_size= | List, search, sort, paginate | 200, 400, 401 |
| POST | /api/bookmarks | Create (title, url, folder_id) | 201, 400, 401 |
| GET | /api/bookmarks/{id} | One bookmark | 200, 401, 404 |
| PATCH | /api/bookmarks/{id} | Change title, url or folder_id | 200, 400, 401, 404 |
| DELETE | /api/bookmarks/{id} | Delete | 200, 401, 404 |
| GET | /api/analytics/bookmarks-per-folder | Count of bookmarks in each folder | 200, 401 |

Sort values: `created`, `-created` (default), `title`, `-title`. Page size 1 to 50 (default 10).

## Server rules
- URL must start with http:// or https://, have a real host name, no spaces, no username or password. It is stored in one standard form (lower-case host, no trailing slash, no #fragment).
- Duplicate links for the same user are rejected with 400 (`"code": "duplicate"`).
- Title 1 to 150 characters, folder names 1 to 60 characters and unique per user.
- A user can only see and change their own folders and bookmarks (other people's records answer 404).

## Run on your laptop (Windows)
1. Open a terminal in the `backend` folder.
2. `python -m venv .venv`
3. `.venv\Scripts\activate.bat`  (in Command Prompt; in PowerShell use `.venv\Scripts\Activate.ps1`)
4. `pip install -r requirements.txt`
5. Copy `.env.example` to `.env` and fill in the values (see the comments inside).
6. `python manage.py runserver 8000`
7. Open http://localhost:8000/api/health. You should see `{"status": "ok"}`.

Every request appears in this terminal, for example `"POST /api/bookmarks HTTP/1.1" 201`.

## Deploy on Vercel
Vercel finds `manage.py` and runs the app by itself. Add these Environment Variables in the Vercel project:
`DATABASE_URL`, `SUPABASE_URL`, `FRONTEND_ORIGINS` (the address of the Next.js site), `DJANGO_SECRET_KEY`.
