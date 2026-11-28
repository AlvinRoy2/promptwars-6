from fastapi import APIRouter
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["GenAI Clean Air Assistant"])

@router.post("/chat", response_model=AIChatResponse)
async def chat_with_assistant(request: AIChatRequest):
    """Interact with the context-aware, grounded clean-air assistant with strict pulmonary guidelines and source citations."""
    return await AIService.chat(request)
