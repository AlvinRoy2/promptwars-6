import {
  CurrentAQIResponse,
  DailyPlanResponse,
  HouseholdProfile,
  CADRCalculationRequest,
  CADRCalculationResponse,
  IndoorGuidelinesResponse,
  ImpactSummaryResponse,
  AIChatMessage
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api/v1';

export async function fetchCurrentAQI(lat: number, lon: number, city?: string, demo?: boolean): Promise<CurrentAQIResponse> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString(),
  });
  if (city) params.append('city', city);
  if (demo) params.append('demo', 'true');

  const res = await fetch(`${API_BASE}/aqi/current?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch AQI data: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchCities(): Promise<Array<{ name: string; country: string; lat: number; lon: number; region?: string }>> {
  const res = await fetch(`${API_BASE}/aqi/cities`);
  if (!res.ok) {
    throw new Error(`Failed to fetch cities: ${res.statusText}`);
  }
  return res.json();
}

export async function generateDailyPlan(
  lat: number,
  lon: number,
  household: HouseholdProfile,
  locationName?: string,
  demo?: boolean
): Promise<DailyPlanResponse> {
  const res = await fetch(`${API_BASE}/plan/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lat,
      lon,
      location_name: locationName,
      household,
      demo: !!demo,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to generate daily plan: ${res.statusText}`);
  }
  return res.json();
}

export async function calculateCADR(data: CADRCalculationRequest): Promise<CADRCalculationResponse> {
  const res = await fetch(`${API_BASE}/indoor/calculate-cadr`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(`Failed to calculate CADR: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchIndoorGuidelines(outdoorPM25: number): Promise<IndoorGuidelinesResponse> {
  const res = await fetch(`${API_BASE}/indoor/guidelines?outdoor_pm25=${outdoorPM25}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch indoor guidelines: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchImpactSummary(sessionId = 'default_user'): Promise<ImpactSummaryResponse> {
  const res = await fetch(`${API_BASE}/impact/summary?session_id=${sessionId}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch impact summary: ${res.statusText}`);
  }
  return res.json();
}

export async function toggleImpactAction(actionId: string, sessionId = 'default_user'): Promise<ImpactSummaryResponse> {
  const res = await fetch(`${API_BASE}/impact/toggle-action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action_id: actionId,
      session_id: sessionId,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to toggle action: ${res.statusText}`);
  }
  return res.json();
}

export async function sendAIChat(
  message: string,
  currentAqi: number,
  currentPm25: number,
  locationName: string,
  householdContext?: Record<string, boolean>
): Promise<AIChatMessage> {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      current_aqi: currentAqi,
      current_pm25: currentPm25,
      location_name: locationName,
      household_context: householdContext,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to get AI response: ${res.statusText}`);
  }
  const data = await res.json();
  return {
    role: 'assistant',
    content: data.answer,
    reasoning: data.reasoning,
    confidence: data.confidence,
    sources: data.sources,
    suggested_followups: data.suggested_followups,
  };
}
