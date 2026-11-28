from fastapi import APIRouter, Query, Body
from app.schemas.impact import ImpactSummaryResponse, LogActionRequest
from app.services.impact_service import ImpactService

router = APIRouter(prefix="/impact", tags=["Personal Impact Tracker"])

@router.get("/summary", response_model=ImpactSummaryResponse)
async def get_impact_summary(
    session_id: str = Query(default="default_user", description="User session token")
):
    """Retrieve cumulative CO2e saved, fuel avoided, personal exposure hours averted, and transparent calculation methodology."""
    return ImpactService.get_summary(session_id)

@router.post("/toggle-action", response_model=ImpactSummaryResponse)
async def toggle_action(
    request: LogActionRequest
):
    """Check or uncheck an action in the daily plan or sustainable catalog and receive live recalculated impact totals."""
    return ImpactService.toggle_action(action_id=request.action_id, session_id=request.session_id)
