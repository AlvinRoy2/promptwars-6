"""
Tests for PlanService._build_plan — fully synchronous, no network, no event loop.
The async generate_daily_plan() thin wrapper is integration-tested at runtime.
"""
from app.schemas.plan import DailyPlanRequest, HouseholdProfile
from app.services.plan_service import PlanService

MOCK_AQI_SEVERE = {
    "aqi": 240,
    "category": "Very Unhealthy",
    "pollutants": {
        "pm2_5": {"value": 180.0, "unit": "µg/m³"},
        "pm10": {"value": 260.0, "unit": "µg/m³"},
    },
    "location": {"name": "New Delhi", "lat": 28.6139, "lon": 77.2090},
    "source": "Demo — Winter Smog Simulation",
    "is_demo_mode": True,
}

MOCK_AQI_MODERATE = {
    "aqi": 95,
    "category": "Moderate",
    "pollutants": {
        "pm2_5": {"value": 35.0, "unit": "µg/m³"},
        "pm10": {"value": 55.0, "unit": "µg/m³"},
    },
    "location": {"name": "London", "lat": 51.5074, "lon": -0.1278},
    "source": "Demo — Moderate Pollution",
    "is_demo_mode": True,
}


def test_plan_generation_vulnerable_family_severe_aqi():
    """Vulnerable household with children + respiratory + car commute + outdoor exercise → rich set of recommendations."""
    req = DailyPlanRequest(
        lat=28.6139,
        lon=77.2090,
        location_name="New Delhi",
        household=HouseholdProfile(
            has_children=True,
            has_elderly=True,
            has_respiratory=True,
            commute_mode="car",
            outdoor_exercise=True,
        ),
    )
    plan = PlanService._build_plan(req, MOCK_AQI_SEVERE)

    assert len(plan.time_slices) == 3, "Must have exactly 3 time slices"
    assert plan.total_potential_co2e_kg > 0, "CO2e potential must be positive"

    recs = [r for s in plan.time_slices for r in s.recommendations]
    titles = [r.title for r in recs]

    # Universal morning seal is always present
    assert any("Seal" in t or "Windows" in t or "Indoor" in t for t in titles), f"Missing sealing rec. Got: {titles}"
    # Children → school run recommendation
    assert any("School" in t or "Transit" in t for t in titles), f"Missing school/transit rec. Got: {titles}"
    # Car commute → metro recommendation
    assert any("Metro" in t or "Commute" in t or "Rail" in t for t in titles), f"Missing commute rec. Got: {titles}"
    # Outdoor exercise → shift to indoor
    assert any("Jogging" in t or "Gym" in t or "Exercise" in t or "Cycling" in t for t in titles), f"Missing exercise rec. Got: {titles}"


def test_plan_three_slices_always_present():
    """Every plan has exactly 3 time slices regardless of household composition."""
    req = DailyPlanRequest(
        lat=51.5074,
        lon=-0.1278,
        location_name="London",
        household=HouseholdProfile(
            has_children=False,
            has_elderly=False,
            has_respiratory=False,
            commute_mode="metro",
            work_from_home=True,
            outdoor_exercise=False,
        ),
    )
    plan = PlanService._build_plan(req, MOCK_AQI_MODERATE)
    assert len(plan.time_slices) == 3
    # Minimal household still gets midday + evening slices
    for s in plan.time_slices:
        assert len(s.recommendations) > 0, f"Slice '{s.period}' has no recommendations"


def test_plan_co2e_math_is_sum_of_recommendations():
    """total_potential_co2e_kg must equal the sum of all recommendation CO2e values."""
    req = DailyPlanRequest(
        lat=28.6139,
        lon=77.2090,
        location_name="New Delhi",
        household=HouseholdProfile(
            has_children=True,
            has_elderly=False,
            has_respiratory=False,
            commute_mode="car",
            outdoor_exercise=False,
        ),
    )
    plan = PlanService._build_plan(req, MOCK_AQI_SEVERE)
    computed = round(sum(r.co2e_saved_kg for s in plan.time_slices for r in s.recommendations), 2)
    assert plan.total_potential_co2e_kg == computed, (
        f"CO2e math mismatch: plan={plan.total_potential_co2e_kg}, computed={computed}"
    )


def test_plan_severe_aqi_no_outdoor_window():
    """AQI > 200 should mark outdoor window as None Recommended Today."""
    req = DailyPlanRequest(
        lat=28.6139, lon=77.2090, location_name="New Delhi",
        household=HouseholdProfile(has_children=False, has_elderly=False, has_respiratory=False,
                                   commute_mode="metro", outdoor_exercise=False),
    )
    plan = PlanService._build_plan(req, MOCK_AQI_SEVERE)
    assert "None" in plan.safe_outdoor_window, f"Expected 'None Recommended', got: {plan.safe_outdoor_window}"


def test_plan_moderate_aqi_has_ventilation_window():
    """AQI < 200 should offer a midday ventilation window."""
    req = DailyPlanRequest(
        lat=51.5074, lon=-0.1278, location_name="London",
        household=HouseholdProfile(has_children=False, has_elderly=False, has_respiratory=False,
                                   commute_mode="metro", outdoor_exercise=False),
    )
    plan = PlanService._build_plan(req, MOCK_AQI_MODERATE)
    assert "13:" in plan.safe_outdoor_window, f"Expected afternoon window, got: {plan.safe_outdoor_window}"
