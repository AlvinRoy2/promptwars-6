import pytest
from app.services.impact_service import ImpactService

def test_impact_summary():
    summary = ImpactService.get_summary("test_session")
    assert summary.cumulative.total_actions_completed >= 0
    assert summary.cumulative.total_co2e_saved_kg >= 0.0
    assert "Vehicle Emissions Factor" in summary.calculation_assumptions

def test_impact_toggle_action():
    initial = ImpactService.get_summary("toggle_test_session")
    initial_count = initial.cumulative.total_actions_completed
    
    # Toggle off or on an action
    action_to_toggle = "switch_induction_cooking"
    updated = ImpactService.toggle_action(action_to_toggle, "toggle_test_session")
    assert action_to_toggle in updated.completed_action_ids
