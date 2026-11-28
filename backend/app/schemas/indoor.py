from pydantic import BaseModel, Field
from typing import List, Optional

class CADRCalculationRequest(BaseModel):
    room_name: str = Field(default="Living Room", max_length=100)
    room_length_m: float = Field(default=5.0, gt=0, le=30)
    room_width_m: float = Field(default=4.0, gt=0, le=30)
    ceiling_height_m: float = Field(default=2.8, gt=1.5, le=10)
    target_ach: float = Field(default=4.0, ge=2.0, le=8.0, description="Air changes per hour; CDC/EPA recommends 4-5 during wildfire/smog events")

class CADRCalculationResponse(BaseModel):
    room_name: str
    room_area_sqm: float
    room_volume_m3: float
    recommended_cadr_m3h: float
    recommended_cadr_cfm: float
    target_ach: float
    estimated_clearing_time_min: int
    filter_grade_recommendation: str
    placement_rules: List[str]
    safety_warnings: List[str]

class RoomAuditItem(BaseModel):
    id: str
    room: str  # "Living Room", "Kitchen", "Bedroom", "Nursery"
    title: str
    priority: str
    action: str
    impact_explanation: str
    is_completed: bool = False
    evidence_level: str  # "Clinically Measured", "ASHRAE Standard", "Qualitative Best Practice"

class IndoorGuidelinesResponse(BaseModel):
    current_outdoor_pm25: float
    ventilation_allowed: bool
    recommended_ventilation_window: str
    room_audits: List[RoomAuditItem]
    banned_practices: List[str]
    safe_diy_filtration: dict
