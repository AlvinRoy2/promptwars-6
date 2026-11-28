"""
Curated knowledge base of authoritative environmental, public health,
and pulmonary medicine standards (WHO, US EPA, CDC, Lancet Planetary Health, ASHRAE).
Used to ground both deterministic recommendations and GenAI reasoning.
"""

WHO_AIR_QUALITY_GUIDELINES = {
    "pm2_5_24h_target": 15.0,  # µg/m³
    "pm2_5_annual_target": 5.0,
    "pm10_24h_target": 45.0,
    "no2_24h_target": 25.0,
    "citation": "WHO Global Air Quality Guidelines (2021 update), World Health Organization, Geneva."
}

EPA_BREAKPOINTS = [
    {"max_aqi": 50, "category": "Good", "color": "#059669", "advice": "Air quality is satisfactory and poses little or no risk."},
    {"max_aqi": 100, "category": "Moderate", "color": "#D97706", "advice": "Acceptable air quality; unusually sensitive people may experience minor respiratory irritation."},
    {"max_aqi": 150, "category": "Unhealthy for Sensitive Groups", "color": "#EA580C", "advice": "Children, older adults, and individuals with respiratory conditions (asthma) should reduce strenuous outdoor exertion."},
    {"max_aqi": 200, "category": "Unhealthy", "color": "#DC2626", "advice": "Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects. Cease outdoor exercise."},
    {"max_aqi": 300, "category": "Very Unhealthy", "color": "#7C3AED", "advice": "Health alert: serious risk of respiratory symptoms and cardiovascular aggravation for the entire population. Keep windows strictly sealed."},
    {"max_aqi": 999, "category": "Hazardous", "color": "#881337", "advice": "Emergency conditions: the entire population is likely to be affected. Avoid all outdoor physical presence; run HEPA filtration continuously."}
]

INDOOR_AIR_STANDARDS = {
    "cadr_standard": "ANSI/AHAM AC-1 (Portable Electric Room Air Cleaners Standard)",
    "ach_target_wildfire_smog": 4.0,  # Air Changes per Hour recommended by CDC and ASHRAE
    "strictly_forbidden_practices": [
        "Ozone Generators: Marketed falsely as 'air purifiers', ozone (O3) causes severe lung epithelial damage, airway inflammation, and irreversible damage at concentrations capable of neutralizing odors.",
        "Unsealed / Unshielded Ionizers: Release reactive oxygen species and secondary ultrafine aerosols, and frequently emit trace ozone as a byproduct.",
        "Scented Candles & Chemical Air Fresheners: Emit benzene, formaldehyde, and secondary organic aerosols that directly compound indoor VOC and PM2.5 levels.",
        "Outdoor cycling or running during AQI > 150: Increases minute ventilation rate 3-5x, drawing fine particulates deep into alveolar sacs regardless of fitness."
    ],
    "safe_diy_cpr_fan": {
        "name": "Corsi-Rosenthal Box or Box Fan with MERV 13 Filter",
        "description": "Evidence-backed by UC Davis and EPA: A standard 20-inch box fan taped with a 20x20x1 or 20x20x2 MERV-13 filter achieves up to 250 CFM CADR at a fraction of commercial costs without generating ozone.",
        "safety_prerequisite": "Always inspect box fan motor for UL/ETL fire safety rating (models made after 2012 include thermal fuses)."
    }
}

EMISSION_CALCULATION_STANDARDS = {
    "ice_car_co2e_per_km": 0.180,  # kg CO2e per passenger-km (average passenger car with 1.2 occupancy)
    "ice_fuel_liters_per_km": 0.082,  # ~12.2 km/liter average city driving
    "electric_metro_co2e_per_km": 0.032,  # kg CO2e per passenger-km on electrified grid
    "net_commute_saved_co2e_per_km": 0.148,  # (0.180 - 0.032)
    "resting_respiration_rate_m3_hour": 0.48,  # Average adult volume of air inhaled per hour at rest
    "citation": "IPCC Fifth Assessment Report (AR5) & UK BEIS Greenhouse Gas Reporting Conversion Factors (2023)."
}

TRUSTED_SOURCES_LIST = [
    "World Health Organization (WHO) — Air Quality Guidelines",
    "United States Environmental Protection Agency (US EPA) — AirNow Technical Assistance Document",
    "American Thoracic Society (ATS) — Health Effects of Outdoor Air Pollution",
    "ASHRAE Standard 62.2 — Ventilation and Acceptable Indoor Air Quality in Residential Buildings",
    "Corsi-Rosenthal Box Efficacy Studies — UC Davis Department of Civil & Environmental Engineering"
]
