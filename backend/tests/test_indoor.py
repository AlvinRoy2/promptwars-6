import pytest
from app.schemas.indoor import CADRCalculationRequest
from app.services.indoor_service import IndoorService

def test_cadr_calculation():
    req = CADRCalculationRequest(
        room_name="Bedroom",
        room_length_m=5.0,
        room_width_m=4.0,
        ceiling_height_m=2.5,
        target_ach=4.0
    )
    res = IndoorService.calculate_cadr(req)
    assert res.room_area_sqm == 20.0
    assert res.room_volume_m3 == 50.0
    assert res.recommended_cadr_m3h == 200.0
    assert res.recommended_cadr_cfm == round(200.0 * 0.588578, 1)
    assert res.estimated_clearing_time_min > 0

def test_indoor_guidelines_banned_practices():
    guidelines = IndoorService.get_indoor_guidelines(outdoor_pm25=180.0)
    assert guidelines.ventilation_allowed is False
    assert any("Ozone" in p for p in guidelines.banned_practices)
