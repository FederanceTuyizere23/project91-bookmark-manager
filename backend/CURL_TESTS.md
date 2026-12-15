# Testing the API with curl (Windows Command Prompt)

Run the Django server first (`python manage.py runserver 8000`), keep its window visible,
and run these commands in a **second** Command Prompt window. On Windows use `curl.exe`.

## Step 0: get a login token (your Supabase email and password)
Replace the three values in capitals. The publishable key is in Supabase > Project Settings > API Keys.

    curl.exe -s -X POST "https://YOUR-PROJECT-REF.supabase.co/auth/v1/token?grant_type=password" -H "apikey: YOUR_PUBLISHABLE_KEY" -H "Content-Type: application/json" -d "{\"email\":\"YOUR_EMAIL\",\"password\":\"YOUR_PASSWORD\"}"

Copy the long text after `"access_token":"` up to the next quote. That is your TOKEN. It expires after about an hour.

## Test 1: SUCCESS, create a bookmark  (expected: 201 Created)

    curl.exe -i -X POST http://localhost:8000/api/bookmarks -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d "{\"title\":\"Khan Academy\",\"url\":\"https://www.khanacademy.org\",\"folder_id\":1}"

## Test 2: FAILURE, invalid URL  (expected: 400 Bad Request)
This proves the rule is enforced on the server: the browser page is not involved at all.

    curl.exe -i -X POST http://localhost:8000/api/bookmarks -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d "{\"title\":\"Broken\",\"url\":\"google.com\",\"folder_id\":1}"

## Test 3: FAILURE, no login  (expected: 401 Unauthorized)

    curl.exe -i http://localhost:8000/api/bookmarks

## More tests
Duplicate link (400): repeat Test 1 a second time.
Missing bookmark (404):

    curl.exe -i http://localhost:8000/api/bookmarks/99999 -H "Authorization: Bearer TOKEN"

Sorting and pagination:

    curl.exe "http://localhost:8000/api/bookmarks?sort=title&page=1&page_size=3" -H "Authorization: Bearer TOKEN"

Bookmarks per folder (analytics):

    curl.exe http://localhost:8000/api/analytics/bookmarks-per-folder -H "Authorization: Bearer TOKEN"

## Results I got when testing (example)
- Test 1: `HTTP/1.1 201 Created` with the new bookmark as JSON
- Test 2: `HTTP/1.1 400 Bad Request` with `{"error": "Enter a full web address starting with http:// or https:// ...", "field": "url", "code": "bad_url"}`
- Test 3: `HTTP/1.1 401 Unauthorized` with `{"error": "Please log in first.", "code": "not_logged_in"}`
