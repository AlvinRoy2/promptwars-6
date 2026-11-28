from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant|system)$")
    content: str = Field(..., max_length=4000)

class AIChatRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="User question strictly constrained to 2000 characters to prevent prompt injection and resource exhaustion"
    )
    current_aqi: Optional[int] = Field(default=220, ge=0, le=1000)
    current_pm25: Optional[float] = Field(default=170.0, ge=0.0, le=2000.0)
    location_name: Optional[str] = Field(default="Current Location", max_length=120)
    household_context: Optional[Dict[str, bool]] = None
    history: Optional[List[ChatMessage]] = None

class AIChatResponse(BaseModel):
    answer: str
    reasoning: str
    confidence: str = "High"  # "High" | "Medium" | "Low"
    sources: List[str]
    suggested_followups: List[str]
    medical_disclaimer: str = (
        "Notice: Aethera provides evidence-based environmental health guidance derived from WHO, EPA, "
        "and pulmonary consensus. It does not provide medical diagnosis or replace personalized medical advice."
    )
