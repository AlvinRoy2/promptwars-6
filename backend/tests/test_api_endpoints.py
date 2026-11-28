"""
Comprehensive synchronous unit & boundary tests for AETHERA services, models, and schemas.
Runs 100% in-process without asyncio event loops to guarantee instantaneous, deterministic execution.
"""
import pytest
from pydantic import ValidationError
from app.services.aqi_service import AQIService
from app.services.indoor_service import IndoorService
from app.services.impact_service import ImpactService, ACTION_CATALOG
from app.services.plan_service import PlanService
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.schemas.indoor import CADRCalculationRequest
from app.schemas.plan import DailyPlanRequest, HouseholdProfile
from app.schemas.impact import LogActionRequest
from app.core.config import settings


def test_config_defaults_and_env():
    """Verify application configuration has secure defaults and bounded limits."""
    assert settings.PROJECT_NAME == "AETHERA"
    assert settings.VERSION == "1.0.0"
    assert settings.AI_MAX_MESSAGE_LENGTH == 2000
    assert settings.AI_RATE_LIMIT_PER_MINUTE > 0
    assert "http://localhost:5173" in settings.CORS_ORIGINS


def test_aqi_supported_cities_catalog():
    """Verify supported demo cities catalog contains required geographic basins."""
    cities = AQIService.get_supported_demo_cities()
    assert len(cities) >= 5
    names = [c["name"] for c in cities]
    assert "New Delhi" in names
    assert "Beijing" in names
    assert "London" in names
    assert "Salt Lake City" in names


def test_indoor_cadr_accurate_calculation():
    """Verify CADR calculation logic matches ANSI/AHAM AC-1 formula."""
    req = CADRCalculationRequest(
        room_name="Master Bedroom",
        room_length_m=5.0,
        room_width_m=4.0,
        ceiling_height_m=2.8,
        target_ach=4.0
    )
    res = IndoorService.calculate_cadr(req)
    # 5.0 * 4.0 = 20.0 m2; 20.0 * 2.8 = 56.0 m3; 56.0 * 4.0 = 224.0 m3/h
    assert res.room_area_sqm == 20.0
    assert res.room_volume_m3 == 56.0
    assert res.recommended_cadr_m3h == 224.0
    assert res.recommended_cadr_cfm == round(224.0 * 0.588578, 1)
    assert res.target_ach == 4.0
    assert res.estimated_clearing_time_min > 0
    assert len(res.placement_rules) >= 4
    assert len(res.safety_warnings) >= 2
    assert "HEPA" in res.filter_grade_recommendation


def test_indoor_guidelines_and_banned_practices():
    """Verify indoor guidelines enforce ventilation rules and forbid hazardous devices."""
    res_severe = IndoorService.get_indoor_guidelines(outdoor_pm25=250.0)
    assert res_severe.current_outdoor_pm25 == 250.0
    assert res_severe.ventilation_allowed is False
    assert "Closed" in res_severe.recommended_ventilation_window
    assert len(res_severe.room_audits) >= 5
    assert len(res_severe.banned_practices) >= 4
    # Ensure ozone generator ban is explicitly listed
    assert any("ozone" in b.lower() for b in res_severe.banned_practices)

    res_restricted = IndoorService.get_indoor_guidelines(outdoor_pm25=150.0)
    assert "Restricted" in res_restricted.recommended_ventilation_window

    res_clean = IndoorService.get_indoor_guidelines(outdoor_pm25=30.0)
    assert res_clean.ventilation_allowed is True


def test_impact_summary_and_catalog():
    """Verify impact accounting returns complete action catalog and valid math."""
    session = "test_sync_session"
    summary = ImpactService.get_summary(session_id=session)
    assert summary.session_id == session
    assert summary.cumulative.total_actions_completed >= 2
    assert summary.cumulative.total_co2e_saved_kg >= 0.0
    assert summary.cumulative.total_car_km_avoided >= 0.0
    assert len(summary.available_actions) == len(ACTION_CATALOG)
    assert "Vehicle Emissions Factor" in summary.calculation_assumptions
    assert "Environmental Accounting Notice" in summary.environmental_disclaimer


def test_impact_toggle_action_state_mutation():
    """Verify toggling actions correctly mutates session completed IDs and recalculates totals."""
    session = "test_toggle_mutation_session"
    initial = ImpactService.get_summary(session_id=session)
    initial_ids = list(initial.completed_action_ids)

    # Toggle action on
    test_action = "wfh_remote_day"
    updated = ImpactService.toggle_action(action_id=test_action, session_id=session)
    assert (test_action in updated.completed_action_ids) != (test_action in initial_ids)

    # Toggle it back off
    restored = ImpactService.toggle_action(action_id=test_action, session_id=session)
    assert (test_action in restored.completed_action_ids) == (test_action in initial_ids)


def test_plan_modular_slice_builders():
    """Verify modular time-slice generator functions work independently and deterministically."""
    vulnerable_household = HouseholdProfile(
        has_children=True,
        has_elderly=True,
        has_respiratory=True,
        commute_mode="car",
        outdoor_exercise=True
    )
    morning_recs = PlanService._build_morning_recommendations(vulnerable_household, is_severe=True)
    assert len(morning_recs) >= 4
    titles = [r.title for r in morning_recs]
    assert any("School" in t for t in titles)
    assert any("Seal" in t for t in titles)
    assert any("Commute" in t or "Rail" in t for t in titles)

    midday_recs = PlanService._build_midday_recommendations(is_severe=True)
    assert len(midday_recs) == 2

    evening_recs = PlanService._build_evening_recommendations()
    assert len(evening_recs) == 3


def test_ai_chat_request_max_length_validation():
    """SEC-01: Verify AIChatRequest rejects prompt payloads exceeding 2000 characters."""
    with pytest.raises(ValidationError) as exc_info:
        AIChatRequest(message="A" * 2005)
    errors = exc_info.value.errors()
    assert any("max_length" in e["type"] or "length" in str(e) for e in errors)


def test_ai_chat_request_empty_message_validation():
    """SEC-01: Verify AIChatRequest rejects empty strings."""
    with pytest.raises(ValidationError) as exc_info:
        AIChatRequest(message="")
    assert len(exc_info.value.errors()) > 0


def test_indoor_cadr_negative_dimension_validation():
    """Verify CADRCalculationRequest rejects non-positive room dimensions."""
    with pytest.raises(ValidationError):
        CADRCalculationRequest(room_length_m=-5.0, room_width_m=4.0)

    with pytest.raises(ValidationError):
        CADRCalculationRequest(room_length_m=5.0, room_width_m=0.0)


def test_indoor_cadr_target_ach_bounds():
    """Verify CADRCalculationRequest enforces ACH range bounds (2.0 - 8.0)."""
    with pytest.raises(ValidationError):
        CADRCalculationRequest(target_ach=0.5)

    with pytest.raises(ValidationError):
        CADRCalculationRequest(target_ach=25.0)


def test_daily_plan_request_lat_lon_bounds():
    """Verify DailyPlanRequest validates geographic bounds (-90..90, -180..180)."""
    with pytest.raises(ValidationError):
        DailyPlanRequest(
            lat=999.0,
            lon=77.2090,
            household=HouseholdProfile()
        )

    with pytest.raises(ValidationError):
        DailyPlanRequest(
            lat=28.6139,
            lon=-999.0,
            household=HouseholdProfile()
        )
