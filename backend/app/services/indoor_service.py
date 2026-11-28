import math
from typing import Dict, Any, List
from app.schemas.indoor import (
    CADRCalculationRequest, CADRCalculationResponse,
    RoomAuditItem, IndoorGuidelinesResponse
)
from app.knowledge.health_sources import INDOOR_AIR_STANDARDS

class IndoorService:
    @staticmethod
    def calculate_cadr(req: CADRCalculationRequest) -> CADRCalculationResponse:
        area_sqm = round(req.room_length_m * req.room_width_m, 2)
        volume_m3 = round(area_sqm * req.ceiling_height_m, 2)
        
        # CADR required = Volume * Target ACH
        cadr_m3h = round(volume_m3 * req.target_ach, 1)
        cadr_cfm = round(cadr_m3h * 0.588578, 1)  # 1 m3/h = 0.588578 CFM
        
        # Time to remove 90% of suspended particulates in a well-mixed room:
        # ln(0.10) ≈ -2.303 => t = (2.303 * Volume / CADR) * 60 minutes
        clearing_min = max(5, round((2.303 * volume_m3 / cadr_m3h) * 60))

        filter_recommendation = (
            "True HEPA (H13 or H14 compliant) with an activated carbon pre-filter for VOC adsorption. "
            "MERV-13 minimum if using a box-fan setup."
        )

        placement_rules = [
            "Position the purifier centrally or at least 0.5m away from walls and dense drapery.",
            "Avoid blocking the intake grill; elevate unit 30-50 cm off carpets where coarse settled dust resides.",
            "Keep internal room doors closed when running at night to maximize Air Changes per Hour (ACH).",
            "Do not point the direct airflow at sleeping infants' faces to avoid mucosal drying."
        ]

        safety_warnings = [
            "CRITICAL: Never purchase devices with built-in unswitchable ionizers or 'plasma/ozone' modes.",
            "Check that pre-filters are vacuumed every 2 weeks during severe smog season to maintain fan velocity."
        ]

        return CADRCalculationResponse(
            room_name=req.room_name,
            room_area_sqm=area_sqm,
            room_volume_m3=volume_m3,
            recommended_cadr_m3h=cadr_m3h,
            recommended_cadr_cfm=cadr_cfm,
            target_ach=req.target_ach,
            estimated_clearing_time_min=clearing_min,
            filter_grade_recommendation=filter_recommendation,
            placement_rules=placement_rules,
            safety_warnings=safety_warnings
        )

    @staticmethod
    def get_indoor_guidelines(outdoor_pm25: float) -> IndoorGuidelinesResponse:
        ventilation_allowed = outdoor_pm25 < 75.0
        
        if outdoor_pm25 > 200:
            vent_window = "Completely Closed. Outdoor air is toxic (AQI > 250). Run recirculating HEPA purifiers continuously."
        elif outdoor_pm25 > 100:
            vent_window = "Restricted. Open windows only for 10-15 minutes during solar peak (13:30 - 14:30), followed by 30 minutes max purifier burst."
        else:
            vent_window = "Permitted for 30-45 minutes around 13:00 - 15:00 when ambient thermal inversion breaks."

        room_audits = [
            RoomAuditItem(
                id="living_sealing",
                room="Living Room",
                title="Weather-Strip Window Gaps & Balcony Slider Doors",
                priority="high",
                action="Apply dense adhesive foam or silicone seal strips along door jambs and sash tracks.",
                impact_explanation="Unsealed window frames allow passive infiltration of 40-60% of outdoor PM2.5 within 2 hours.",
                is_completed=False,
                evidence_level="ASHRAE Standard"
            ),
            RoomAuditItem(
                id="kitchen_exhaust",
                room="Kitchen",
                title="Pre-Vent Kitchen Before Igniting Gas Stoves",
                priority="critical",
                action="Run range hood exhaust on high 1 minute before turning on burners and for 5 minutes after cooking.",
                impact_explanation="Combusting gas releases 50-100 ppb NO2 and ultrafine particles that compound outdoor smog.",
                is_completed=False,
                evidence_level="Clinically Measured"
            ),
            RoomAuditItem(
                id="bedroom_clearing",
                room="Bedroom",
                title="Pre-Filter Sleeping Sanctuary 45 Minutes Before Bed",
                priority="high",
                action="Seal bedroom door and run HEPA purifier on Turbo for 45 minutes prior to sleep, then drop to Whisper mode.",
                impact_explanation="Ensures clean baseline of < 10 µg/m³ PM2.5 while preventing sleep disturbance from fan noise.",
                is_completed=False,
                evidence_level="Clinically Measured"
            ),
            RoomAuditItem(
                id="nursery_humidity",
                room="Nursery / Children's Room",
                title="Maintain 40-50% Relative Humidity with Distilled Water",
                priority="medium",
                action="Use ultrasonic or evaporative humidifiers only with distilled or reverse-osmosis water.",
                impact_explanation="Tap water in ultrasonic humidifiers aerosolizes dissolved minerals, artificially spiking PM2.5 readings.",
                is_completed=False,
                evidence_level="Clinically Measured"
            ),
            RoomAuditItem(
                id="avoid_dry_sweeping",
                room="All Rooms",
                title="Wet Mop Only — Eliminate Dry Broom Sweeping",
                priority="high",
                action="Clean floors using microfiber damp mop; avoid standard brooms which resuspend settled toxic fine dust.",
                impact_explanation="Dry sweeping resuspends coarse PM10 and bound heavy metals into respiratory breathing zones for 4+ hours.",
                is_completed=False,
                evidence_level="Qualitative Best Practice"
            )
        ]

        return IndoorGuidelinesResponse(
            current_outdoor_pm25=outdoor_pm25,
            ventilation_allowed=ventilation_allowed,
            recommended_ventilation_window=vent_window,
            room_audits=room_audits,
            banned_practices=INDOOR_AIR_STANDARDS["strictly_forbidden_practices"],
            safe_diy_filtration=INDOOR_AIR_STANDARDS["safe_diy_cpr_fan"]
        )
