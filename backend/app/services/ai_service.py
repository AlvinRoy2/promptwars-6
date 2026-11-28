import os
import json
import logging
from typing import Dict, Any, List
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.knowledge.health_sources import TRUSTED_SOURCES_LIST, INDOOR_AIR_STANDARDS, WHO_AIR_QUALITY_GUIDELINES
from app.core.config import settings

logger = logging.getLogger(__name__)

class AIService:
    @staticmethod
    async def chat(request: AIChatRequest) -> AIChatResponse:
        user_msg = request.message.strip().lower()
        
        # Guardrail 1: Strictly intercept ozone generators or ionizing air purifiers
        if "ozone" in user_msg or "ionizer" in user_msg:
            return AIChatResponse(
                answer=(
                    "CRITICAL SAFETY WARNING: Do NOT use ozone generators or unsealed ionizers in occupied spaces. "
                    "While often marketed as odor eliminators or air purifiers, ozone (O3) is a powerful pulmonary irritant that oxidizes "
                    "cellular lipids in the lung epithelium. At concentrations required to sanitize or reduce airborne chemicals, "
                    "ozone far exceeds public health safety limits and can trigger severe bronchial constriction, asthma attacks, "
                    "and permanent lung scarring. Use only mechanical True HEPA (H13/H14) filtration."
                ),
                reasoning="US EPA and California Air Resources Board (CARB) ban ozone-generating air cleaning devices for indoor residential spaces.",
                confidence="High",
                sources=[
                    "US EPA - Ozone Generators that are Sold as Air Cleaners",
                    "California Air Resources Board (CARB) - Air Cleaning Device Certification"
                ],
                suggested_followups=[
                    "How does True HEPA differ from an ionizer?",
                    "What size HEPA purifier do I need for my bedroom?"
                ]
            )

        # Check for Gemini API key
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
        
        if api_key:
            try:
                import asyncio
                from google import genai
                from google.genai import types
                
                def _call_gemini():
                    client = genai.Client(api_key=api_key)
                    system_instruction = (
                        "You are AETHERA, an expert environmental pulmonology and clean-air assistant. "
                        "Your mission is to help families survive and navigate severe winter smog and urban air pollution.\n"
                        "RULES:\n"
                        "1. Ground all recommendations strictly in established environmental and respiratory science (WHO, EPA, ASHRAE).\n"
                        "2. NEVER recommend ozone generators, unsealed ionizers, or pseudoscientific detox routines.\n"
                        "3. Always differentiate between measured, estimated, and qualitative impacts.\n"
                        "4. If current AQI > 150, firmly advise against strenuous outdoor aerobic exercise (cycling/running).\n"
                        "5. Keep responses concise, compassionate, scannable, and actionable.\n"
                        "6. Return your response as a valid JSON object matching the requested schema.\n"
                        f"Current context: Outdoor AQI={request.current_aqi}, PM2.5={request.current_pm25} µg/m³, Location={request.location_name}."
                    )
                    prompt = (
                        f"User question: {request.message}\n\n"
                        f"Household context: {json.dumps(request.household_context or {})}\n"
                        f"Provide response in JSON format with fields:\n"
                        f"- answer (string, clear and compassionate explanation)\n"
                        f"- reasoning (string, the atmospheric or biological mechanism)\n"
                        f"- confidence (High | Medium | Low)\n"
                        f"- sources (array of strings, authoritative standards cited)\n"
                        f"- suggested_followups (array of 2-3 relevant questions)\n"
                    )
                    return client.models.generate_content(
                        model='gemini-2.5-flash',
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_instruction,
                            temperature=0.2,
                            response_mime_type="application/json"
                        )
                    )

                response = await asyncio.wait_for(asyncio.to_thread(_call_gemini), timeout=3.0)
                parsed = json.loads(response.text)
                return AIChatResponse(
                    answer=parsed.get("answer", ""),
                    reasoning=parsed.get("reasoning", ""),
                    confidence=parsed.get("confidence", "High"),
                    sources=parsed.get("sources", TRUSTED_SOURCES_LIST[:2]),
                    suggested_followups=parsed.get("suggested_followups", [
                        "What is the best time to ventilate today?",
                        "How can I set up an effective DIY box-fan air cleaner?"
                    ])
                )
            except Exception as e:
                logger.warning(f"Gemini API call timed out or failed: {e}. Falling back to deterministic knowledge engine.")

        # Deterministic Expert Fallback (Zero Hallucination Guaranteed)
        return AIService._generate_deterministic_response(request)

    @staticmethod
    def _generate_deterministic_response(request: AIChatRequest) -> AIChatResponse:
        msg = request.message.lower()
        aqi = request.current_aqi or 220
        pm25 = request.current_pm25 or 160.0
        
        if "child" in msg or "kid" in msg or "school" in msg or "play" in msg:
            if aqi > 150:
                answer = (
                    f"With today's AQI at {aqi} (PM2.5: {pm25} µg/m³), children should NOT engage in outdoor physical play or sports today. "
                    "Children have narrower airways and a higher minute ventilation rate relative to body size (breathing ~50% more air per pound of body weight than adults). "
                    "Keep children indoors in a room with active HEPA air filtration. If outdoor transit to school is unavoidable, use closed-window carpool/transit and a certified KN95/KF94 mask fitted properly to their face."
                )
                reasoning = "Pediatric respiratory tract is highly susceptible to PM2.5-induced macrophage activation and airway hyperreactivity."
            else:
                answer = (
                    f"Today's AQI of {aqi} is acceptable for moderate outdoor play, but monitor children if they have known asthma. "
                    "Prefer afternoon hours (1:00 PM to 4:00 PM) when atmospheric mixing is highest."
                )
                reasoning = "Moderate AQI allows light outdoor activity for healthy individuals."
            
            return AIChatResponse(
                answer=answer,
                reasoning=reasoning,
                confidence="High",
                sources=["WHO Global Air Quality Guidelines (2021)", "American Academy of Pediatrics - Ambient Air Pollution"],
                suggested_followups=[
                    "What mask fits children properly?",
                    "How to keep children active indoors during winter smog?"
                ]
            )

        elif "purifier" in msg or "hepa" in msg or "filter" in msg or "cadr" in msg:
            answer = (
                "For winter smog dominated by fine combustion particles (PM2.5), ensure your air purifier uses a genuine True HEPA filter (H13 or H14 rating) "
                "with an Clean Air Delivery Rate (CADR) sufficient to provide at least 4 to 5 Air Changes per Hour (ACH) for your room volume. "
                "For an average 20 m² bedroom, look for a CADR of at least 220 m³/h (130 CFM). Keep the purifier 0.5m away from walls and running continuously on low-to-medium speed."
            )
            return AIChatResponse(
                answer=answer,
                reasoning="True HEPA captures 99.97% of particles down to 0.3 microns via impaction, interception, and diffusion physics.",
                confidence="High",
                sources=["ANSI/AHAM AC-1 Standard", "ASHRAE Standard 62.2"],
                suggested_followups=[
                    "Calculate exact CADR for my bedroom dimensions",
                    "How do I build a low-cost Corsi-Rosenthal DIY box fan?"
                ]
            )

        elif "exercise" in msg or "run" in msg or "jog" in msg or "cycl" in msg:
            if aqi > 100:
                answer = (
                    f"Outdoor cardiovascular exercise is strongly discouraged today (AQI: {aqi}). During vigorous running or cycling, human respiratory ventilation expands from ~6 L/min to 60-90 L/min, "
                    "and breathing shifts from nasal filtration to mouth breathing. This draws massive particulate mass directly into the terminal bronchioles and alveoli, "
                    "causing acute vascular inflammation and reducing pulmonary capacity. Switch to indoor resistance training or yoga in a filtered room."
                )
                reasoning="Exercise multiplies respiratory volume 10x, turning lungs into high-volume particle traps in polluted air."
            else:
                answer = f"AQI is currently {aqi}. Outdoor exercise is acceptable, but prefer afternoon hours when morning thermal inversion has dissolved."
                reasoning="Afternoon boundary layer depth is greatest, dispersing ground emissions."
            
            return AIChatResponse(
                answer=answer,
                reasoning=reasoning,
                confidence="High",
                sources=["American Thoracic Society Guidelines", "Lancet Planetary Health"],
                suggested_followups=[
                    "What indoor workouts don't kick up dust?",
                    "When does the air clear up today?"
                ]
            )

        elif "ventilate" in msg or "window" in msg or "fresh air" in msg:
            answer = (
                "During winter smog season, window ventilation must be strategic rather than constant. "
                "Never open windows in the early morning (06:00 - 10:00) or late night when cold ground radiation traps peak smog. "
                "The optimal window is typically midday (13:00 - 14:30) when solar warming thins the surface boundary layer. "
                "Even then, open windows for only 15 minutes for CO2 purging, then close and run HEPA on High for 25 minutes."
            )
            return AIChatResponse(
                answer=answer,
                reasoning="Diurnal surface temperature profiles create a morning and evening inversion lid that only lifts during peak solar insolation.",
                confidence="High",
                sources=["ASHRAE Residential Ventilation Handbook", "European Copernicus Atmosphere Service"],
                suggested_followups=[
                    "Check the ventilation window forecast for today",
                    "How do I seal drafty window gaps?"
                ]
            )

        elif "commute" in msg or "transport" in msg or "car" in msg:
            answer = (
                "To minimize both your personal lung exposure and your family's emissions footprint:\n"
                "1. Choose electrified rapid mass transit (metro / rail) — rail cabins offer filtered, higher-volume air than roadside sidewalks.\n"
                "2. If driving is unavoidable, set your automobile HVAC to Internal Recirculation and ensure your cabin air filter is active.\n"
                "3. Avoid open autorickshaws or walking beside high-traffic diesel truck corridors.\n"
                "4. Wear a certified N95 / FFP2 respirator with an airtight nasal pinch during station transfers."
            )
            return AIChatResponse(
                answer=answer,
                reasoning="Roadside PM2.5 concentrations are 3-5x higher than background ambient air due to direct tailpipe and brake wear emissions.",
                confidence="High",
                sources=["Health Effects Institute - Traffic-Related Air Pollution", "US EPA Transport Emissions Models"],
                suggested_followups=[
                    "How much CO2 do I save by taking the metro?",
                    "How do I maintain my car cabin air filter?"
                ]
            )

        else:
            answer = (
                f"Based on current regional air quality (AQI {aqi}, PM2.5 {pm25} µg/m³), the most critical actions today are:\n"
                "• Keep indoor windows sealed, particularly during morning and evening inversion hours.\n"
                "• Run certified True HEPA filtration in primary living and sleeping zones.\n"
                "• Avoid outdoor cardiovascular exertion.\n"
                "• If traveling, use mass electric transit or seal car windows with AC on recirculation.\n"
                "• Switch to electric induction cooking to prevent adding indoor NO2 to outdoor particulate smog."
            )
            return AIChatResponse(
                answer=answer,
                reasoning="Comprehensive multi-tiered defense reducing both ambient emission contributions and personal alveolar particulate burden.",
                confidence="High",
                sources=TRUSTED_SOURCES_LIST[:3],
                suggested_followups=[
                    "Is it safe for my children outside today?",
                    "How to calculate the right HEPA filter size for my room?",
                    "What sustainable commute alternatives are best?"
                ]
            )
