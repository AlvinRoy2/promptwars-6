import os
from typing import List
from pydantic import BaseModel, ConfigDict


def _load_env_file():
    """Load .env file manually into os.environ if present, avoiding external dependencies."""
    # Look for .env in project root or current directory
    candidates = [
        os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env"),
        os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
        os.path.join(os.getcwd(), ".env"),
    ]
    for env_path in candidates:
        if os.path.isfile(env_path):
            try:
                with open(env_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if not line or line.startswith("#") or "=" not in line:
                            continue
                        key, val = line.split("=", 1)
                        key = key.strip()
                        val = val.strip().strip("'\"")
                        if key and key not in os.environ:
                            os.environ[key] = val
                break
            except Exception:
                pass


_load_env_file()


class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")

    PROJECT_NAME: str = "AETHERA"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    CORS_ORIGINS: List[str] = (
        [o.strip() for o in os.getenv("CORS_ORIGINS").split(",") if o.strip()]
        if os.getenv("CORS_ORIGINS")
        else [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
            "*",
        ]
    )
    CACHE_EXPIRATION_SECONDS: int = 1800  # 30 minutes cache for AQI
    DEFAULT_CITY: str = "New Delhi"
    DEFAULT_LAT: float = 28.6139
    DEFAULT_LON: float = 77.2090
    # Security: Rate limiting and input guards
    AI_RATE_LIMIT_PER_MINUTE: int = 15
    AI_MAX_MESSAGE_LENGTH: int = 2000


settings = Settings()
