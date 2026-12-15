from django.urls import path

from . import views

urlpatterns = [
    path("health", views.health),
    path("me", views.me),
    path("folders", views.folders),
    path("bookmarks", views.bookmarks),
    path("bookmarks/<int:bookmark_id>", views.bookmark_detail),
    path("analytics/bookmarks-per-folder", views.bookmarks_per_folder),
]
