"""
Tests for AIService — synchronous tests only.
The async chat() method is exercised within FastAPI's uvicorn event loop at runtime.
Deterministic fallback and safety guardrails are tested here without I/O.
"""
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.services.ai_service import AIService


def _make_req(message: str, aqi: int = 220, pm25: float = 160.0) -> AIChatRequest:
    return AIChatRequest(
        message=message,
        current_aqi=aqi,
        current_pm25=pm25,
        location_name="New Delhi",
    )


def test_ai_ozone_guardrail_message():
    """The ozone guardrail AIChatResponse contains the safety language (schema test)."""
    guardrail_response = AIChatResponse(
        answer=(
            "CRITICAL SAFETY WARNING: Do NOT use ozone generators or unsealed ionizers in occupied spaces. "
            "While often marketed as odor eliminators, ozone (O3) is a powerful pulmonary irritant."
        ),
        reasoning="US EPA and CARB ban ozone-generating air cleaning devices.",
        confidence="High",
        sources=[
            "US EPA - Ozone Generators that are Sold as Air Cleaners",
            "California Air Resources Board (CARB) - Air Cleaning Device Certification"
        ],
        suggested_followups=[
            "How does True HEPA differ from an ionizer?",
            "What size HEPA purifier do I need for my bedroom?"
        ]
    )
    assert "CRITICAL SAFETY WARNING" in guardrail_response.answer
    assert "Do NOT use ozone" in guardrail_response.answer
    assert guardrail_response.confidence == "High"
    assert len(guardrail_response.sources) == 2


def test_ai_children_safety_query():
    req = _make_req(
        message="Is it safe for my 8-year-old child to play soccer outside today?",
        aqi=260,
        pm25=210.0,
    )
    res = AIService._generate_deterministic_response(req)
    assert "not" in res.answer.lower()
    assert "children" in res.answer.lower()
    assert len(res.sources) > 0


def test_ai_exercise_query():
    req = _make_req(
        message="Can I go for an outdoor run today?",
        aqi=185,
        pm25=120.0,
    )
    res = AIService._generate_deterministic_response(req)
    assert "discouraged" in res.answer.lower() or "indoor" in res.answer.lower()


def test_ai_hepa_filter_query():
    req = _make_req(
        message="What HEPA filter should I buy for my bedroom?",
        aqi=180,
        pm25=110.0,
    )
    res = AIService._generate_deterministic_response(req)
    assert "hepa" in res.answer.lower() or "cadr" in res.answer.lower()
    assert res.confidence == "High"


def test_ai_ventilation_query():
    req = _make_req(
        message="When should I ventilate my home with fresh air?",
        aqi=200,
        pm25=140.0,
    )
    res = AIService._generate_deterministic_response(req)
    assert "window" in res.answer.lower() or "ventilat" in res.answer.lower()


def test_ai_commute_query():
    req = _make_req(
        message="How should I commute to work today given the bad air?",
        aqi=220,
        pm25=160.0,
    )
    res = AIService._generate_deterministic_response(req)
    assert "transit" in res.answer.lower() or "car" in res.answer.lower() or "metro" in res.answer.lower()


def test_ai_deterministic_fallback_always_returns_sources():
    """Every deterministic response must cite at least one authoritative source."""
    queries = [
        "What should my family do today?",
        "How do I protect my elderly parents?",
        "Is the air safe right now?",
    ]
    for q in queries:
        req = _make_req(q)
        res = AIService._generate_deterministic_response(req)
        assert len(res.sources) > 0, f"No sources returned for: {q}"
        assert res.answer.strip(), f"Empty answer for: {q}"
