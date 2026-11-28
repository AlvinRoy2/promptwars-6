from typing import List, Dict, Any, Optional
from app.schemas.plan import (
    DailyPlanRequest, DailyPlanResponse, TimeSlicePlan, ActionRecommendation, HouseholdProfile
)
from app.services.aqi_service import AQIService


class PlanService:
    @staticmethod
    async def generate_daily_plan(req: DailyPlanRequest) -> DailyPlanResponse:
        """Async entry point — fetches AQI data (respecting demo mode) then delegates to sync builder."""
        force_demo = getattr(req, "demo", False) or False
        aqi_data = await AQIService.get_current_aqi(
            lat=req.lat,
            lon=req.lon,
            city_name=req.location_name,
            force_demo=force_demo
        )
        return PlanService._build_plan(req, aqi_data)

    @staticmethod
    def _build_morning_recommendations(h: HouseholdProfile, is_severe: bool) -> List[ActionRecommendation]:
        """Generate morning inversion routines prioritized by household vulnerability profile."""
        recs: List[ActionRecommendation] = []

        # Universal baseline for every household during morning thermal stagnation
        recs.append(ActionRecommendation(
            id="rec_morn_seal_windows",
            title="Seal All Windows & Doors Through Morning Inversion",
            category="indoor_sealing",
            priority="critical" if is_severe else "high",
            reason="Winter thermal inversion creates a smog ceiling between ground level and ~100-300m. Every opened window during morning hours floods living spaces with peak PM2.5.",
            recommended_action="Check all window seals and close any gaps with draught excluders. Keep entrance doors closed except during transit.",
            expected_benefit="Maintains indoor PM2.5 15-25 µg/m³ lower than outside levels throughout the inversion period.",
            benefit_type="measured",
            co2e_saved_kg=0.0,
            exposure_avoided_min=120,
            is_sustainable_alternative=False,
            tags=["Morning Inversion", "Home Sealing"]
        ))

        if h.has_children:
            recs.append(ActionRecommendation(
                id="rec_morn_kids_transit",
                title="School Commute: Closed Cabin Transit with Recirculation",
                category="vulnerable_care",
                priority="critical" if is_severe else "high",
                reason="Cold ground thermal inversion traps PM2.5 at surface breathing height (< 1.5m). Walking or open autorickshaws expose children to peak toxicity.",
                recommended_action="Use shared carpool or electric school bus with windows rolled up and AC set to Internal Recirculation.",
                expected_benefit="Reduces child PM2.5 exposure by ~75-85% compared to open roadside walking.",
                benefit_type="measured",
                co2e_saved_kg=1.8,
                exposure_avoided_min=35,
                is_sustainable_alternative=True,
                tags=["Children", "School Run", "Carpool"]
            ))

        if h.has_respiratory or h.has_elderly:
            recs.append(ActionRecommendation(
                id="rec_morn_inversion_seal",
                title="Strict Morning Indoor Enclosure for Sensitive Lungs",
                category="vulnerable_care",
                priority="critical",
                reason="Morning temperature inversion produces the highest 24-hour concentration of fine soot particles. Inhaling cold aerosol triggers bronchospasms.",
                recommended_action="Keep all perimeter windows securely sealed until at least 11:30 AM. Run HEPA air purifier on continuous medium speed.",
                expected_benefit="Avoids sudden drop in peak expiratory flow and prevents asthma exacerbation.",
                benefit_type="measured",
                co2e_saved_kg=0.0,
                exposure_avoided_min=180,
                is_sustainable_alternative=False,
                tags=["Asthma Care", "Elderly", "HEPA"]
            ))

        if h.commute_mode in ["car", "motorcycle"]:
            recs.append(ActionRecommendation(
                id="rec_morn_metro_shift",
                title="Replace Solo Vehicle Commute with Rail or Carpool",
                category="commute",
                priority="high",
                reason="Vehicular idling in dense winter smog accounts for 30-40% of localized urban NO2 and black carbon spikes.",
                recommended_action="Take the electric metro line or join a 3-person neighborhood carpool. Wear an N95 mask for platform transfers.",
                expected_benefit="Saves ~2.2 kg CO2e and removes personal vehicle from morning congestion corridor.",
                benefit_type="estimated",
                co2e_saved_kg=2.2,
                exposure_avoided_min=40,
                is_sustainable_alternative=True,
                tags=["Public Transit", "Commute", "Carbon Reduction"]
            ))

        if h.outdoor_exercise:
            recs.append(ActionRecommendation(
                id="rec_morn_shift_exercise",
                title="Postpone Outdoor Jogging / Cycling to Indoor Gym",
                category="outdoor",
                priority="critical",
                reason="Heavy aerobic breathing increases lung ventilation from 6 L/min to 60-80 L/min, driving submicron particles past the bronchial tree directly into blood capillaries.",
                recommended_action="Substitute morning road run with indoor treadmill, stationary bike, or yoga in a filtered room.",
                expected_benefit="Eliminates inhalation of ~450 µg of toxic particulate mass per 45-minute workout.",
                benefit_type="measured",
                co2e_saved_kg=0.0,
                exposure_avoided_min=60,
                is_sustainable_alternative=False,
                tags=["Fitness", "Pulmonary Safety"]
            ))

        return recs

    @staticmethod
    def _build_midday_recommendations(is_severe: bool) -> List[ActionRecommendation]:
        """Generate midday solar convection window recommendations."""
        safe_vent_time = "13:00 - 14:30"
        return [
            ActionRecommendation(
                id="rec_midday_ventilation",
                title=f"Solar Boundary Mixing Window ({safe_vent_time})",
                category="indoor_sealing",
                priority="medium",
                reason="Sunlight warms the ground, creating vertical thermal updrafts that thin the surface smog layer. PM2.5 drops by 30-50% compared to morning.",
                recommended_action=(
                    "Open opposing windows for 15-20 minutes to purge accumulated indoor CO2 and moisture, "
                    "then re-seal and run purifiers on High for 25 minutes." if not is_severe else
                    "Keep windows closed today as PM2.5 remains hazardous even during solar peak. Rely on recirculated HEPA."
                ),
                expected_benefit="Refreshes indoor air and drops CO2 below 800 ppm without major PM2.5 intrusion.",
                benefit_type="measured" if not is_severe else "qualitative",
                co2e_saved_kg=0.0,
                exposure_avoided_min=20,
                is_sustainable_alternative=False,
                tags=["Ventilation", "CO2 Management"]
            ),
            ActionRecommendation(
                id="rec_midday_sustainable_lunch",
                title="Consolidate Errands & Electric Lunch Delivery",
                category="energy",
                priority="medium",
                reason="Short vehicular trips with cold engine starts emit 3x more hydrocarbons and CO per kilometer than warmed engines.",
                recommended_action="Batch any unavoidable neighborhood pharmacy or grocery errands into one midday trip or walk using an N95 mask.",
                expected_benefit="Prevents unnecessary cold-start vehicle emissions and reduces street congestion.",
                benefit_type="estimated",
                co2e_saved_kg=0.9,
                exposure_avoided_min=25,
                is_sustainable_alternative=True,
                tags=["Trip Chaining", "Errands"]
            )
        ]

    @staticmethod
    def _build_evening_recommendations() -> List[ActionRecommendation]:
        """Generate evening radiative cooling and nighttime sanctuary recommendations."""
        return [
            ActionRecommendation(
                id="rec_eve_clean_cooking",
                title="Exhaust-Assisted Clean Cooking & Induction Preference",
                category="indoor_sealing",
                priority="high",
                reason="Unvented gas stoves produce peaks of 100-300 ppb nitrogen dioxide and millions of ultrafine combustion particles per cubic centimeter.",
                recommended_action="Switch to electric induction burner or ensure kitchen range hood exhausts outside throughout food preparation.",
                expected_benefit="Maintains indoor kitchen NO2 levels below WHO safety guideline of 25 µg/m³.",
                benefit_type="measured",
                co2e_saved_kg=0.5,
                exposure_avoided_min=45,
                is_sustainable_alternative=True,
                tags=["Clean Cooking", "Kitchen Safety"]
            ),
            ActionRecommendation(
                id="rec_eve_bedroom_sanctuary",
                title="Pre-Condition Sleeping Sanctuary (45 min Turbo Purge)",
                category="vulnerable_care",
                priority="high",
                reason="Humans spend 7-9 continuous hours sleeping in one room. Overnight radiative inversion will peak outdoor smog between 10 PM and 4 AM.",
                recommended_action="Close bedroom windows and doors tightly. Run HEPA purifier on Turbo from 9:00 PM to 9:45 PM, then switch to Quiet Sleep mode.",
                expected_benefit="Guarantees nighttime sleep in pristine air (< 10 µg/m³ PM2.5), reducing cardiac stress and morning wheezing.",
                benefit_type="measured",
                co2e_saved_kg=0.0,
                exposure_avoided_min=480,
                is_sustainable_alternative=False,
                tags=["Sleep Sanctuary", "Cardio Health"]
            ),
            ActionRecommendation(
                id="rec_eve_community_no_burn",
                title="Zero Waste Burning & Leaf Disposal Vigilance",
                category="energy",
                priority="critical",
                reason="Nighttime dry leaf, trash, and wood burning by neighbors gets trapped under the cold air ceiling, multiplying local PM2.5 by 400%.",
                recommended_action="Compost garden waste. Report open municipal burning to local clean-air helplines or community security boards.",
                expected_benefit="Protects immediate neighborhood air from carcinogenic polycyclic aromatic hydrocarbons (PAHs).",
                benefit_type="qualitative",
                co2e_saved_kg=3.2,
                exposure_avoided_min=90,
                is_sustainable_alternative=True,
                tags=["Community Action", "Zero Burning"]
            )
        ]

    @staticmethod
    def _build_plan(req: DailyPlanRequest, aqi_data: Dict[str, Any]) -> DailyPlanResponse:
        """Synchronous pure-logic plan builder. Modular, deterministic, and testable without event loop."""
        current_aqi = aqi_data.get("aqi", 220)
        is_severe = current_aqi > 200

        morning_recs = PlanService._build_morning_recommendations(req.household, is_severe)
        midday_recs = PlanService._build_midday_recommendations(is_severe)
        evening_recs = PlanService._build_evening_recommendations()

        time_slices = [
            TimeSlicePlan(
                period="Morning Inversion (07:00 - 11:00)",
                headline="Inversion Cap: Peak Ground Pollution",
                atmospheric_state="Strong ground-level inversion trapping particulate emissions under 100m.",
                recommendations=morning_recs
            ),
            TimeSlicePlan(
                period="Midday Convection (12:00 - 16:00)",
                headline="Solar Convection: Optimal Operational Window",
                atmospheric_state="Solar warming elevates mixing boundary layer; lowest particulate density of the day.",
                recommendations=midday_recs
            ),
            TimeSlicePlan(
                period="Evening Stagnation (17:00 - 23:00)",
                headline="Nighttime Re-Inversion: Household Sealing",
                atmospheric_state="Rapid radiative cooling recreates surface ceiling; vehicular & biomass emissions accumulate.",
                recommendations=evening_recs
            )
        ]

        total_co2e = sum(r.co2e_saved_kg for s in time_slices for r in s.recommendations)
        total_exp = sum(r.exposure_avoided_min for s in time_slices for r in s.recommendations)

        summary = (
            f"Severe winter inversion conditions are active across {req.location_name or 'your region'} with an AQI of {current_aqi} ({aqi_data.get('category', 'Hazardous')}). "
            f"Tailored actions focus on protecting sensitive household members from cold morning particulates, taking advantage of the midday solar mixing window, "
            f"and securing a clean nighttime sleep sanctuary."
        )

        return DailyPlanResponse(
            daily_summary=summary,
            risk_level=aqi_data.get("category", "Hazardous"),
            safe_outdoor_window="13:00 - 14:30" if not is_severe else "None Recommended Today",
            time_slices=time_slices,
            total_potential_co2e_kg=round(total_co2e, 2),
            total_exposure_saved_min=total_exp
        )
