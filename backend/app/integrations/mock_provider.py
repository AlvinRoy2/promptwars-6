import math
from datetime import datetime, timezone
from typing import Dict, Any, List
from app.knowledge.health_sources import WHO_AIR_QUALITY_GUIDELINES, EPA_BREAKPOINTS

MOCK_CITIES = {
    "new delhi": {
        "name": "New Delhi",
        "region": "National Capital Region",
        "country": "India",
        "lat": 28.6139,
        "lon": 77.2090,
        "base_pm25": 245.0,
        "base_pm10": 380.0,
        "base_no2": 65.0,
        "base_o3": 22.0,
        "base_temp": 15.0,
        "humidity": 82.0,
        "wind_speed": 3.8,
        "wind_dir": "NW",
        "inversion_risk": "Severe - Boundary Layer < 120m trapping vehicular & agricultural aerosol",
        "source": "Aethera Winter Air Station (CPCB Refined Simulation)"
    },
    "lahore": {
        "name": "Lahore",
        "region": "Punjab",
        "country": "Pakistan",
        "lat": 31.5204,
        "lon": 74.3587,
        "base_pm25": 285.0,
        "base_pm10": 420.0,
        "base_no2": 72.0,
        "base_o3": 19.0,
        "base_temp": 14.2,
        "humidity": 86.0,
        "wind_speed": 2.5,
        "wind_dir": "W",
        "inversion_risk": "Critical - Calm winds & nocturnal radiation inversion",
        "source": "Aethera Winter Air Station (EPD Simulation)"
    },
    "beijing": {
        "name": "Beijing",
        "region": "Hebei Plain",
        "country": "China",
        "lat": 39.9042,
        "lon": 116.4074,
        "base_pm25": 162.0,
        "base_pm10": 210.0,
        "base_no2": 54.0,
        "base_o3": 31.0,
        "base_temp": 2.0,
        "humidity": 64.0,
        "wind_speed": 7.2,
        "wind_dir": "N",
        "inversion_risk": "Moderate - Mountain-Valley breeze trapping northern heating emissions",
        "source": "Aethera Winter Air Station (CNEMC Simulation)"
    },
    "salt lake city": {
        "name": "Salt Lake City",
        "region": "Utah Basin",
        "country": "United States",
        "lat": 40.7608,
        "lon": -111.8910,
        "base_pm25": 58.0,
        "base_pm10": 85.0,
        "base_no2": 38.0,
        "base_o3": 28.0,
        "base_temp": -1.0,
        "humidity": 75.0,
        "wind_speed": 4.0,
        "wind_dir": "SE",
        "inversion_risk": "Elevated - Persistent Cold Air Pool (CAP) trapping valley particulates",
        "source": "Aethera Winter Air Station (Utah DEQ Simulation)"
    },
    "bakersfield": {
        "name": "Bakersfield",
        "region": "San Joaquin Valley, CA",
        "country": "United States",
        "lat": 35.3733,
        "lon": -119.0187,
        "base_pm25": 72.0,
        "base_pm10": 110.0,
        "base_no2": 42.0,
        "base_o3": 35.0,
        "base_temp": 11.5,
        "humidity": 80.0,
        "wind_speed": 3.1,
        "wind_dir": "NW",
        "inversion_risk": "High - Tule Fog subsidence inversion trapping diesel & biomass particulates",
        "source": "Aethera Winter Air Station (SJVAPCD Simulation)"
    },
    "london": {
        "name": "London",
        "region": "Greater London",
        "country": "United Kingdom",
        "lat": 51.5074,
        "lon": -0.1278,
        "base_pm25": 28.0,
        "base_pm10": 42.0,
        "base_no2": 45.0,
        "base_o3": 25.0,
        "base_temp": 6.5,
        "humidity": 84.0,
        "wind_speed": 9.5,
        "wind_dir": "SW",
        "inversion_risk": "Low - Normal maritime mixing with localized residential wood-smoke accumulation",
        "source": "Aethera Winter Air Station (LondonAir Simulation)"
    }
}

def calculate_us_aqi_pm25(pm25: float) -> int:
    """Calculate standard US EPA AQI from PM2.5 concentration using piecewise linear interpolation."""
    breakpoints = [
        (0.0, 12.0, 0, 50),
        (12.1, 35.4, 51, 100),
        (35.5, 55.4, 101, 150),
        (55.5, 150.4, 151, 200),
        (150.5, 250.4, 201, 300),
        (250.5, 350.4, 301, 400),
        (350.5, 500.4, 401, 500)
    ]
    if pm25 <= 0:
        return 0
    if pm25 > 500.4:
        return min(round(500 + (pm25 - 500.4) * 0.5), 999)
    
    for c_low, c_high, i_low, i_high in breakpoints:
        if c_low <= pm25 <= c_high:
            return round(((i_high - i_low) / (c_high - c_low)) * (pm25 - c_low) + i_low)
    return 300

def get_severity_for_aqi(aqi: int) -> Dict[str, str]:
    for bp in EPA_BREAKPOINTS:
        if aqi <= bp["max_aqi"]:
            return bp
    return EPA_BREAKPOINTS[-1]

def generate_diurnal_24h(base_pm25: float, base_temp: float) -> List[Dict[str, Any]]:
    """
    Generates a realistic 24-hour diurnal profile of a winter smog day.
    Inversion peaks at 07:00-09:00 and 20:00-22:00.
    Solar mixing reduces PM2.5 at 13:00-15:00.
    """
    forecast = []
    current_hour = datetime.now().hour
    
    for i in range(24):
        hour_val = (current_hour + i) % 24
        hour_str = f"{hour_val:02d}:00"
        
        # Diurnal inversion factor calculation
        # Morning peak (07-09) and evening peak (20-22)
        inversion_factor = 1.0
        if 6 <= hour_val <= 9:
            inversion_factor = 1.35  # Cold ground inversion + traffic
        elif 10 <= hour_val <= 11:
            inversion_factor = 1.15
        elif 12 <= hour_val <= 15:
            inversion_factor = 0.68  # Solar thermal convection breaks inversion!
        elif 16 <= hour_val <= 18:
            inversion_factor = 1.05
        elif 19 <= hour_val <= 23:
            inversion_factor = 1.28  # Radiative cooling traps smoke/traffic
        else:
            inversion_factor = 1.10
        
        # Slight sinusoidal temperature variation
        temp = base_temp + 5.0 * math.sin((hour_val - 8) * math.pi / 12)
        pm25 = max(5.0, round(base_pm25 * inversion_factor, 1))
        hour_aqi = calculate_us_aqi_pm25(pm25)
        
        is_inversion = inversion_factor >= 1.2
        is_safe_window = (12 <= hour_val <= 15) and (pm25 < base_pm25 * 0.8)
        
        forecast.append({
            "hour": hour_str,
            "aqi": hour_aqi,
            "pm2_5": pm25,
            "temperature_c": round(temp, 1),
            "is_inversion_active": is_inversion,
            "is_safe_outdoor_window": is_safe_window
        })
    return forecast

def get_mock_city_data(city_query: str) -> Dict[str, Any]:
    query_clean = city_query.strip().lower()
    city_data = MOCK_CITIES.get(query_clean)
    
    if not city_data:
        # Match substring or default to New Delhi
        for key, val in MOCK_CITIES.items():
            if key in query_clean or query_clean in key:
                city_data = val
                break
        if not city_data:
            city_data = MOCK_CITIES["new delhi"]
    
    # Calculate current diurnal variation based on current hour
    current_hour = datetime.now().hour
    forecast_24h = generate_diurnal_24h(city_data["base_pm25"], city_data["base_temp"])
    current_point = forecast_24h[0]
    
    current_pm25 = current_point["pm2_5"]
    current_pm10 = round(city_data["base_pm10"] * (current_pm25 / city_data["base_pm25"]), 1)
    current_aqi = current_point["aqi"]
    severity = get_severity_for_aqi(current_aqi)
    
    # Find best ventilation window in next 24h
    safe_hours = [f for f in forecast_24h if f["is_safe_outdoor_window"]]
    if safe_hours:
        window_start = safe_hours[0]["hour"]
        window_end = safe_hours[-1]["hour"]
        ventilation_window = {
            "window": f"{window_start} - {window_end}",
            "status": "Recommended",
            "reason": "Midday convective solar mixing temporarily thins the surface inversion layer."
        }
    else:
        ventilation_window = {
            "window": "None Recommended Today",
            "status": "Sealed",
            "reason": "Severe 24-hour inversion persists. Rely exclusively on indoor recirculated HEPA filtration."
        }

    return {
        "location": {
            "name": city_data["name"],
            "region": city_data["region"],
            "country": city_data["country"],
            "lat": city_data["lat"],
            "lon": city_data["lon"]
        },
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": city_data["source"],
        "is_demo_mode": True,
        "aqi": current_aqi,
        "category": severity["category"],
        "color": severity["color"],
        "primary_pollutant": "PM2.5",
        "pollutants": {
            "pm2_5": {
                "value": current_pm25,
                "unit": "µg/m³",
                "standard_ratio": round(current_pm25 / WHO_AIR_QUALITY_GUIDELINES["pm2_5_24h_target"], 1),
                "status": severity["category"],
                "description": f"{round(current_pm25 / WHO_AIR_QUALITY_GUIDELINES['pm2_5_24h_target'], 1)}x the WHO 24h safety limit (15 µg/m³)."
            },
            "pm10": {
                "value": current_pm10,
                "unit": "µg/m³",
                "standard_ratio": round(current_pm10 / WHO_AIR_QUALITY_GUIDELINES["pm10_24h_target"], 1),
                "status": "Severe" if current_pm10 > 150 else "Moderate",
                "description": "Coarse dust and combustion ash; irritates upper airways and nasal passages."
            },
            "no2": {
                "value": city_data["base_no2"],
                "unit": "µg/m³",
                "standard_ratio": round(city_data["base_no2"] / WHO_AIR_QUALITY_GUIDELINES["no2_24h_target"], 1),
                "status": "Elevated" if city_data["base_no2"] > 40 else "Moderate",
                "description": "Vehicular combustion gas; directly triggers bronchial spasms and reduces airway immunity."
            },
            "o3": {
                "value": city_data["base_o3"],
                "unit": "µg/m³",
                "standard_ratio": round(city_data["base_o3"] / 100.0, 2),
                "status": "Low (Winter suppression)",
                "description": "Surface ozone is typically low during winter smog due to reduced photochemical UV actinic flux."
            }
        },
        "weather": {
            "temperature_c": current_point["temperature_c"],
            "humidity_pct": city_data["humidity"],
            "wind_speed_kmh": city_data["wind_speed"],
            "wind_direction": city_data["wind_dir"],
            "inversion_risk": city_data["inversion_risk"],
            "inversion_explanation": (
                "Thermal inversion occurs when a layer of warm air acts as a ceiling, trapping cold, pollutant-dense air "
                "close to ground level. High relative humidity causes hygroscopic growth of sulfate/nitrate particulates into dense smog."
            )
        },
        "health_guidance": {
            "general": severity["advice"],
            "children_and_teens": "Keep indoors during morning and night peaks. Substitute outdoor recess with low-activity indoor games.",
            "elderly": "Strictly remain in sealed, filtered environments. Monitor peak expiratory flow if asthmatic.",
            "respiratory_and_cardiac": "Have rescue inhalers and prescribed cardiac meds accessible. Avoid all cold air hyperventilation.",
            "outdoor_workers": "Mandatory N95 / FFP2 respirator with tight seal. Replace mask after 8 cumulative hours of exposure."
        },
        "forecast_24h": forecast_24h,
        "ventilation_window": ventilation_window
    }
