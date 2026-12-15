import json
import logging
import math

from django.db import IntegrityError
from django.db.models import Count, Q
from django.http import JsonResponse

from .auth import login_required
from .models import Bookmark, Folder
from .validators import Invalid, clean_folder_name, clean_int, clean_title, clean_url

log = logging.getLogger("bookmarks_api")

SORTS = {
    "created": "created_at",
    "-created": "-created_at",
    "title": "title",
    "-title": "-title",
}


# ---------- helpers ----------
def fail(status, message, **extra):
    return JsonResponse({"error": message, **extra}, status=status)


def invalid_response(err):
    return fail(400, err.message, field=err.field, code=err.code)


def read_json(request):
    try:
        data = json.loads(request.body or b"{}")
    except (ValueError, UnicodeDecodeError):
        raise Invalid("body", "Request body must be valid JSON.", "bad_json")
    if not isinstance(data, dict):
        raise Invalid("body", "Request body must be a JSON object.", "bad_json")
    return data


def bookmark_json(b):
    return {
        "id": b.id,
        "title": b.title,
        "url": b.url,
        "folder_id": b.folder_id,
        "folder": b.folder.name,
        "created_at": b.created_at.isoformat(),
    }


def own_folder(request, folder_id):
    """The folder, but only if it belongs to the logged-in user."""
    return Folder.objects.filter(id=folder_id, user_id=request.user_id).first()


def duplicate_error(existing_id):
    return fail(
        400,
        "You have already saved this link.",
        field="url",
        code="duplicate",
        existing_id=existing_id,
    )


# ---------- who am I ----------
@login_required
def me(request):
    if request.method != "GET":
        return fail(405, "Method not allowed.")
    return JsonResponse({"id": request.user_id, "email": request.user_email, "role": "user"})


def health(request):
    return JsonResponse({"status": "ok"})


# ---------- folders ----------
@login_required
def folders(request):
    if request.method == "GET":
        rows = (
            Folder.objects.filter(user_id=request.user_id)
            .annotate(count=Count("bookmarks"))
            .order_by("name")
        )
        return JsonResponse([{"id": f.id, "name": f.name, "count": f.count} for f in rows], safe=False)

    if request.method == "POST":
        try:
            name = clean_folder_name(read_json(request).get("name"))
        except Invalid as err:
            return invalid_response(err)
        if Folder.objects.filter(user_id=request.user_id, name__iexact=name).exists():
            return fail(400, "You already have a folder with this name.", field="name", code="duplicate")
        try:
            folder = Folder.objects.create(user_id=request.user_id, name=name)
        except IntegrityError:
            return fail(400, "You already have a folder with this name.", field="name", code="duplicate")
        return JsonResponse({"id": folder.id, "name": folder.name, "count": 0}, status=201)

    return fail(405, "Method not allowed.")


# ---------- bookmarks: list + create ----------
@login_required
def bookmarks(request):
    if request.method == "GET":
        return list_bookmarks(request)
    if request.method == "POST":
        return create_bookmark(request)
    return fail(405, "Method not allowed.")


def list_bookmarks(request):
    params = request.GET
    try:
        page = clean_int(params.get("page", 1), "page")
        page_size = clean_int(params.get("page_size", 10), "page_size", 1, 50)
        folder_id = clean_int(params["folder"], "folder") if params.get("folder") else None
    except Invalid as err:
        return invalid_response(err)
    sort = params.get("sort", "-created")
    if sort not in SORTS:
        return fail(400, f"sort must be one of: {', '.join(SORTS)}.", field="sort", code="bad_sort")

    queryset = Bookmark.objects.filter(user_id=request.user_id).select_related("folder")
    if folder_id:
        queryset = queryset.filter(folder_id=folder_id)
    search = params.get("q", "").strip()
    if search:
        queryset = queryset.filter(Q(title__icontains=search) | Q(url__icontains=search))

    total = queryset.count()
    start = (page - 1) * page_size
    rows = queryset.order_by(SORTS[sort], "-id")[start : start + page_size]
    return JsonResponse(
        {
            "count": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, math.ceil(total / page_size)),
            "results": [bookmark_json(b) for b in rows],
        }
    )


def create_bookmark(request):
    try:
        data = read_json(request)
        title = clean_title(data.get("title"))
        url = clean_url(data.get("url"))
        folder_id = clean_int(data.get("folder_id"), "folder_id")
    except Invalid as err:
        return invalid_response(err)

    folder = own_folder(request, folder_id)
    if folder is None:
        return fail(400, "That folder does not exist.", field="folder_id", code="bad_folder")
    existing = Bookmark.objects.filter(user_id=request.user_id, url=url).first()
    if existing:
        return duplicate_error(existing.id)
    try:
        bookmark = Bookmark.objects.create(user_id=request.user_id, folder=folder, title=title, url=url)
    except IntegrityError:
        return fail(400, "You have already saved this link.", field="url", code="duplicate")
    log.info("created bookmark %s for user %s", bookmark.id, request.user_id)
    return JsonResponse(bookmark_json(bookmark), status=201)


# ---------- bookmarks: detail, update, delete ----------
@login_required
def bookmark_detail(request, bookmark_id):
    bookmark = (
        Bookmark.objects.filter(id=bookmark_id, user_id=request.user_id).select_related("folder").first()
    )
    if bookmark is None:
        return fail(404, "Bookmark not found.", code="not_found")

    if request.method == "GET":
        return JsonResponse(bookmark_json(bookmark))

    if request.method == "PATCH":
        try:
            data = read_json(request)
            changed = False
            if "title" in data:
                bookmark.title = clean_title(data["title"])
                changed = True
            if "url" in data:
                bookmark.url = clean_url(data["url"])
                changed = True
            if "folder_id" in data:
                folder = own_folder(request, clean_int(data["folder_id"], "folder_id"))
                if folder is None:
                    return fail(400, "That folder does not exist.", field="folder_id", code="bad_folder")
                bookmark.folder = folder
                changed = True
        except Invalid as err:
            return invalid_response(err)
        if not changed:
            return fail(400, "Send at least one of: title, url, folder_id.", code="nothing_to_update")
        clash = Bookmark.objects.filter(user_id=request.user_id, url=bookmark.url).exclude(id=bookmark.id).first()
        if clash:
            return duplicate_error(clash.id)
        try:
            bookmark.save()
        except IntegrityError:
            return fail(400, "You have already saved this link.", field="url", code="duplicate")
        return JsonResponse(bookmark_json(bookmark))

    if request.method == "DELETE":
        bookmark.delete()
        return JsonResponse({"deleted": bookmark_id})

    return fail(405, "Method not allowed.")


# ---------- analytics ----------
@login_required
def bookmarks_per_folder(request):
    if request.method != "GET":
        return fail(405, "Method not allowed.")
    rows = (
        Folder.objects.filter(user_id=request.user_id)
        .annotate(count=Count("bookmarks"))
        .order_by("-count", "name")
    )
    folders_list = [{"folder_id": f.id, "folder": f.name, "count": f.count} for f in rows]
    return JsonResponse({"total_bookmarks": sum(f["count"] for f in folders_list), "folders": folders_list})


# ---------- error pages (JSON instead of HTML) ----------
def not_found(request, exception=None):
    return fail(404, "Not found.", code="not_found")


def server_error(request):
    return fail(500, "Something went wrong on the server.", code="server_error")
