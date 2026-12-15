from django.urls import include, path

urlpatterns = [path("api/", include("bookmarks_api.urls"))]

handler404 = "bookmarks_api.views.not_found"
handler500 = "bookmarks_api.views.server_error"
