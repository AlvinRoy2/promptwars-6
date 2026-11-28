from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class LogActionRequest(BaseModel):
    action_id: str = Field(..., min_length=1, max_length=100)
    session_id: str = Field(default="default_user", max_length=100)
    distance_km: Optional[float] = Field(default=None, ge=0.0, le=1000.0)
    notes: Optional[str] = Field(default=None, max_length=500)

class ActionItem(BaseModel):
    id: str
    title: str
    category: str
    description: str
    co2e_kg: float
    fuel_liters: float
    exposure_avoided_min: int
    km_avoided: float = 0.0
    calculation_methodology: str

class CumulativeImpact(BaseModel):
    total_actions_completed: int
    total_co2e_saved_kg: float
    total_fuel_saved_liters: float
    total_exposure_avoided_hours: float
    total_car_km_avoided: float
    community_resilience_points: int

class ImpactSummaryResponse(BaseModel):
    session_id: str
    cumulative: CumulativeImpact
    completed_action_ids: List[str]
    available_actions: List[ActionItem]
    calculation_assumptions: Dict[str, str]
    environmental_disclaimer: str
