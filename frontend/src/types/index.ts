export interface PollutantMetric {
  value: number;
  unit: string;
  standard_ratio: number;
  status: string;
  description: string;
}

export interface PollutantsBreakdown {
  pm2_5: PollutantMetric;
  pm10: PollutantMetric;
  no2?: PollutantMetric;
  o3?: PollutantMetric;
  so2?: PollutantMetric;
  co?: PollutantMetric;
}

export interface WeatherContext {
  temperature_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  wind_direction: string;
  inversion_risk: string;
  inversion_explanation: string;
}

export interface DiurnalHour {
  hour: string;
  aqi: number;
  pm2_5: number;
  temperature_c: number;
  is_inversion_active: boolean;
  is_safe_outdoor_window: boolean;
}

export interface LocationInfo {
  name: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
}

export interface HealthGuidance {
  general: string;
  children_and_teens: string;
  elderly: string;
  respiratory_and_cardiac: string;
  outdoor_workers: string;
}

export interface CurrentAQIResponse {
  location: LocationInfo;
  timestamp: string;
  source: string;
  is_demo_mode: boolean;
  aqi: number;
  category: string;
  color: string;
  primary_pollutant: string;
  pollutants: PollutantsBreakdown;
  weather: WeatherContext;
  health_guidance: HealthGuidance;
  forecast_24h: DiurnalHour[];
  ventilation_window?: {
    window: string;
    status: string;
    reason: string;
  };
}

export interface HouseholdProfile {
  has_children: boolean;
  has_elderly: boolean;
  has_respiratory: boolean;
  commute_mode: string; // 'car' | 'motorcycle' | 'public_transit' | 'active'
  work_from_home: boolean;
  outdoor_exercise: boolean;
}

export interface ActionRecommendation {
  id: string;
  title: string;
  category: string;
  priority: string; // 'critical' | 'high' | 'medium' | 'low'
  reason: string;
  recommended_action: string;
  expected_benefit: string;
  benefit_type: 'measured' | 'estimated' | 'qualitative';
  co2e_saved_kg: number;
  exposure_avoided_min: number;
  is_sustainable_alternative: boolean;
  tags: string[];
}

export interface TimeSlicePlan {
  period: string;
  headline: string;
  atmospheric_state: string;
  recommendations: ActionRecommendation[];
}

export interface DailyPlanResponse {
  daily_summary: string;
  risk_level: string;
  safe_outdoor_window?: string;
  time_slices: TimeSlicePlan[];
  total_potential_co2e_kg: number;
  total_exposure_saved_min: number;
}

export interface CADRCalculationRequest {
  room_name: string;
  room_length_m: number;
  room_width_m: number;
  ceiling_height_m: number;
  target_ach: number;
}

export interface CADRCalculationResponse {
  room_name: string;
  room_area_sqm: number;
  room_volume_m3: number;
  recommended_cadr_m3h: number;
  recommended_cadr_cfm: number;
  target_ach: number;
  estimated_clearing_time_min: number;
  filter_grade_recommendation: string;
  placement_rules: string[];
  safety_warnings: string[];
}

export interface RoomAuditItem {
  id: string;
  room: string;
  title: string;
  priority: string;
  action: string;
  impact_explanation: string;
  is_completed: boolean;
  evidence_level: string;
}

export interface IndoorGuidelinesResponse {
  current_outdoor_pm25: number;
  ventilation_allowed: boolean;
  recommended_ventilation_window: string;
  room_audits: RoomAuditItem[];
  banned_practices: string[];
  safe_diy_filtration: {
    name: string;
    description: string;
    safety_prerequisite: string;
  };
}

export interface ActionItem {
  id: string;
  title: string;
  category: string;
  description: string;
  co2e_kg: number;
  fuel_liters: number;
  exposure_avoided_min: number;
  calculation_methodology: string;
}

export interface CumulativeImpact {
  total_actions_completed: number;
  total_co2e_saved_kg: number;
  total_fuel_saved_liters: number;
  total_exposure_avoided_hours: number;
  total_car_km_avoided: number;
  community_resilience_points: number;
}

export interface ImpactSummaryResponse {
  session_id: string;
  cumulative: CumulativeImpact;
  completed_action_ids: string[];
  available_actions: ActionItem[];
  calculation_assumptions: Record<string, string>;
  environmental_disclaimer: string;
}

export interface AIChatMessage {
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
  confidence?: string;
  sources?: string[];
  suggested_followups?: string[];
}
