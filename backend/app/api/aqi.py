from fastapi import APIRouter, Query
from typing import Optional, List
from app.schemas.aqi import CurrentAQIResponse
from app.services.aqi_service import AQIService
from app.core.config import settings

router = APIRouter(prefix="/aqi", tags=["Air Quality"])

@router.get("/current", response_model=CurrentAQIResponse)
async def get_current_aqi(
    lat: float = Query(default=settings.DEFAULT_LAT, ge=-90.0, le=90.0),
    lon: float = Query(default=settings.DEFAULT_LON, ge=-180.0, le=180.0),
    city: Optional[str] = Query(default=None),
    demo: bool = Query(default=False, description="Force deterministic winter smog simulation")
):
    """Retrieve current AQI, comprehensive pollutant breakdown, and 24-hour diurnal inversion forecast."""
    data = await AQIService.get_current_aqi(lat=lat, lon=lon, city_name=city, force_demo=demo)
    return data

@router.get("/cities")
async def get_supported_cities():
    """Retrieve list of pre-configured winter smog hotspots with geographic coordinates."""
    return AQIService.get_supported_demo_cities()
