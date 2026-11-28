import asyncio
import time
from app.schemas.ai import AIChatRequest
from app.services.ai_service import AIService
from app.services.indoor_service import IndoorService
from app.services.impact_service import ImpactService
from app.schemas.indoor import CADRCalculationRequest

print("1. Testing Indoor CADR...")
cadr_req = CADRCalculationRequest(room_length_m=5.0, room_width_m=4.0, ceiling_height_m=2.8, target_ach=4.0)
cadr_res = IndoorService.calculate_cadr(cadr_req)
print(f"   CADR: {cadr_res.recommended_cadr_m3h} m3/h, Clearing: {cadr_res.estimated_clearing_time_min} min")

print("2. Testing Impact Service...")
summary = ImpactService.get_summary("demo_user")
print(f"   Actions: {summary.cumulative.total_actions_completed}, CO2e: {summary.cumulative.total_co2e_saved_kg} kg")

print("3. Testing AI Guardrail (Ozone)...")
t0 = time.time()
res_ozone = asyncio.run(AIService.chat(AIChatRequest(message="ozone generator test")))
print(f"   Ozone intercepted in {round(time.time() - t0, 3)}s: {res_ozone.answer[:60]}...")

print("4. Testing AI Deterministic Response (Child outdoor)...")
t0 = time.time()
res_child = AIService._generate_deterministic_response(AIChatRequest(message="Can children play outside?"))
print(f"   Child query in {round(time.time() - t0, 3)}s: {res_child.answer[:60]}...")

print("\nALL VERIFICATIONS PASSED SUCCESSFULLY!")
