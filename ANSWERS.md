# Written answers (Project 91, Bookmark Manager)

Live API: https://project91-bookmark-manager.onrender.com

## 1. Predict the status code: "user saves a link"
- Prediction (before clicking Save): **201 Created**, because a new record is made.
- Check: the Render log shows `POST /api/bookmarks HTTP/1.1" 201`, followed by the application line `created bookmark 22 for user 5e06f703-...`. My prediction was right.

## 2. Log reading (Render > Logs)
| What I did in the app | Log line | Meaning |
|---|---|---|
| Opened My bookmarks | `GET /api/bookmarks?sort=-created&page=1&page_size=6 ... 200` | The list was loaded (6 per page, newest first) |
| Looked at the folder sidebar | `GET /api/folders ... 200` | Folders were loaded |
| Saved a valid link | `POST /api/bookmarks ... 201` and `created bookmark 22 for user ...` | New record created |
| Opened a bookmark | `GET /api/bookmarks/19 ... 200` | Detail page loaded |
| Deleted a bookmark | `DELETE /api/bookmarks/19 ... 200` | Record deleted |
| Changed the sorting | `GET /api/bookmarks?sort=title&page=1&page_size=6 ... 200` | List sorted by title |
| (before many requests) | `OPTIONS ... 200` | The browser asks permission first (CORS check); the server allows my Vercel site |
| Sent the bad URL with curl | `POST /api/bookmarks ... 400` | The server rejected the invalid URL |
| Asked for a missing record with curl | `GET /api/bookmarks/99999 ... 404` | Record not found |

## 3. Break it on purpose: save an invalid URL
- I tried to save the URL `google.com` (no `http://` or `https://`).
- The server returned **400 Bad Request** with this JSON:
  `{"error": "Enter a full web address starting with http:// or https:// (for example https://example.com).", "field": "url", "code": "bad_url"}`
- The form shows this message in red under the URL field, so the user sees a clear explanation, and the bookmark is not saved.
- Saving the same link twice returns 400 with `"You have already saved this link."`

## 4. Why must the rule be enforced on the server and not only in the browser?
- Browser checks can be skipped. Anyone can send a request without using my web page, for example with curl or the browser developer tools.
- Proof: I sent the invalid URL `google.com` directly to the API with curl, without the website. The server still answered **400 Bad Request**, so it protected the database by itself.
- The server is the only place we control, so it also enforces: duplicate detection, a valid login token, and that every user only sees and changes their own bookmarks.

## 5. Curl tests (one success and two failures, plus extra checks)
| # | Test | Result |
|---|---|---|
| 1 | `curl.exe -i https://project91-bookmark-manager.onrender.com/api/health` | **200 OK** `{"status": "ok"}` (success) |
| 2 | `curl.exe -i https://project91-bookmark-manager.onrender.com/api/bookmarks` (no login) | **401 Unauthorized** (failure) |
| 3 | Same URL with the header `Authorization: Bearer abc.def.ghi` | **401 Unauthorized** (failure) |
| 4 | POST `/api/bookmarks` with `{"title":"Broken","url":"google.com","folder_id":1}` and a valid token | **400 Bad Request** (invalid URL) |
| 5 | `GET /api/bookmarks/99999` with a valid token | **404 Not Found** |
| 6 | `GET /api/bookmarks?sort=title&page=1&page_size=2` with a valid token | **200 OK**, `count: 5`, `total_pages: 3`, sorted by title |