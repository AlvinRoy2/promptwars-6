import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  Circle,
  Clock,
  ShieldAlert,
  Leaf,
  Users,
  Sun,
  Moon,
  Sparkles,
  ArrowRight,
  TrendingDown,
} from 'lucide-react';

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

export const DailyPlanView: React.FC = () => {
  const { dailyPlan, loadingPlan, impactData, toggleAction, household, setActiveTab } = useApp();

  if (loadingPlan && !dailyPlan) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-3 border-forest border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-charcoal-muted">Synthesizing personalized daily action plan...</p>
      </div>
    );
  }

  if (!dailyPlan) {
    return (
      <div className="py-20 text-center">
        <p className="text-charcoal-muted">No plan available. Please configure your household profile.</p>
      </div>
    );
  }

  const completedIds = impactData?.completed_action_ids || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Editorial Header */}
      <div className="border-b border-charcoal-border/50 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
              <span>Module B & D</span>
              <span>•</span>
              <span className="text-forest font-bold">Personalized Exposure & Emission Schedule</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
              Today's Daily Action Plan
            </h1>
            <p className="text-sm text-charcoal-muted mt-1 max-w-2xl">
              Chronologically scheduled routines synchronized with boundary layer inversion dynamics to keep your family safe while reducing urban emissions.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center space-x-3 bg-background-secondary p-3 rounded-2xl border border-charcoal-border/70 text-xs">
            <div className="pr-3 border-r border-charcoal-border/50">
              <span className="text-charcoal-muted block text-[10px] uppercase font-semibold">Potential CO2e Averted</span>
              <span className="font-mono text-base font-extrabold text-forest">{dailyPlan.total_potential_co2e_kg} kg</span>
            </div>
            <div>
              <span className="text-charcoal-muted block text-[10px] uppercase font-semibold">Exposure Saved</span>
              <span className="font-mono text-base font-extrabold text-teal">{Math.round(dailyPlan.total_exposure_saved_min / 60)} hrs</span>
            </div>
          </div>
        </div>

        {/* Personalized Daily Summary Banner */}
        <div className="mt-6 p-4 rounded-xl bg-forest-soft/70 border border-forest/20 text-xs sm:text-sm text-forest leading-relaxed flex items-start space-x-3">
          <Sparkles className="w-5 h-5 text-forest flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">Atmospheric Diagnostic:</span>
            <span>{dailyPlan.daily_summary}</span>
          </div>
        </div>
      </div>

      {/* Time-Sliced Schedule */}
      <div className="space-y-10">
        {dailyPlan.time_slices.map((slice, sIndex) => {
          const isMorning = sIndex === 0;
          const isMidday = sIndex === 1;

          return (
            <div key={slice.period} className="space-y-4">
              {/* Time Slice Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b-2 border-forest/20 gap-2">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center text-background">
                    {isMorning ? <Clock className="w-4 h-4" /> : isMidday ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-emerald-300" />}
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold text-forest">{slice.period}</h2>
                    <p className="text-xs text-charcoal-muted font-medium">{slice.headline}</p>
                  </div>
                </div>

                <div className="text-[11px] font-medium px-3 py-1 rounded-full bg-background-secondary border border-charcoal-border text-charcoal-muted">
                  Atmosphere: <span className="text-charcoal font-semibold">{slice.atmospheric_state}</span>
                </div>
              </div>

              {/* Recommendations in this Time Slice */}
              <div className="grid grid-cols-1 gap-4">
                {slice.recommendations.map((rec, recIdx) => {
                  const isDone = completedIds.includes(rec.id);

                  return (
                    <motion.div
                      key={rec.id}
                      custom={recIdx + sIndex * 4}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      layout
                      className={`p-6 rounded-2xl border transition-colors duration-200 ${
                        isDone
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/60 shadow-xs'
                          : 'bg-background-secondary border-charcoal-border/70 hover:border-forest/40 shadow-card'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex items-start space-x-3.5">
                          {/* Tactile Completion Checkbox */}
                          <motion.button
                            type="button"
                            role="checkbox"
                            aria-checked={isDone}
                            aria-label={`Mark task "${rec.title}" as ${isDone ? 'incomplete' : 'complete'}`}
                            onClick={() => toggleAction(rec.id)}
                            whileTap={{ scale: 0.80 }}
                            whileHover={{ scale: 1.1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                            className="mt-0.5 text-forest"
                            title={isDone ? 'Mark as incomplete' : 'Mark completed today'}
                          >
                            <AnimatePresence mode="wait">
                              {isDone ? (
                                <motion.span
                                  key="done"
                                  initial={{ scale: 0.5, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.5, opacity: 0 }}
                                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                >
                                  <CheckCircle2 className="w-6 h-6 text-emerald-600 fill-emerald-100" />
                                </motion.span>
                              ) : (
                                <motion.span
                                  key="undone"
                                  initial={{ scale: 0.5, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.5, opacity: 0 }}
                                >
                                  <Circle className="w-6 h-6 text-charcoal-border hover:text-forest" />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>

                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <h3
                                className={`font-serif text-base sm:text-lg font-bold ${
                                  isDone ? 'text-emerald-950 line-through opacity-80' : 'text-forest'
                                }`}
                              >
                                {rec.title}
                              </h3>

                              {rec.priority === 'critical' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                  Critical Priority
                                </span>
                              )}
                              {rec.priority === 'high' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                  High Priority
                                </span>
                              )}

                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-background border border-charcoal-border/60 text-charcoal-muted uppercase">
                                {rec.benefit_type} Benefit
                              </span>
                            </div>

                            {/* What to do */}
                            <div className="text-xs sm:text-sm text-charcoal font-medium mt-2 mb-2 leading-relaxed">
                              <strong className="text-forest font-semibold">Recommended Action: </strong>
                              {rec.recommended_action}
                            </div>

                            {/* Atmospheric & Biological Reason */}
                            <div className="text-xs text-charcoal-muted leading-relaxed mb-2">
                              <strong className="text-charcoal font-medium">Why it matters: </strong>
                              {rec.reason}
                            </div>

                            {/* Expected Benefit */}
                            <div className="text-xs text-forest-light font-medium bg-background/80 p-2.5 rounded-lg border border-charcoal-border/40 inline-block">
                              <span className="font-semibold text-forest">Expected Benefit: </span>
                              {rec.expected_benefit}
                            </div>
                          </div>
                        </div>

                        {/* Impact Badges */}
                        <div className="flex md:flex-col items-end justify-between md:justify-start gap-2 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-charcoal-border/30">
                          {rec.co2e_saved_kg > 0 && (
                            <span className="flex items-center space-x-1 text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-forest-soft text-forest">
                              <Leaf className="w-3.5 h-3.5" />
                              <span>-{rec.co2e_saved_kg} kg CO2e</span>
                            </span>
                          )}
                          {rec.exposure_avoided_min > 0 && (
                            <span className="flex items-center space-x-1 text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-teal-soft text-teal">
                              <TrendingDown className="w-3.5 h-3.5" />
                              <span>-{rec.exposure_avoided_min} min exp.</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Impact Sync Footer CTA */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-subtle">
        <div>
          <h3 className="font-serif text-lg font-bold text-forest">Track Your Cumulative Contribution</h3>
          <p className="text-xs text-charcoal-muted mt-0.5">
            Every checked action updates your personal emissions reduction and lung particulate avoidance tally.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('impact')}
          className="px-5 py-2.5 rounded-xl bg-forest text-background text-xs font-semibold hover:bg-forest-light transition-all flex items-center space-x-2 active:scale-95 shadow-sm"
        >
          <span>View Impact Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
