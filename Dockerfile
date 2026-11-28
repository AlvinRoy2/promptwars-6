# ==============================================================================
# AETHERA — Production Multi-Stage Dockerfile
# Unified Full-Stack Container (React 18 + Vite Frontend + FastAPI Backend)
# Compatible with: Render, Railway, Fly.io, Google Cloud Run, AWS, Azure, VPS
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build Frontend Assets
# ------------------------------------------------------------------------------
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Install dependencies using clean lockfile
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Copy frontend source code and assets (node_modules & dist are excluded by .dockerignore)
COPY frontend/ ./

# Compile optimized static bundle (outputs to /app/frontend/dist)
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Production Python Runtime
# ------------------------------------------------------------------------------
FROM python:3.12-slim AS runner

# Set non-interactive and unbuffered environment
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/backend \
    PORT=8000 \
    STATIC_DIR=/app/frontend/dist

WORKDIR /app/backend

# Install curl for container health check probe
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python backend dependencies
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy FastAPI backend source
COPY backend/app/ ./app/

# Copy compiled frontend distribution from builder stage
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Create an unprivileged user and group for security compliance
RUN groupadd -r aethera && useradd -r -g aethera -d /app -s /sbin/nologin aethera && \
    chown -R aethera:aethera /app

USER aethera

# Expose container network port
EXPOSE 8000

# Container health probe checking FastAPI health status
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:${PORT:-8000}/health || exit 1

# Start Uvicorn honoring dynamic PaaS cloud $PORT variables
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
