import React from 'react';
import { useApp } from '../../context/AppContext';
import { RadialAQIGauge } from '../aqi/RadialAQIGauge';
import { DiurnalChart } from '../aqi/DiurnalChart';
import { PollutantGrid } from '../aqi/PollutantGrid';
import { ArrowRight, ShieldCheck, Sparkles, Home, Wind, AlertCircle } from 'lucide-react';

export const TodayAirView: React.FC = () => {
  const { aqiData, loadingAQI, setActiveTab, location, isDemoMode } = useApp();

  if (loadingAQI && !aqiData) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-3 border-forest border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-charcoal-muted">Retrieving atmospheric air quality intelligence...</p>
      </div>
    );
  }

  if (!aqiData) {
    return (
      <div className="py-20 text-center">
        <p className="text-charcoal-muted">No atmospheric data available. Please select a location.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Editorial Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-charcoal-border/50 pb-6 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
            <span>Atmospheric Monitoring</span>
            <span>•</span>
            <span className="text-forest font-bold">{aqiData.source}</span>
            {isDemoMode && (
              <span className="px-2 py-0.5 rounded-full bg-amber-soft text-amber text-[10px] font-bold">
                Simulation Baseline
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
            Air Intelligence for {location.name}
          </h1>
          <p className="text-sm text-charcoal-muted mt-1 max-w-2xl">
            Real-time particulate density, diurnal thermal inversion boundaries, and prioritized family exposure precautions.
          </p>
        </div>

        <div className="text-xs text-charcoal-muted flex items-center space-x-2 bg-background-secondary px-3 py-1.5 rounded-xl border border-charcoal-border/50">
          <Wind className="w-4 h-4 text-forest" />
          <span>Updated: <strong className="text-charcoal font-mono">{new Date(aqiData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC</strong></span>
        </div>
      </div>

      {/* Editorial Hero Feature: Urban Smog Inversion & Family Resilience */}
      <div className="relative rounded-2xl overflow-hidden border border-charcoal-border/70 shadow-card bg-background-secondary">
        <div className="relative h-48 sm:h-64 md:h-72 w-full overflow-hidden">
          <img
            src="/images/hero-family-balcony.jpg"
            alt="Family on a high-rise balcony looking across an atmospheric winter inversion fog layer over an urban skyline with lush green plants"
            className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/30 to-transparent flex items-end p-6">
            <div className="text-background max-w-xl">
              <span className="px-2.5 py-1 rounded-full bg-forest text-emerald-200 text-[10px] font-bold tracking-wider uppercase inline-block mb-2">
                Atmospheric Briefing
              </span>
              <h2 className="font-serif text-lg sm:text-2xl font-bold leading-tight drop-shadow-sm">
                Navigating the Ground Inversion: Protecting Family & Community Air
              </h2>
              <p className="text-xs text-background/90 mt-1 line-clamp-2 sm:line-clamp-none">
                Winter boundary layer stagnation traps vehicle and biomass smoke near breathing height. Tactical indoor routines and low-emission shifts reduce exposure by over 70%.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Intelligence Split: Radial Gauge + Diurnal Inversion Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex">
          <div className="w-full">
            <RadialAQIGauge
              aqi={aqiData.aqi}
              category={aqiData.category}
              primaryPollutant={aqiData.primary_pollutant}
              pm25Value={aqiData.pollutants.pm2_5.value}
              whoRatio={aqiData.pollutants.pm2_5.standard_ratio}
              lastUpdated={aqiData.timestamp}
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex">
          <div className="w-full">
            <DiurnalChart
              forecast={aqiData.forecast_24h}
              ventilationWindow={aqiData.ventilation_window}
            />
          </div>
        </div>
      </div>

      {/* Pollutant Metrics & Inversion Physics Grid */}
      <div>
        <h2 className="font-serif text-xl font-bold text-forest mb-4">Pollutant Breakdown & Meteorological Trapping</h2>
        <PollutantGrid pollutants={aqiData.pollutants} weather={aqiData.weather} />
      </div>

      {/* Vulnerable Population Health Guidance Matrix */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card">
        <div className="mb-6">
          <h2 className="font-serif text-xl font-bold text-forest">Public Health & Vulnerable Household Guidance</h2>
          <p className="text-xs text-charcoal-muted mt-0.5">
            Guidance derived from WHO 2021 air quality thresholds and pulmonary pediatric consensus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-background border border-charcoal-border/60">
            <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-wider mb-2">
              <span>👶 Children & Adolescents</span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed">
              {aqiData.health_guidance.children_and_teens}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-background border border-charcoal-border/60">
            <div className="flex items-center space-x-2 text-xs font-bold text-rose-800 uppercase tracking-wider mb-2">
              <span>🫁 Asthmatics & Respiratory Patients</span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed">
              {aqiData.health_guidance.respiratory_and_cardiac}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-background border border-charcoal-border/60">
            <div className="flex items-center space-x-2 text-xs font-bold text-amber uppercase tracking-wider mb-2">
              <span>👵 Older Adults (65+)</span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed">
              {aqiData.health_guidance.elderly}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-background border border-charcoal-border/60">
            <div className="flex items-center space-x-2 text-xs font-bold text-teal uppercase tracking-wider mb-2">
              <span>👷 Outdoor & Transit Workers</span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed">
              {aqiData.health_guidance.outdoor_workers}
            </p>
          </div>
        </div>

        {/* Pulmonary Penetration Scientific Infographic */}
        <figure className="mt-6 rounded-xl overflow-hidden border border-charcoal-border/70 bg-background shadow-subtle">
          <img
            src="/images/respiratory-penetration-diagram.jpg"
            alt="Medical diagram of particulate matter and the human respiratory system: PM10 vs PM2.5 alveolar penetration"
            className="w-full h-auto max-h-[380px] object-contain mx-auto bg-background"
            loading="lazy"
          />
          <figcaption className="p-3 text-[11px] text-charcoal-muted bg-background-secondary border-t border-charcoal-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span>Clinical Reference: Particle Size & Aerodynamic Diameter Deposition in Alveolar Sacs</span>
            <span className="font-mono text-[10px] text-forest font-semibold uppercase">WHO Global Air Quality Guidelines 2021</span>
          </figcaption>
        </figure>
      </div>

      {/* Clear Next Action CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div
          onClick={() => setActiveTab('plan')}
          className="p-6 rounded-2xl bg-forest text-background shadow-subtle hover:bg-forest-light transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1">Module B</div>
            <h3 className="font-serif text-lg font-bold">View Personalized Daily Plan</h3>
            <p className="text-xs text-background/80 mt-1">
              Time-sliced routine tailored to your kids, commute, and today's inversion curve.
            </p>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs font-semibold text-emerald-300 group-hover:translate-x-1 transition-transform">
            <span>Explore Action Schedule</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('indoor')}
          className="p-6 rounded-2xl bg-background-secondary border border-charcoal-border/70 hover:border-forest/40 transition-all cursor-pointer group flex flex-col justify-between shadow-subtle"
        >
          <div>
            <div className="text-xs font-semibold text-teal uppercase tracking-wider mb-1">Module C</div>
            <h3 className="font-serif text-lg font-bold text-forest">Calculate Indoor CADR</h3>
            <p className="text-xs text-charcoal-muted mt-1">
              Size your room HEPA filters and view today's dynamic window ventilation window.
            </p>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs font-semibold text-teal group-hover:translate-x-1 transition-transform">
            <span>Room Sizing Tool</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('ai')}
          className="p-6 rounded-2xl bg-background-secondary border border-charcoal-border/70 hover:border-amber/40 transition-all cursor-pointer group flex flex-col justify-between shadow-subtle"
        >
          <div>
            <div className="text-xs font-semibold text-amber uppercase tracking-wider mb-1">Module F</div>
            <h3 className="font-serif text-lg font-bold text-forest">Ask GenAI Clean Air Advisor</h3>
            <p className="text-xs text-charcoal-muted mt-1">
              Ask questions on exercise safety, kids outdoor exposure, and evidence-based hacks.
            </p>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs font-semibold text-amber group-hover:translate-x-1 transition-transform">
            <span>Open Conversational AI</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
