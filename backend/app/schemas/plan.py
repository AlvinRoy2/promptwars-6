from pydantic import BaseModel, Field
from typing import List, Optional

class HouseholdProfile(BaseModel):
    has_children: bool = False
    has_elderly: bool = False
    has_respiratory: bool = False  # Asthma, COPD, cardiac
    commute_mode: str = "car"      # "car", "motorcycle", "public_transit", "active"
    work_from_home: bool = False
    outdoor_exercise: bool = False

class ActionRecommendation(BaseModel):
    id: str
    title: str
    category: str  # "commute", "outdoor", "indoor_sealing", "energy", "vulnerable_care"
    priority: str  # "critical", "high", "medium", "low"
    reason: str
    recommended_action: str
    expected_benefit: str
    benefit_type: str = Field(description="'measured' | 'estimated' | 'qualitative'")
    co2e_saved_kg: float = 0.0
    exposure_avoided_min: int = 0
    is_sustainable_alternative: bool = False
    tags: List[str] = []

class TimeSlicePlan(BaseModel):
    period: str  # e.g. "Morning Inversion (07:00 - 11:00)"
    headline: str
    atmospheric_state: str
    recommendations: List[ActionRecommendation]

class DailyPlanRequest(BaseModel):
    lat: float = Field(default=28.6139, ge=-90.0, le=90.0)
    lon: float = Field(default=77.2090, ge=-180.0, le=180.0)
    location_name: Optional[str] = Field(default=None, max_length=120)
    demo: Optional[bool] = False
    household: HouseholdProfile

class DailyPlanResponse(BaseModel):
    daily_summary: str
    risk_level: str
    safe_outdoor_window: Optional[str] = None
    time_slices: List[TimeSlicePlan]
    total_potential_co2e_kg: float
    total_exposure_saved_min: int
