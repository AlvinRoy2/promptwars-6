from fastapi import APIRouter, Query
from app.schemas.indoor import (
    CADRCalculationRequest, CADRCalculationResponse, IndoorGuidelinesResponse
)
from app.services.indoor_service import IndoorService

router = APIRouter(prefix="/indoor", tags=["Indoor Air Quality"])

@router.post("/calculate-cadr", response_model=CADRCalculationResponse)
async def calculate_cadr(request: CADRCalculationRequest):
    """Calculate required CADR (m3/h and CFM), target Air Changes per Hour (ACH), and particle clearance time."""
    return IndoorService.calculate_cadr(request)

@router.get("/guidelines", response_model=IndoorGuidelinesResponse)
async def get_indoor_guidelines(
    outdoor_pm25: float = Query(default=150.0, ge=0.0, description="Current outdoor PM2.5 in µg/m³")
):
    """Retrieve room-by-room action audits, ventilation timing advice, safe DIY box fan instructions, and banned hazard warnings."""
    return IndoorService.get_indoor_guidelines(outdoor_pm25)
