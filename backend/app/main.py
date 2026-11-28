import os
import time
from collections import defaultdict
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.api.router import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Atmospheric Environmental Transition & Household Exposure Resilience Assistant",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Secure CORS configuration (strict credential compliance with RFC 6454 / OWASP)
allow_creds = "*" not in settings.CORS_ORIGINS
cors_origins = [o for o in settings.CORS_ORIGINS if o != "*"] if allow_creds else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins if allow_creds else ["*"],
    allow_credentials=allow_creds,
    allow_methods=["GET", "POST", "OPTIONS"],
    # Explicit allowlist (OWASP: never wildcard headers with credentials)
    allow_headers=[
        "Accept",
        "Accept-Language",
        "Authorization",
        "Content-Type",
        "Cache-Control",
        "X-Requested-With",
    ],
)

# In-memory sliding-window IP rate limiters
_AI_REQUEST_TIMESTAMPS = defaultdict(list)
_GENERAL_REQUEST_TIMESTAMPS = defaultdict(list)
_MAX_AI_REQS_PER_MINUTE = 20
_MAX_GENERAL_REQS_PER_MINUTE = 180

@app.middleware("http")
async def security_and_performance_middleware(request: Request, call_next):
    """
    Enterprise security and performance middleware.
    Applies sliding-window rate limiting, OWASP defensive headers, and timing metrics.
    """
    client_ip = request.client.host if request.client else "127.0.0.1"
    now = time.time()

    # Rate limiting for AI chat endpoint
    if request.url.path.endswith("/ai/chat") and request.method == "POST":
        timestamps = _AI_REQUEST_TIMESTAMPS[client_ip]
        _AI_REQUEST_TIMESTAMPS[client_ip] = [t for t in timestamps if now - t < 60]
        if len(_AI_REQUEST_TIMESTAMPS[client_ip]) >= _MAX_AI_REQS_PER_MINUTE:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Rate limit exceeded. Maximum 20 AI advisory requests per minute allowed to preserve server stability."
                }
            )
        _AI_REQUEST_TIMESTAMPS[client_ip].append(now)
    else:
        # General API endpoint rate limiting (DDoS and scrape protection)
        general_ts = _GENERAL_REQUEST_TIMESTAMPS[client_ip]
        _GENERAL_REQUEST_TIMESTAMPS[client_ip] = [t for t in general_ts if now - t < 60]
        if len(_GENERAL_REQUEST_TIMESTAMPS[client_ip]) >= _MAX_GENERAL_REQS_PER_MINUTE:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Rate limit exceeded. Too many requests. Please slow down."
                }
            )
        _GENERAL_REQUEST_TIMESTAMPS[client_ip].append(now)

    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time

    # Comprehensive OWASP Performance and Security Headers
    response.headers["X-Process-Time"] = f"{process_time:.4f}s"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
    response.headers["Permissions-Policy"] = "geolocation=(self), camera=(), microphone=(), interest-cohort=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' https:; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https:; "
        "connect-src 'self' https:;"
    )
    return response

# Include API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
async def health_check():
    """Health status probe for container orchestrators and monitoring agents."""
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "timestamp": time.time()
    }

# Mount frontend static build if available (production & Docker mode)
STATIC_DIR = os.getenv("STATIC_DIR")
if not STATIC_DIR:
    candidates = [
        os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")),
        os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static")),
        "/app/frontend/dist",
        "/app/static"
    ]
    for c in candidates:
        if os.path.isdir(c) and os.path.isfile(os.path.join(c, "index.html")):
            STATIC_DIR = c
            break

if STATIC_DIR and os.path.isdir(STATIC_DIR):
    assets_dir = os.path.join(STATIC_DIR, "assets")
    images_dir = os.path.join(STATIC_DIR, "images")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    if os.path.isdir(images_dir):
        app.mount("/images", StaticFiles(directory=images_dir), name="images")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_frontend(full_path: str):
        # Serve exact file if it exists in static dir (e.g. leaf.svg, favicon.ico)
        target = os.path.join(STATIC_DIR, full_path)
        if full_path and os.path.isfile(target):
            return FileResponse(target)
        # Fallback to index.html for SPA client-side routing
        return FileResponse(os.path.join(STATIC_DIR, "index.html"))
else:
    @app.get("/", tags=["Root"])
    async def root():
        """Root API metadata and available hypermedia endpoints."""
        return {
            "message": "Welcome to AETHERA — Winter Smog & Community Air Resilience API",
            "documentation": "/docs",
            "endpoints": {
                "aqi": f"{settings.API_V1_STR}/aqi/current",
                "cities": f"{settings.API_V1_STR}/aqi/cities",
                "daily_plan": f"{settings.API_V1_STR}/plan/generate",
                "cadr_calculator": f"{settings.API_V1_STR}/indoor/calculate-cadr",
                "indoor_guidelines": f"{settings.API_V1_STR}/indoor/guidelines",
                "impact_summary": f"{settings.API_V1_STR}/impact/summary",
                "ai_chat": f"{settings.API_V1_STR}/ai/chat"
            }
        }
