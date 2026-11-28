import React from 'react';
import { BookOpen, ShieldCheck, Cpu, Leaf, Wind, CheckCircle2 } from 'lucide-react';

export const AboutScienceView: React.FC = () => {
  return (
    <div className="space-y-10 max-w-4xl mx-auto animate-in fade-in duration-500">
      {/* Editorial Header */}
      <div className="border-b border-charcoal-border/50 pb-6">
        <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
          <span>Engineering & Public Health Documentation</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
          Scientific Methodology & Architecture
        </h1>
        <p className="text-sm text-charcoal-muted mt-1">
          Aethera was engineered to eliminate AI slop, prevent environmental hallucinations, and provide rigorous mathematical impact calculations.
        </p>
      </div>

      {/* The 5 Household Dilemmas Solved */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card space-y-4">
        <h2 className="font-serif text-2xl font-bold text-forest">The 5 Household Dilemmas Solved</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
          <div className="p-4 bg-background rounded-xl border border-charcoal-border">
            <strong className="text-forest block mb-1">1. How bad is the air around me today?</strong>
            <span>
              Real-time AQI and particulate metrics contextualized against WHO 24h limits, featuring a 24-hour diurnal curve that visualizes the nocturnal boundary inversion layer.
            </span>
          </div>

          <div className="p-4 bg-background rounded-xl border border-charcoal-border">
            <strong className="text-forest block mb-1">2. What should my family do differently today?</strong>
            <span>
              A time-sliced daily schedule (Morning Peak, Midday Convection, Evening Stagnation) tailored specifically to children, elderly seniors, and asthmatic household members.
            </span>
          </div>

          <div className="p-4 bg-background rounded-xl border border-charcoal-border">
            <strong className="text-forest block mb-1">3. How can I make my indoor environment safer?</strong>
            <span>
              CADR room calculations based on ANSI/AHAM AC-1, dynamic ventilation window scheduling, and strict banning of dangerous ozone generators.
            </span>
          </div>

          <div className="p-4 bg-background rounded-xl border border-charcoal-border">
            <strong className="text-forest block mb-1">4. Which everyday choices reduce pollution?</strong>
            <span>
              Realistic alternatives (electric metro, carpooling, trip chaining, induction cooking, zero leaf burning) that never dangerously recommend cycling in severe smog.
            </span>
          </div>

          <div className="p-4 bg-background rounded-xl border border-charcoal-border md:col-span-2">
            <strong className="text-forest block mb-1">5. What actual difference will my choices make?</strong>
            <span>
              Transparent mathematical formulas for avoided CO2e, conserved gasoline, and reduced lung particulate inhalation—with zero fabricated claims.
            </span>
          </div>
        </div>
      </div>

      {/* Hybrid Architecture Principle */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-background">
            <Cpu className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest">Hybrid Deterministic + GenAI Architecture</h2>
            <p className="text-xs text-charcoal-muted">How Aethera guarantees zero hallucination of environmental and health facts.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 text-xs">
          <div className="p-5 bg-background rounded-xl border border-charcoal-border">
            <h3 className="font-serif text-base font-bold text-forest mb-2">Deterministic Core (Python Backend)</h3>
            <ul className="space-y-2 text-charcoal-muted">
              <li>• Evaluates EPA piecewise linear breakpoints.</li>
              <li>• Calculates CADR and ACH using physical room dimensions.</li>
              <li>• Computes carbon avoidance using IPCC AR5 conversion factors.</li>
              <li>• Calculates human inhalation avoidance using 0.48 m³/h respiration rate.</li>
              <li>• Generates rule-based time-sliced recommendations for vulnerable groups.</li>
            </ul>
          </div>

          <div className="p-5 bg-background rounded-xl border border-charcoal-border">
            <h3 className="font-serif text-base font-bold text-forest mb-2">GenAI Layer (Google Gemini)</h3>
            <ul className="space-y-2 text-charcoal-muted">
              <li>• Understands natural-language queries from concerned parents and citizens.</li>
              <li>• Personalizes explanations with compassionate, accessible language.</li>
              <li>• Strictly bounded by WHO and EPA prompt grounding.</li>
              <li>• Validated with Pydantic structured schemas.</li>
              <li>• Intercepts hazardous queries (strictly prohibits ozone generators and outdoor running in AQI &gt; 150).</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Authoritative Citations */}
      <div className="bg-forest text-background rounded-2xl p-6 sm:p-8 shadow-card space-y-4">
        <h2 className="font-serif text-2xl font-bold">Authoritative Public Health & Environmental Standards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-background/80">
          <div className="p-4 bg-forest-light rounded-xl border border-emerald-500/20">
            <strong className="text-emerald-300 block mb-1">WHO Air Quality Guidelines (2021)</strong>
            <span>World Health Organization target limit of 15 µg/m³ 24-hour mean for PM2.5.</span>
          </div>

          <div className="p-4 bg-forest-light rounded-xl border border-emerald-500/20">
            <strong className="text-emerald-300 block mb-1">US EPA AirNow Breakpoints</strong>
            <span>Technical Assistance Document for the Reporting of Daily Air Quality (EPA-454/B-18-007).</span>
          </div>

          <div className="p-4 bg-forest-light rounded-xl border border-emerald-500/20">
            <strong className="text-emerald-300 block mb-1">ANSI / AHAM AC-1 CADR Standard</strong>
            <span>Association of Home Appliance Manufacturers method for measuring performance of portable air cleaners.</span>
          </div>

          <div className="p-4 bg-forest-light rounded-xl border border-emerald-500/20">
            <strong className="text-emerald-300 block mb-1">IPCC & UK BEIS Transport Carbon Factors</strong>
            <span>180g CO2e/km for passenger ICE automobile vs 32g for electrified rapid mass transit.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
