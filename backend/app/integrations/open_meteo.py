import httpx
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from app.integrations.mock_provider import get_mock_city_data, calculate_us_aqi_pm25, get_severity_for_aqi
from app.knowledge.health_sources import WHO_AIR_QUALITY_GUIDELINES

logger = logging.getLogger(__name__)

# In-memory cache for API calls: key = f"{round(lat, 2)}_{round(lon, 2)}", val = {timestamp, data}
_CACHE: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 1800  # 30 minutes

async def fetch_air_quality(lat: float, lon: float, city_name: Optional[str] = None) -> Dict[str, Any]:
    cache_key = f"{round(lat, 2)}_{round(lon, 2)}"
    now = datetime.now(timezone.utc)
    
    # Check cache
    if cache_key in _CACHE:
        entry = _CACHE[cache_key]
        if (now - entry["cached_at"]).total_seconds() < CACHE_TTL_SECONDS:
            return entry["data"]

    # Attempt Live Open-Meteo calls
    try:
        async with httpx.AsyncClient(timeout=1.5) as client:
            aq_url = (
                f"https://air-quality-api.open-meteo.com/v1/air-quality?"
                f"latitude={lat}&longitude={lon}&"
                f"hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi&"
                f"timezone=auto&forecast_days=2"
            )
            weather_url = (
                f"https://api.open-meteo.com/v1/forecast?"
                f"latitude={lat}&longitude={lon}&"
                f"current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure&"
                f"hourly=temperature_2m,relative_humidity_2m&"
                f"timezone=auto&forecast_days=2"
            )
            
            aq_resp, weather_resp = await client.get(aq_url), await client.get(weather_url)
            
            if aq_resp.status_code == 200 and weather_resp.status_code == 200:
                aq_json = aq_resp.json()
                weather_json = weather_resp.json()
                
                parsed_data = _transform_open_meteo(lat, lon, city_name, aq_json, weather_json)
                _CACHE[cache_key] = {"cached_at": now, "data": parsed_data}
                return parsed_data
            else:
                logger.warning(f"Open-Meteo non-200 response: AQ={aq_resp.status_code}, Weather={weather_resp.status_code}. Using fallback.")
    except Exception as e:
        logger.warning(f"Failed to fetch live Open-Meteo data: {e}. Falling back to high-fidelity winter simulation.")
    
    # Fallback to high-fidelity mock data
    fallback_query = city_name if city_name else "New Delhi"
    mock_data = get_mock_city_data(fallback_query)
    # Update lat/lon to match requested
    mock_data["location"]["lat"] = lat
    mock_data["location"]["lon"] = lon
    if city_name:
        mock_data["location"]["name"] = city_name
    return mock_data

def _transform_open_meteo(lat: float, lon: float, city_name: Optional[str], aq_json: dict, weather_json: dict) -> dict:
    hourly_aq = aq_json.get("hourly", {})
    current_weather = weather_json.get("current", {})
    hourly_weather = weather_json.get("hourly", {})
    
    pm25_series = hourly_aq.get("pm2_5", [])
    pm10_series = hourly_aq.get("pm10", [])
    no2_series = hourly_aq.get("nitrogen_dioxide", [])
    o3_series = hourly_aq.get("ozone", [])
    times = hourly_aq.get("time", [])
    temp_series = hourly_weather.get("temperature_2m", [])
    
    # Current index (closest to now or index 0)
    idx = 0
    curr_pm25 = pm25_series[idx] if pm25_series else 150.0
    curr_pm10 = pm10_series[idx] if pm10_series else 220.0
    curr_no2 = no2_series[idx] if no2_series else 45.0
    curr_o3 = o3_series[idx] if o3_series else 25.0
    
    calculated_aqi = calculate_us_aqi_pm25(curr_pm25)
    severity = get_severity_for_aqi(calculated_aqi)
    
    # Diurnal forecast for next 24 hours
    forecast_24h = []
    min_pm25 = 9999.0
    best_hour = None
    
    for i in range(min(24, len(times))):
        time_str = times[i]
        # parse hour "2026-11-17T14:00" -> "14:00"
        hour_part = time_str.split("T")[-1] if "T" in time_str else time_str
        pm = pm25_series[i] if i < len(pm25_series) else curr_pm25
        t = temp_series[i] if i < len(temp_series) else 15.0
        h_aqi = calculate_us_aqi_pm25(pm)
        
        # Inversion heuristic: early morning (06:00 - 09:00) with low wind & cold temp
        hour_int = int(hour_part.split(":")[0]) if ":" in hour_part else 0
        is_inversion = (6 <= hour_int <= 9 or 20 <= hour_int <= 23) and pm > 80
        is_safe = (12 <= hour_int <= 15) and pm < curr_pm25 * 0.85
        
        if pm < min_pm25:
            min_pm25 = pm
            best_hour = hour_part
            
        forecast_24h.append({
            "hour": hour_part,
            "aqi": h_aqi,
            "pm2_5": round(pm, 1),
            "temperature_c": round(t, 1),
            "is_inversion_active": is_inversion,
            "is_safe_outdoor_window": is_safe
        })
        
    ventilation_window = {
        "window": f"{best_hour} (Lowest Daily Particulate Dip)" if best_hour else "Midday (13:00 - 15:00)",
        "status": "Recommended (Short duration)" if min_pm25 < 150 else "Restricted / Sealed Only",
        "reason": f"Expected minimum outdoor PM2.5 reaches {round(min_pm25, 1)} µg/m³. Keep ventilation brief with HEPA filtration afterwards."
    }

    temp_c = current_weather.get("temperature_2m", 16.0)
    humidity = current_weather.get("relative_humidity_2m", 75.0)
    wind_kmh = current_weather.get("wind_speed_10m", 4.5)
    wind_deg = current_weather.get("wind_direction_10m", 0)
    
    # Wind direction to compass
    compass = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]
    wind_dir_str = compass[int((wind_deg / 22.5) + 0.5) % 16]

    inversion_level = "Severe" if wind_kmh < 5.0 and humidity > 70 and curr_pm25 > 120 else "Moderate"

    return {
        "location": {
            "name": city_name if city_name else "Monitored Coordinates",
            "region": "Open-Meteo European CAMS Grid",
            "country": "Live Station",
            "lat": lat,
            "lon": lon
        },
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Open-Meteo CAMS Atmospheric Service & NOAA GFS (Live)",
        "is_demo_mode": False,
        "aqi": calculated_aqi,
        "category": severity["category"],
        "color": severity["color"],
        "primary_pollutant": "PM2.5",
        "pollutants": {
            "pm2_5": {
                "value": round(curr_pm25, 1),
                "unit": "µg/m³",
                "standard_ratio": round(curr_pm25 / WHO_AIR_QUALITY_GUIDELINES["pm2_5_24h_target"], 1),
                "status": severity["category"],
                "description": f"{round(curr_pm25 / WHO_AIR_QUALITY_GUIDELINES['pm2_5_24h_target'], 1)}x WHO 24-hour limit."
            },
            "pm10": {
                "value": round(curr_pm10, 1),
                "unit": "µg/m³",
                "standard_ratio": round(curr_pm10 / WHO_AIR_QUALITY_GUIDELINES["pm10_24h_target"], 1),
                "status": "Elevated" if curr_pm10 > 100 else "Moderate",
                "description": "Coarse dust and combustion ash."
            },
            "no2": {
                "value": round(curr_no2, 1),
                "unit": "µg/m³",
                "standard_ratio": round(curr_no2 / WHO_AIR_QUALITY_GUIDELINES["no2_24h_target"], 1),
                "status": "Elevated" if curr_no2 > 40 else "Normal",
                "description": "Combustion byproduct from vehicle traffic and power generation."
            },
            "o3": {
                "value": round(curr_o3, 1),
                "unit": "µg/m³",
                "standard_ratio": round(curr_o3 / 100.0, 2),
                "status": "Low",
                "description": "Tropospheric ozone levels suppressed under winter conditions."
            }
        },
        "weather": {
            "temperature_c": round(temp_c, 1),
            "humidity_pct": round(humidity, 1),
            "wind_speed_kmh": round(wind_kmh, 1),
            "wind_direction": wind_dir_str,
            "inversion_risk": f"{inversion_level} - Cold stagnant boundary layer traps surface exhaust",
            "inversion_explanation": (
                "Low surface wind speed and high humidity trap fine particulate mass within the first 100 meters above ground."
            )
        },
        "health_guidance": {
            "general": severity["advice"],
            "children_and_teens": "Restrict outdoor physical exertion; keep classroom windows shut during morning inversion.",
            "elderly": "Remain in climate-controlled, HEPA-filtered rooms.",
            "respiratory_and_cardiac": "Maintain prescribed inhaler/cardiac medications within reach.",
            "outdoor_workers": "Wear certified tight-fitting N95/FFP2 respirators."
        },
        "forecast_24h": forecast_24h,
        "ventilation_window": ventilation_window
    }
