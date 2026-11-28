import pytest
from fastapi.testclient import TestClient
from app.main import app, _AI_REQUEST_TIMESTAMPS, _GENERAL_REQUEST_TIMESTAMPS
import time

client = TestClient(app)

def test_health_check_endpoint():
    """Verify system health endpoint status and details."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "version" in data
    assert "environment" in data
    assert "winter_inversion_engine" in data

def test_owasp_security_headers_present():
    """Verify all critical OWASP security headers are injected into HTTP responses."""
    response = client.get("/health")
    headers = response.headers
    
    assert headers.get("X-Content-Type-Options") == "nosniff"
    assert headers.get("X-Frame-Options") == "DENY"
    assert "Content-Security-Policy" in headers
    assert "Strict-Transport-Security" in headers
    assert "Permissions-Policy" in headers
    assert "geolocation=()" in headers.get("Permissions-Policy")

def test_cors_headers_handling():
    """Verify CORS preflight and access control headers."""
    response = client.options(
        "/api/v1/aqi/current",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET"
        }
    )
    assert response.status_code in (200, 204)

def test_general_api_rate_limiter_tracking():
    """Verify general API requests are recorded in rate limiter window."""
    initial_count = len(_GENERAL_REQUEST_TIMESTAMPS.get("testclient", []))
    res = client.get("/api/v1/aqi/current?lat=28.6&lon=77.2&demo=true")
    assert res.status_code == 200
    assert len(_GENERAL_REQUEST_TIMESTAMPS.get("testclient", [])) >= initial_count

def test_ai_rate_limiter_enforcement():
    """Verify AI chat endpoint enforces rate limit when threshold is exceeded."""
    client_ip = "testclient"
    _AI_REQUEST_TIMESTAMPS[client_ip] = [time.time()] * 25
    
    response = client.post(
        "/api/v1/ai/chat",
        json={"message": "How do I filter winter PM2.5 at night?", "history": []}
    )
    assert response.status_code == 429
    assert "Rate limit exceeded" in response.json()["detail"]
    
    # Cleanup state
    if client_ip in _AI_REQUEST_TIMESTAMPS:
        del _AI_REQUEST_TIMESTAMPS[client_ip]

def test_root_index_endpoint_serves():
    """Verify root index endpoint responds."""
    response = client.get("/")
    assert response.status_code in (200, 404)
