from fastapi import APIRouter
from app.api import aqi, plan, indoor, impact, ai

api_router = APIRouter()

api_router.include_router(aqi.router)
api_router.include_router(plan.router)
api_router.include_router(indoor.router)
api_router.include_router(impact.router)
api_router.include_router(ai.router)
