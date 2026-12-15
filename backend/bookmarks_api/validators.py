"""Server-side rules. These run on the server, so they cannot be skipped by
bypassing the web page (for example by sending the request with curl)."""
import re
from urllib.parse import urlsplit, urlunsplit


class Invalid(Exception):
    """Raised when the data sent by the client breaks a rule."""

    def __init__(self, field, message, code="invalid"):
        super().__init__(message)
        self.field = field
        self.message = message
        self.code = code


URL_HELP = "Enter a full web address starting with http:// or https:// (for example https://example.com)."


def clean_title(value):
    title = str(value or "").strip()
    if not title:
        raise Invalid("title", "Title is required.", "required")
    if len(title) > 150:
        raise Invalid("title", "Title must be 150 characters or fewer.", "too_long")
    return title


def clean_url(value):
    """Validate a web address and return it in one standard form, so that
    https://GitHub.com/ and https://github.com count as the same link."""
    raw = str(value or "").strip()
    if not raw:
        raise Invalid("url", "URL is required.", "required")
    if len(raw) > 2048:
        raise Invalid("url", "URL is too long (maximum 2048 characters).", "too_long")
    if re.search(r"\s", raw):
        raise Invalid("url", "URL must not contain spaces.", "bad_url")
    try:
        parts = urlsplit(raw)
        port = parts.port
    except ValueError:
        raise Invalid("url", URL_HELP, "bad_url")
    host = (parts.hostname or "").lower()
    if parts.scheme.lower() not in ("http", "https") or not host or "." not in host.strip("."):
        raise Invalid("url", URL_HELP, "bad_url")
    if parts.username or parts.password:
        raise Invalid("url", "URL must not contain a username or password.", "bad_url")

    scheme = parts.scheme.lower()
    default_port = 80 if scheme == "http" else 443
    netloc = host if port in (None, default_port) else f"{host}:{port}"
    path = "" if parts.path == "/" else parts.path
    return urlunsplit((scheme, netloc, path, parts.query, ""))  # fragment (#...) dropped


def clean_folder_name(value):
    name = str(value or "").strip()
    if not name:
        raise Invalid("name", "Folder name is required.", "required")
    if len(name) > 60:
        raise Invalid("name", "Folder name must be 60 characters or fewer.", "too_long")
    return name


def clean_int(value, field, minimum=1, maximum=None):
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise Invalid(field, f"{field} must be a whole number.", "bad_number")
    if number < minimum or (maximum is not None and number > maximum):
        raise Invalid(field, f"{field} is out of range.", "bad_number")
    return number
