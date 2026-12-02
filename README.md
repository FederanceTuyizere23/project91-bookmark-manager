# Bookmark Manager (Project 91)

Client-Server Programming assignment by TUYIZERE Federance.

A web app to save links, tag them, mark favorites, search and filter.

## Architecture
- **Client:** `public/index.html` (HTML, CSS, JavaScript). Calls the API with `fetch()`.
- **Server:** serverless functions in `api/` (Node.js), hosted on Vercel.
- **Database:** PostgreSQL (Neon, connected through Vercel Storage). The `bookmarks` table is created automatically.

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/bookmarks?q=&tag=&favorite=1 | List, search, filter |
| POST | /api/bookmarks | Create |
| PUT | /api/bookmarks/{id} | Update |
| DELETE | /api/bookmarks/{id} | Delete |

## Project structure
```
api/bookmarks/index.js   GET list, POST create
api/bookmarks/[id].js    PUT update, DELETE delete
lib/db.js                PostgreSQL connection + table creation
lib/helpers.js           validation and JSON formatting
public/index.html        the client page
package.json             dependency: pg
```

## Deploy
1. Push this folder to a GitHub repository.
2. On vercel.com choose Add New > Project, import the repository, and click Deploy.
3. In the Vercel project open the Storage tab, create a Neon Postgres database and connect it to the project. This adds the `DATABASE_URL` variable.
4. Redeploy (Deployments > the latest one > Redeploy). Open the project URL.
