from typing import Dict, List, Optional
from collections import OrderedDict
from app.schemas.impact import ActionItem, CumulativeImpact, ImpactSummaryResponse
from app.knowledge.health_sources import EMISSION_CALCULATION_STANDARDS

# Catalog of sustainable, evidence-based low-emission alternatives
ACTION_CATALOG: Dict[str, ActionItem] = {
    "metro_commute_15km": ActionItem(
        id="metro_commute_15km",
        title="15 km Electric Metro / Train instead of Solo Car",
        category="transport",
        description="Shift morning and evening office commute to electrified rapid mass transit.",
        co2e_kg=round(15.0 * EMISSION_CALCULATION_STANDARDS["net_commute_saved_co2e_per_km"], 2),  # ~2.22 kg
        fuel_liters=round(15.0 * EMISSION_CALCULATION_STANDARDS["ice_fuel_liters_per_km"], 2),     # ~1.23 L
        exposure_avoided_min=45,
        km_avoided=15.0,
        calculation_methodology="15 km * (180g ICE car - 32g electric rail) / 1000 = 2.22 kg CO2e."
    ),
    "carpool_shared_20km": ActionItem(
        id="carpool_shared_20km",
        title="3-Person Neighborhood Carpool (20 km)",
        category="transport",
        description="Share vehicle occupancy for school run or cross-city commute.",
        co2e_kg=round(20.0 * 0.180 * (2.0 / 3.0), 2),  # 2.40 kg
        fuel_liters=round(20.0 * 0.082 * (2.0 / 3.0), 2),  # 1.09 L
        exposure_avoided_min=30,
        km_avoided=20.0,
        calculation_methodology="20 km * 180g CO2e * (2 vehicles taken off road / 3 riders) = 2.40 kg CO2e."
    ),
    "wfh_remote_day": ActionItem(
        id="wfh_remote_day",
        title="Remote Work / Avoid Unnecessary City Travel",
        category="transport",
        description="Eliminate round-trip daily vehicular travel during peak winter inversion days.",
        co2e_kg=4.50,
        fuel_liters=2.05,
        exposure_avoided_min=75,
        km_avoided=25.0,
        calculation_methodology="Based on 25 km eliminated ICE round-trip city commute."
    ),
    "switch_induction_cooking": ActionItem(
        id="switch_induction_cooking",
        title="Electric Induction Cooking for Daily Meals",
        category="indoor_energy",
        description="Cook meals using electric induction rather than combustion gas burner.",
        co2e_kg=0.48,
        fuel_liters=0.0,
        exposure_avoided_min=60,
        km_avoided=0.0,
        calculation_methodology="Eliminates 2 hours of indoor combustion releasing 60-100 ppb NO2 and particulate aerosols."
    ),
    "zero_leaf_burning": ActionItem(
        id="zero_leaf_burning",
        title="Bag & Compost Organic Garden Biomass (No Burning)",
        category="community",
        description="Prevent open burning of dry autumn leaves and garden trimmings.",
        co2e_kg=3.20,
        fuel_liters=0.0,
        exposure_avoided_min=120,
        km_avoided=0.0,
        calculation_methodology="Prevents release of ~180g raw black carbon and PM2.5 directly at ground respiration level."
    ),
    "prefilter_sleep_sanctuary": ActionItem(
        id="prefilter_sleep_sanctuary",
        title="Nighttime Sealed HEPA Sanctuary (8 Hours)",
        category="personal_protection",
        description="Maintain < 15 µg/m³ indoor particulate level during sleeping hours.",
        co2e_kg=0.0,
        fuel_liters=0.0,
        exposure_avoided_min=480,
        km_avoided=0.0,
        calculation_methodology=(
            "8h * 0.48 m3/h respiration * (200 µg/m3 outdoor - 15 µg/m3 HEPA indoor) = 710.4 µg PM2.5 "
            "particulate mass kept out of deep lung tissue."
        )
    ),
    "certified_n95_seal": ActionItem(
        id="certified_n95_seal",
        title="Certified N95 / FFP2 Mask Seal During Unavoidable Transit",
        category="personal_protection",
        description="Wear tight-fitting respirator with no facial hair air leakage during station transfers.",
        co2e_kg=0.0,
        fuel_liters=0.0,
        exposure_avoided_min=60,
        km_avoided=0.0,
        calculation_methodology="Reduces particle inhalation by 95% over a 60-minute outdoor transit exposure."
    )
}

# In-memory store for session actions with LRU eviction to prevent memory leak
MAX_SESSIONS = 1000
_USER_COMPLETED_ACTIONS: OrderedDict[str, List[str]] = OrderedDict()

class ImpactService:
    @staticmethod
    def get_summary(session_id: str = "default_user") -> ImpactSummaryResponse:
        # Move session to end of LRU
        if session_id in _USER_COMPLETED_ACTIONS:
            _USER_COMPLETED_ACTIONS.move_to_end(session_id)
            completed_ids = _USER_COMPLETED_ACTIONS[session_id]
        else:
            completed_ids = ["metro_commute_15km", "prefilter_sleep_sanctuary"]
            _USER_COMPLETED_ACTIONS[session_id] = list(completed_ids)
            if len(_USER_COMPLETED_ACTIONS) > MAX_SESSIONS:
                _USER_COMPLETED_ACTIONS.popitem(last=False)
        
        total_co2e = 0.0
        total_fuel = 0.0
        total_exposure_min = 0
        car_km_avoided = 0.0
        
        for aid in completed_ids:
            if aid in ACTION_CATALOG:
                item = ACTION_CATALOG[aid]
                total_co2e += item.co2e_kg
                total_fuel += item.fuel_liters
                total_exposure_min += item.exposure_avoided_min
                car_km_avoided += item.km_avoided

        resilience_points = int(len(completed_ids) * 50 + total_co2e * 20)
        
        cumulative = CumulativeImpact(
            total_actions_completed=len(completed_ids),
            total_co2e_saved_kg=round(total_co2e, 2),
            total_fuel_saved_liters=round(total_fuel, 2),
            total_exposure_avoided_hours=round(total_exposure_min / 60.0, 1),
            total_car_km_avoided=round(car_km_avoided, 1),
            community_resilience_points=resilience_points
        )
        
        assumptions = {
            "Vehicle Emissions Factor": "0.180 kg CO2e / km based on average petrol passenger car (IPCC AR5 / UK BEIS 2023).",
            "Electric Mass Transit Factor": "0.032 kg CO2e / passenger-km based on municipal electric grid rail.",
            "Vehicle Fuel Intensity": "0.082 Litres / km (~12.2 km/L city traffic consumption).",
            "Human Inhalation Volume": "0.48 m³ of air per hour for an adult at rest or light sedentary activity.",
            "PM2.5 Removal Efficiency": "True HEPA filtration removes ≥ 99.97% of 0.3 µm particles; sealed room achieves ~90% steady state."
        }
        
        disclaimer = (
            "Environmental Accounting Notice: Avoided emissions and exposure metrics represent mathematically transparent "
            "model estimates derived from verified transport and pulmonary coefficients. While household decisions eliminate personal "
            "exposure and prevent localized emissions, Aethera explicitly does not claim that an individual family's choices single-handedly "
            "alter regional municipal ambient AQI readings."
        )

        return ImpactSummaryResponse(
            session_id=session_id,
            cumulative=cumulative,
            completed_action_ids=completed_ids,
            available_actions=list(ACTION_CATALOG.values()),
            calculation_assumptions=assumptions,
            environmental_disclaimer=disclaimer
        )

    @staticmethod
    def toggle_action(action_id: str, session_id: str = "default_user") -> ImpactSummaryResponse:
        if session_id not in _USER_COMPLETED_ACTIONS:
            _USER_COMPLETED_ACTIONS[session_id] = ["metro_commute_15km", "prefilter_sleep_sanctuary"]
        
        _USER_COMPLETED_ACTIONS.move_to_end(session_id)
        current_list = _USER_COMPLETED_ACTIONS[session_id]
        if action_id in current_list:
            current_list.remove(action_id)
        else:
            if action_id in ACTION_CATALOG:
                current_list.append(action_id)
        
        _USER_COMPLETED_ACTIONS[session_id] = current_list
        if len(_USER_COMPLETED_ACTIONS) > MAX_SESSIONS:
            _USER_COMPLETED_ACTIONS.popitem(last=False)

        return ImpactService.get_summary(session_id)
