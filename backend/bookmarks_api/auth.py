"""Checks who is calling the API.

The Next.js app logs in with Supabase Auth and sends the access token in the
header  Authorization: Bearer <token>.  This module verifies the token's
signature, expiry, audience and issuer, and returns the user's id.
"""
import functools
import logging
import os

import jwt
from django.http import JsonResponse
from jwt import PyJWKClient

log = logging.getLogger("bookmarks_api")

_jwks_client = None


def _jwks():
    global _jwks_client
    if _jwks_client is None:
        base = os.environ["SUPABASE_URL"].rstrip("/")
        _jwks_client = PyJWKClient(f"{base}/auth/v1/.well-known/jwks.json", cache_keys=True)
    return _jwks_client


def verify_token(token):
    """Return the token's claims, or raise jwt.PyJWTError if it is not valid."""
    header = jwt.get_unverified_header(token)
    algorithm = header.get("alg")
    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    options = {"require": ["exp", "sub"]}
    kwargs = {"audience": "authenticated", "options": options, "leeway": 120}  # 2 minutes of allowed clock difference
    if supabase_url:
        kwargs["issuer"] = f"{supabase_url}/auth/v1"

    if algorithm == "HS256":  # projects that use the legacy shared JWT secret
        secret = os.environ.get("SUPABASE_JWT_SECRET")
        if not secret:
            raise jwt.InvalidTokenError("Token uses HS256 but SUPABASE_JWT_SECRET is empty in backend/.env")
        return jwt.decode(token, secret, algorithms=["HS256"], **kwargs)

    if algorithm in ("ES256", "RS256"):  # projects that use JWT signing keys (default today)
        key = _jwks().get_signing_key_from_jwt(token).key
        return jwt.decode(token, key, algorithms=[algorithm], **kwargs)

    raise jwt.InvalidTokenError(f"Unsupported token algorithm: {algorithm}")


def login_required(view):
    """Decorator: the request must carry a valid Supabase token."""

    @functools.wraps(view)
    def wrapper(request, *args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer ") or len(header) < 20:
            return JsonResponse(
                {"error": "Please log in first.", "code": "not_logged_in"}, status=401
            )
        try:
            claims = verify_token(header[7:].strip())
        except Exception as err:  # expired, tampered, wrong project, unreachable key server...
            # The reason is printed in the Django terminal to help find the problem.
            log.warning("LOGIN TOKEN REJECTED: %s: %s", type(err).__name__, err)
            return JsonResponse(
                {"error": "Your login is invalid or has expired. Please log in again.", "code": "invalid_token"},
                status=401,
            )
        request.user_id = claims["sub"]
        request.user_email = claims.get("email", "")
        return view(request, *args, **kwargs)

    return wrapper
