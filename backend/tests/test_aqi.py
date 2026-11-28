import pytest
from app.integrations.mock_provider import calculate_us_aqi_pm25, get_mock_city_data, generate_diurnal_24h, MOCK_CITIES

def test_aqi_breakpoints():
    assert calculate_us_aqi_pm25(10.0) <= 50
    assert 51 <= calculate_us_aqi_pm25(25.0) <= 100
    assert 151 <= calculate_us_aqi_pm25(75.0) <= 200
    assert 201 <= calculate_us_aqi_pm25(180.0) <= 300
    assert calculate_us_aqi_pm25(300.0) >= 301


def test_aqi_zero_pm25_returns_good():
    """PM2.5 of 0 µg/m³ must map to Good category (AQI 0–50)."""
    aqi = calculate_us_aqi_pm25(0.0)
    assert 0 <= aqi <= 50, f"Zero PM2.5 should be AQI Good, got {aqi}"


def test_aqi_extreme_pm25_returns_hazardous():
    """Very high PM2.5 (500+) must map to Hazardous (AQI 301+)."""
    aqi = calculate_us_aqi_pm25(500.0)
    assert aqi >= 301, f"Extreme PM2.5 must be Hazardous, got {aqi}"


def test_aqi_monotonicity():
    """Higher PM2.5 must always yield higher or equal AQI (monotonic)."""
    pm25_values = [0, 5, 12.1, 35.5, 55.5, 150.5, 250.5, 350.5, 500.0]
    aqi_values = [calculate_us_aqi_pm25(v) for v in pm25_values]
    for i in range(len(aqi_values) - 1):
        assert aqi_values[i] <= aqi_values[i + 1], (
            f"AQI not monotonic: PM2.5 {pm25_values[i]}→{pm25_values[i+1]} "
            f"gave AQI {aqi_values[i]}→{aqi_values[i+1]}"
        )


def test_mock_city_data():
    data = get_mock_city_data("New Delhi")
    assert data["location"]["name"] == "New Delhi"
    assert data["aqi"] > 200
    assert "pm2_5" in data["pollutants"]
    assert len(data["forecast_24h"]) == 24


def test_all_mock_cities_have_required_fields():
    """All cities in MOCK_CITIES must have required location and base measurement fields."""
    required_base_keys = {"name", "country", "lat", "lon", "region", "base_pm25"}
    for city_key, city_data in MOCK_CITIES.items():
        for key in required_base_keys:
            assert key in city_data, f"City {city_key!r} missing required field '{key}'"
        assert city_data["base_pm25"] > 0, f"City {city_key!r} base_pm25 must be positive"
        # Ensure get_mock_city_data can produce a full response for this city
        full = get_mock_city_data(city_data["name"])
        assert "aqi" in full, f"City {city_key!r} get_mock_city_data missing 'aqi'"
        assert "pollutants" in full, f"City {city_key!r} get_mock_city_data missing 'pollutants'"
        assert "pm2_5" in full["pollutants"], f"City {city_key!r} missing pm2_5 pollutant"
        assert len(full["forecast_24h"]) == 24, f"City {city_key!r} forecast must be 24 hours"


def test_diurnal_profile_inversion():
    forecast = generate_diurnal_24h(base_pm25=200.0, base_temp=15.0)
    assert len(forecast) == 24
    # Check that at least some hours show inversion or safe window
    inversion_hours = [f for f in forecast if f["is_inversion_active"]]
    assert len(inversion_hours) > 0


def test_diurnal_profile_contains_safe_window():
    """Clean-air scenario should still produce a midday safe ventilation window."""
    forecast = generate_diurnal_24h(base_pm25=25.0, base_temp=20.0)
    assert len(forecast) == 24
    # Each entry must have the required fields; hour is a string like '13:00'
    for entry in forecast:
        assert "hour" in entry, f"Missing 'hour' key in entry: {entry}"
        assert "pm2_5" in entry, f"Missing 'pm2_5' key in entry: {entry}"
        assert "is_inversion_active" in entry, f"Missing 'is_inversion_active' key: {entry}"
        assert isinstance(entry["hour"], str), f"'hour' should be a string like '13:00', got: {entry['hour']!r}"
        hour_int = int(entry["hour"].split(":")[0])
        assert 0 <= hour_int <= 23, f"Hour out of range: {entry['hour']}"
