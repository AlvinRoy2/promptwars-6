import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, animate, useReducedMotion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import {
  Leaf,
  Droplet,
  ShieldCheck,
  TrendingDown,
  Car,
  Award,
  Info,
  CheckCircle2,
  Circle,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

/** Animated counter that increments from 0 → target on mount or value change */
function AnimatedCounter({ value, decimals = 1 }: { value: number; decimals?: number }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const mv = useMotionValue(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      if (ref.current) ref.current.textContent = value.toFixed(decimals);
      return;
    }
    const controls = animate(mv, value, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toFixed(decimals);
      },
    });
    return controls.stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span ref={ref}>0{decimals > 0 ? '.0' : ''}</span>;
}

export const ImpactDashboardView: React.FC = () => {
  const { impactData, toggleAction } = useApp();
  const [showMethodologyModal, setShowMethodologyModal] = useState(false);
  const prevCompleted = useRef(0);

  // Confetti when all actions are completed
  useEffect(() => {
    if (!impactData) return;
    const total = impactData.available_actions.length;
    const completed = impactData.completed_action_ids.length;
    if (completed === total && completed > 0 && completed > prevCompleted.current) {
      import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#132E20', '#2D6A4F', '#D97706', '#1B7A8C', '#FBF9F5'],
        });
      });
    }
    prevCompleted.current = completed;
  }, [impactData?.completed_action_ids.length]);

  if (!impactData) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-3 border-forest border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-charcoal-muted">Loading personal impact accounts...</p>
      </div>
    );
  }

  const { cumulative, completed_action_ids, available_actions, calculation_assumptions, environmental_disclaimer } =
    impactData;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Editorial Header */}
      <div className="border-b border-charcoal-border/50 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
              <span>Module E</span>
              <span>•</span>
              <span className="text-forest font-bold">Personal & Community Impact Accounting</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
              Personal Environmental Impact Tracker
            </h1>
            <p className="text-sm text-charcoal-muted mt-1 max-w-2xl">
              Mathematically documented emissions avoidance, personal particulate inhalation reduction, and transparent calculation formulas.
            </p>
          </div>

          <button
            onClick={() => setShowMethodologyModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-background-secondary border border-charcoal-border hover:border-forest text-xs font-semibold text-charcoal transition-all active:scale-95 shadow-sm"
          >
            <HelpCircle className="w-4 h-4 text-forest" />
            <span>Audit Calculation Assumptions</span>
          </button>
        </div>
      </div>

      {/* Top Cumulative Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-2xl bg-forest text-background shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold text-emerald-300 tracking-wider">CO2e Emissions Avoided</span>
            <Leaf className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight">
              <AnimatedCounter value={cumulative.total_co2e_saved_kg} decimals={2} /> <span className="text-sm font-normal text-emerald-200">kg</span>
            </div>
            <div className="text-[11px] text-background/80 mt-1">Based on IPCC AR5 vehicle carbon intensity</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold text-teal tracking-wider">Exposure Hours Saved</span>
            <ShieldCheck className="w-5 h-5 text-teal" />
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl sm:text-4xl font-extrabold text-forest tracking-tight">
              <AnimatedCounter value={cumulative.total_exposure_avoided_hours} decimals={1} /> <span className="text-sm font-normal text-charcoal-muted">hrs</span>
            </div>
            <div className="text-[11px] text-charcoal-muted mt-1">Time sheltered under verified HEPA filtration</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold text-amber tracking-wider">Fuel Saved</span>
            <Droplet className="w-5 h-5 text-amber" />
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl sm:text-4xl font-extrabold text-charcoal tracking-tight">
              <AnimatedCounter value={cumulative.total_fuel_saved_liters} decimals={2} /> <span className="text-sm font-normal text-charcoal-muted">L</span>
            </div>
            <div className="text-[11px] text-charcoal-muted mt-1">Gasoline conserved via transit and carpool</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold text-forest tracking-wider">Vehicle-km Avoided</span>
            <Car className="w-5 h-5 text-forest" />
          </div>
          <div className="mt-4">
            <div className="font-mono text-3xl sm:text-4xl font-extrabold text-charcoal tracking-tight">
              <AnimatedCounter value={cumulative.total_car_km_avoided} decimals={1} /> <span className="text-sm font-normal text-charcoal-muted">km</span>
            </div>
            <div className="text-[11px] text-charcoal-muted mt-1">Individual car journeys eliminated</div>
          </div>
        </div>
      </div>

      {/* Sustainable Alternatives Action Catalog with Mobility Infographic */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-charcoal-border/50 gap-2">
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest">Sustainable Household Action Catalog</h2>
            <p className="text-xs text-charcoal-muted mt-0.5">
              Check off choices your family adopted today. Impact totals recalculate dynamically based on IPCC AR5 factors.
            </p>
          </div>
          <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-forest-soft text-forest">
            Completed: {completed_action_ids.length} of {available_actions.length} Actions
          </div>
        </div>

        {/* Clean Mobility & Transit Exposure Comparison Infographic */}
        <figure className="rounded-xl overflow-hidden border border-charcoal-border/70 bg-background shadow-subtle">
          <img
            src="/images/commute-exposure-modes.jpg"
            alt="Infographic comparing urban commute pollution exposure across Underground Metro, Private Automobile, and Street-Level Pedestrian modes"
            className="w-full h-auto max-h-[380px] object-contain mx-auto bg-background"
            loading="lazy"
          />
          <figcaption className="p-3 text-[11px] text-charcoal-muted bg-background border-t border-charcoal-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span>Mobility Matrix: Particulate Inhalation Burden vs. Carbon Intensity (Per-Capita Modal Footprint)</span>
            <span className="font-mono text-[10px] text-forest font-semibold uppercase">Health Effects Institute & IPCC AR5</span>
          </figcaption>
        </figure>

        <div className="grid grid-cols-1 gap-4 pt-2">
          {available_actions.map((act) => {
            const isCompleted = completed_action_ids.includes(act.id);

            return (
              <button
                type="button"
                key={act.id}
                role="checkbox"
                aria-checked={isCompleted}
                onClick={() => toggleAction(act.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  isCompleted
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/60 shadow-xs'
                    : 'bg-background border-charcoal-border hover:border-forest/40 shadow-subtle'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <div className="mt-0.5 flex-shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                    ) : (
                      <Circle className="w-5 h-5 text-charcoal-border hover:text-forest" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className={`font-serif text-base font-bold ${isCompleted ? 'text-emerald-950 line-through' : 'text-forest'}`}>
                        {act.title}
                      </h4>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-background-secondary border border-charcoal-border/50 text-charcoal-muted">
                        {act.category}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal font-medium mt-1 leading-relaxed">{act.description}</p>
                    <p className="text-[11px] text-charcoal-muted font-mono mt-1.5">
                      Formula: {act.calculation_methodology}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-2 flex-shrink-0">
                  {act.co2e_kg > 0 && (
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-forest-soft text-forest">
                      -{act.co2e_kg} kg CO2e
                    </span>
                  )}
                  {act.fuel_liters > 0 && (
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-soft text-amber">
                      -{act.fuel_liters} L Fuel
                    </span>
                  )}
                  {act.exposure_avoided_min > 0 && (
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-teal-soft text-teal">
                      -{act.exposure_avoided_min} min exp.
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Environmental Disclaimer Callout */}
      <div className="bg-background-secondary p-6 rounded-2xl border border-charcoal-border/70 flex items-start space-x-3 text-xs leading-relaxed text-charcoal-muted shadow-sm">
        <AlertCircle className="w-5 h-5 text-forest flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-charcoal block mb-0.5">Scientific Environmental Accounting Notice:</strong>
          <span>{environmental_disclaimer}</span>
        </div>
      </div>

      {/* Methodology Assumptions Modal */}
      {showMethodologyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background rounded-2xl border border-charcoal-border max-w-xl w-full p-6 sm:p-8 shadow-elevation max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-charcoal-border/50">
              <h3 className="font-serif text-xl font-bold text-forest">Documented Mathematical Assumptions</h3>
              <button
                onClick={() => setShowMethodologyModal(false)}
                className="text-xs font-bold text-charcoal-muted hover:text-charcoal px-2 py-1 rounded hover:bg-background-secondary"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-4 my-6 text-xs text-charcoal leading-relaxed">
              {Object.entries(calculation_assumptions).map(([key, val]) => (
                <div key={key} className="p-3.5 bg-background-secondary rounded-xl border border-charcoal-border/60">
                  <span className="font-bold text-forest block mb-1">{key}</span>
                  <span className="font-mono text-charcoal-muted">{val}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-charcoal-border/50 flex justify-end">
              <button
                onClick={() => setShowMethodologyModal(false)}
                className="px-5 py-2 rounded-xl bg-forest text-background text-xs font-semibold hover:bg-forest-light transition-all"
              >
                Understood & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
