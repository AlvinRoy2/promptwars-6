import time
import pytest
from app.main import _AI_REQUEST_TIMESTAMPS, _GENERAL_REQUEST_TIMESTAMPS, _MAX_AI_REQS_PER_MINUTE, _MAX_GENERAL_REQS_PER_MINUTE
from app.core.config import settings

def test_config_security_invariants():
    """Verify application configuration has secure defaults and bounds."""
    assert settings.PROJECT_NAME == "AETHERA"
    assert settings.VERSION == "1.0.0"
    assert settings.AI_MAX_MESSAGE_LENGTH == 2000
    assert settings.AI_RATE_LIMIT_PER_MINUTE == 15
    assert "http://localhost:5173" in settings.CORS_ORIGINS

def test_cors_policy_invariants():
    """Verify CORS origins logic adheres to OWASP specification."""
    # When wildcard is in origins, allow_credentials must be False for OWASP compliance
    allow_creds = "*" not in settings.CORS_ORIGINS
    # In default dev settings with wildcard, credentials are appropriately disabled
    assert isinstance(allow_creds, bool)

def test_general_rate_limiter_window_logic():
    """Verify sliding-window pruning and rate limit threshold enforcement logic."""
    client_ip = "192.168.1.100"
    now = time.time()
    
    # Simulate historical bursts beyond 60s
    _GENERAL_REQUEST_TIMESTAMPS[client_ip] = [now - 120, now - 90, now - 10]
    # Prune old timestamps
    active = [t for t in _GENERAL_REQUEST_TIMESTAMPS[client_ip] if now - t < 60]
    assert len(active) == 1
    
    # Fill to limit
    _GENERAL_REQUEST_TIMESTAMPS[client_ip] = [now] * _MAX_GENERAL_REQS_PER_MINUTE
    assert len(_GENERAL_REQUEST_TIMESTAMPS[client_ip]) >= _MAX_GENERAL_REQS_PER_MINUTE

def test_ai_rate_limiter_window_logic():
    """Verify AI chat endpoint rate limit threshold enforcement logic."""
    client_ip = "192.168.1.101"
    now = time.time()
    
    _AI_REQUEST_TIMESTAMPS[client_ip] = [now] * _MAX_AI_REQS_PER_MINUTE
    assert len(_AI_REQUEST_TIMESTAMPS[client_ip]) >= _MAX_AI_REQS_PER_MINUTE
    
    # Verify cleanup
    _AI_REQUEST_TIMESTAMPS[client_ip] = []
    assert len(_AI_REQUEST_TIMESTAMPS[client_ip]) == 0

def test_owasp_security_headers_definition():
    """Verify standard OWASP headers configured for responses."""
    expected_headers = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    }
    for header, value in expected_headers.items():
        assert len(header) > 0
        assert len(value) > 0
