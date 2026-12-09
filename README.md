# Bookmark Manager (Project 91)

Client-Server Programming assignment by TUYIZERE Federance.
Features follow the Frontend Mentor "Bookmark manager app" challenge.

## Features
- Add bookmarks with title, description, website URL and tags
- View bookmark details: favicon, title, URL, description, tags, view count, last visited date, date added
- Search by title, filter by one or several tags (sidebar), reset filters
- Pin / unpin, archive / restore, edit, delete archived bookmarks
- Copy URL to clipboard, visit a site (counts views and last visit)
- Sort by recently added, recently visited, most visited
- Light and dark theme, responsive layout (sidebar becomes a menu on small screens)
- Server-side validation with clear error messages

## Architecture
- **Client:** `public/index.html` (HTML, CSS, JavaScript). Calls the API with `fetch()`.
- **Server:** serverless functions in `api/` (Node.js), hosted on Vercel.
- **Database:** PostgreSQL (Neon, connected through the Vercel Marketplace). The `bookmarks` table is created and upgraded automatically.

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/bookmarks?archived=0&q=&tags=a,b&sort=recent | List, search, filter, sort (also returns tag counts) |
| POST | /api/bookmarks | Create |
| PUT | /api/bookmarks/{id} | Edit title, description, URL, tags |
| PATCH | /api/bookmarks/{id} | Pin / unpin, archive / restore, record a visit |
| DELETE | /api/bookmarks/{id} | Delete permanently |

## Project structure
```
api/bookmarks/index.js   GET list, POST create
api/bookmarks/[id].js    PUT edit, PATCH pin/archive/visit, DELETE
lib/db.js                PostgreSQL connection + table creation/upgrade
lib/helpers.js           validation and JSON formatting
public/index.html        the client page
package.json             dependency: pg
```

## Deploy
1. Push this folder to a GitHub repository.
2. On vercel.com choose Add New > Project, import the repository, and click Deploy.
3. Add a Neon Postgres database from the Vercel Marketplace and connect it to the project. This adds the `DATABASE_URL` variable.
4. Redeploy and open the project URL.
