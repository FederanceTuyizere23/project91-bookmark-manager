"""Models map onto the tables created in Supabase (database/01_schema.sql).
managed = False means Django never creates or changes these tables."""
from django.db import models


class Folder(models.Model):
    id = models.BigAutoField(primary_key=True)
    user_id = models.UUIDField()
    name = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "folders"


class Bookmark(models.Model):
    id = models.BigAutoField(primary_key=True)
    user_id = models.UUIDField()
    folder = models.ForeignKey(
        Folder, on_delete=models.DO_NOTHING, db_column="folder_id", related_name="bookmarks"
    )
    title = models.TextField()
    url = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "bookmarks"
