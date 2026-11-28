import pytest
from app.integrations.mock_provider import calculate_us_aqi_pm25, get_mock_city_data, generate_diurnal_24h

def test_aqi_breakpoints():
    assert calculate_us_aqi_pm25(10.0) <= 50
    assert 51 <= calculate_us_aqi_pm25(25.0) <= 100
    assert 151 <= calculate_us_aqi_pm25(75.0) <= 200
    assert 201 <= calculate_us_aqi_pm25(180.0) <= 300
    assert calculate_us_aqi_pm25(300.0) >= 301

def test_mock_city_data():
    data = get_mock_city_data("New Delhi")
    assert data["location"]["name"] == "New Delhi"
    assert data["aqi"] > 200
    assert "pm2_5" in data["pollutants"]
    assert len(data["forecast_24h"]) == 24

def test_diurnal_profile_inversion():
    forecast = generate_diurnal_24h(base_pm25=200.0, base_temp=15.0)
    assert len(forecast) == 24
    # Check that at least some hours show inversion or safe window
    inversion_hours = [f for f in forecast if f["is_inversion_active"]]
    assert len(inversion_hours) > 0
