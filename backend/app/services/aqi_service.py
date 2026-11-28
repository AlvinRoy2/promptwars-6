from typing import Dict, Any, Optional
from app.integrations.open_meteo import fetch_air_quality
from app.integrations.mock_provider import get_mock_city_data, MOCK_CITIES

class AQIService:
    @staticmethod
    async def get_current_aqi(lat: float, lon: float, city_name: Optional[str] = None, force_demo: bool = False) -> Dict[str, Any]:
        if force_demo:
            fallback = city_name if city_name else "New Delhi"
            data = get_mock_city_data(fallback)
            data["location"]["lat"] = lat
            data["location"]["lon"] = lon
            if city_name:
                data["location"]["name"] = city_name
            return data
        
        return await fetch_air_quality(lat, lon, city_name)

    @staticmethod
    def get_supported_demo_cities():
        return [
            {"name": val["name"], "country": val["country"], "lat": val["lat"], "lon": val["lon"], "region": val["region"]}
            for val in MOCK_CITIES.values()
        ]
