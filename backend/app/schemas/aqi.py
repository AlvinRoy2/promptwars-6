from pydantic import BaseModel, Field
from typing import Dict, List, Optional

class PollutantMetric(BaseModel):
    value: float
    unit: str = "µg/m³"
    standard_ratio: float = Field(
        description="Ratio relative to WHO 24h air quality guideline limit (e.g. 15 µg/m³ for PM2.5)"
    )
    status: str
    description: str

class PollutantsBreakdown(BaseModel):
    pm2_5: PollutantMetric
    pm10: PollutantMetric
    no2: Optional[PollutantMetric] = None
    o3: Optional[PollutantMetric] = None
    so2: Optional[PollutantMetric] = None
    co: Optional[PollutantMetric] = None

class WeatherContext(BaseModel):
    temperature_c: float
    humidity_pct: float
    wind_speed_kmh: float
    wind_direction: str
    inversion_risk: str
    inversion_explanation: str

class DiurnalHour(BaseModel):
    hour: str
    aqi: int
    pm2_5: float
    temperature_c: float
    is_inversion_active: bool
    is_safe_outdoor_window: bool

class LocationInfo(BaseModel):
    name: str
    region: Optional[str] = None
    country: str
    lat: float
    lon: float

class HealthGuidance(BaseModel):
    general: str
    children_and_teens: str
    elderly: str
    respiratory_and_cardiac: str
    outdoor_workers: str

class CurrentAQIResponse(BaseModel):
    location: LocationInfo
    timestamp: str
    source: str
    is_demo_mode: bool
    aqi: int
    category: str
    color: str
    primary_pollutant: str
    pollutants: PollutantsBreakdown
    weather: WeatherContext
    health_guidance: HealthGuidance
    forecast_24h: List[DiurnalHour]
    ventilation_window: Optional[Dict[str, str]] = None
