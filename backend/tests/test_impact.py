import pytest
from app.services.impact_service import ImpactService, ACTION_CATALOG


def test_impact_summary():
    """Verify ImpactService returns a valid summary with calculation metadata."""
    summary = ImpactService.get_summary("test_session")
    assert summary.cumulative.total_actions_completed >= 0
    assert summary.cumulative.total_co2e_saved_kg >= 0.0
    assert "Vehicle Emissions Factor" in summary.calculation_assumptions
    assert "Environmental Accounting Notice" in summary.environmental_disclaimer


def test_impact_summary_available_actions_matches_catalog():
    """Every action in ACTION_CATALOG must appear in available_actions."""
    summary = ImpactService.get_summary("catalog_test_session")
    assert len(summary.available_actions) == len(ACTION_CATALOG), (
        f"Expected {len(ACTION_CATALOG)} actions, got {len(summary.available_actions)}"
    )
    # ACTION_CATALOG is a dict: keys are action IDs, values are ActionItem objects
    catalog_ids = set(ACTION_CATALOG.keys())
    summary_ids = {a.id for a in summary.available_actions}
    assert catalog_ids == summary_ids, f"Catalog/summary mismatch: {catalog_ids ^ summary_ids}"


def test_impact_toggle_action_on_then_off():
    """Toggle an action on; verify it appears in completed_action_ids.
    Toggle it off; verify it is removed and CO2e decreases or stays equal."""
    session = "bidirectional_toggle_test"
    action_id = "switch_induction_cooking"

    # Ensure clean initial state (action is NOT completed)
    initial = ImpactService.get_summary(session)
    if action_id in initial.completed_action_ids:
        # Toggle off first to reach known baseline
        ImpactService.toggle_action(action_id, session)

    baseline = ImpactService.get_summary(session)
    assert action_id not in baseline.completed_action_ids, "Baseline must have action uncompleted"
    baseline_co2e = baseline.cumulative.total_co2e_saved_kg

    # Toggle ON
    after_on = ImpactService.toggle_action(action_id, session)
    assert action_id in after_on.completed_action_ids, "Action must be completed after toggle-on"
    assert after_on.cumulative.total_co2e_saved_kg >= baseline_co2e, (
        "CO2e must not decrease after completing an action"
    )

    # Toggle OFF
    after_off = ImpactService.toggle_action(action_id, session)
    assert action_id not in after_off.completed_action_ids, "Action must be removed after toggle-off"
    assert after_off.cumulative.total_co2e_saved_kg <= after_on.cumulative.total_co2e_saved_kg, (
        "CO2e must not increase after removing an action"
    )
