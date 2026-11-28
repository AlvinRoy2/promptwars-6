from fastapi import APIRouter
from app.schemas.plan import DailyPlanRequest, DailyPlanResponse
from app.services.plan_service import PlanService

router = APIRouter(prefix="/plan", tags=["Personalized Daily Plan"])

@router.post("/generate", response_model=DailyPlanResponse)
async def generate_plan(request: DailyPlanRequest):
    """Generate time-sliced daily schedule personalized to household vulnerabilities and atmospheric inversion curve."""
    return await PlanService.generate_daily_plan(request)
