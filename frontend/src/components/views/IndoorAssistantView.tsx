import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateCADR, fetchIndoorGuidelines } from '../../lib/api';
import { CADRCalculationResponse, IndoorGuidelinesResponse } from '../../types';
import {
  ShieldAlert,
  Wind,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Sparkles,
  Info,
  Maximize2,
  Clock,
  Layers,
  Flame,
  Check,
} from 'lucide-react';

export const IndoorAssistantView: React.FC = () => {
  const { aqiData } = useApp();

  // CADR Calculator state
  const [roomName, setRoomName] = useState('Master Bedroom');
  const [lengthM, setLengthM] = useState(5.0);
  const [widthM, setWidthM] = useState(4.0);
  const [heightM, setHeightM] = useState(2.8);
  const [targetACH, setTargetACH] = useState(4.0);
  const [cadrResult, setCadrResult] = useState<CADRCalculationResponse | null>(null);
  const [loadingCADR, setLoadingCADR] = useState(false);

  // Guidelines state
  const [guidelines, setGuidelines] = useState<IndoorGuidelinesResponse | null>(null);
  const [completedAudits, setCompletedAudits] = useState<string[]>(['living_sealing']);

  const currentPM25 = aqiData?.pollutants.pm2_5.value || 160.0;

  // Run CADR calculation
  const handleCalculateCADR = async () => {
    setLoadingCADR(true);
    try {
      const res = await calculateCADR({
        room_name: roomName,
        room_length_m: lengthM,
        room_width_m: widthM,
        ceiling_height_m: heightM,
        target_ach: targetACH,
      });
      setCadrResult(res);
    } catch (e) {
      console.error('Error calculating CADR:', e);
    } finally {
      setLoadingCADR(false);
    }
  };

  useEffect(() => {
    handleCalculateCADR();
  }, [lengthM, widthM, heightM, targetACH, roomName]);

  useEffect(() => {
    const loadGuidelines = async () => {
      try {
        const data = await fetchIndoorGuidelines(currentPM25);
        setGuidelines(data);
      } catch (e) {
        console.error('Error fetching guidelines:', e);
      }
    };
    loadGuidelines();
  }, [currentPM25]);

  const toggleAudit = (id: string) => {
    setCompletedAudits((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Editorial Header */}
      <div className="border-b border-charcoal-border/50 pb-6">
        <div className="flex items-center space-x-2 text-xs font-semibold text-charcoal-muted uppercase tracking-widest mb-1">
          <span>Module C</span>
          <span>•</span>
          <span className="text-forest font-bold">Indoor Sanctuary Engineering</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
          Indoor Air Quality Assistant
        </h1>
        <p className="text-sm text-charcoal-muted mt-1 max-w-2xl">
          Scientific CADR air purifier sizing, dynamic window ventilation timing, and certified clean-room protocol.
        </p>
      </div>

      {/* Dynamic Ventilation Advisor Banner */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-background ${
                guidelines?.ventilation_allowed ? 'bg-teal' : 'bg-rose-900'
              }`}
            >
              <Wind className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider text-charcoal-muted">
                  Ventilation Window Diagnostic
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    guidelines?.ventilation_allowed
                      ? 'bg-teal-soft text-teal'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {guidelines?.ventilation_allowed ? 'Ventilation Permitted' : 'Windows Strictly Sealed'}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-forest mt-1">
                {guidelines?.recommended_ventilation_window}
              </h3>
            </div>
          </div>

          <div className="text-xs text-charcoal-muted max-w-sm bg-background p-3 rounded-xl border border-charcoal-border/60">
            Current Outdoor PM2.5: <strong className="text-charcoal font-mono">{currentPM25} µg/m³</strong>.
            Air exchange without filtration will rapidly contaminate indoor living volume.
          </div>
        </div>
      </div>

      {/* Interactive HEPA CADR Room-Sizing Calculator */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-charcoal-border/50 gap-2">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal uppercase tracking-wider mb-0.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>ANSI/AHAM AC-1 Calculation Model</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-forest">HEPA CADR Room-Sizing Calculator</h2>
          </div>
          <span className="text-xs text-charcoal-muted font-medium bg-background px-3 py-1.5 rounded-lg border border-charcoal-border/50">
            Target Standard: <strong className="text-forest">4–5 ACH (ASHRAE Smog Rule)</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          {/* Input Controls */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-1.5">
                Room Preset / Name
              </label>
              <select
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full bg-background border border-charcoal-border rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-forest/20"
              >
                <option value="Master Bedroom">Master Bedroom (Sleeping Sanctuary)</option>
                <option value="Living Room">Living Room / Family Hall</option>
                <option value="Children's Room">Children's Nursery / Study</option>
                <option value="Home Office">Home Office</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-charcoal-muted block mb-1">Length (m)</label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  max="15"
                  value={lengthM}
                  onChange={(e) => setLengthM(parseFloat(e.target.value) || 1)}
                  className="w-full bg-background border border-charcoal-border rounded-xl px-3 py-2 text-xs font-mono font-bold text-charcoal"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-charcoal-muted block mb-1">Width (m)</label>
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  max="15"
                  value={widthM}
                  onChange={(e) => setWidthM(parseFloat(e.target.value) || 1)}
                  className="w-full bg-background border border-charcoal-border rounded-xl px-3 py-2 text-xs font-mono font-bold text-charcoal"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-charcoal-muted block mb-1">Ceiling Height (m)</label>
                <input
                  type="number"
                  step="0.1"
                  min="2"
                  max="5"
                  value={heightM}
                  onChange={(e) => setHeightM(parseFloat(e.target.value) || 2.5)}
                  className="w-full bg-background border border-charcoal-border rounded-xl px-3 py-2 text-xs font-mono font-bold text-charcoal"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal">
                  Desired Air Changes Per Hour (ACH)
                </label>
                <span className="font-mono text-xs font-bold text-forest bg-forest-soft px-2 py-0.5 rounded">
                  {targetACH} ACH
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={targetACH}
                onChange={(e) => setTargetACH(parseFloat(e.target.value))}
                className="w-full accent-forest cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-charcoal-muted mt-1">
                <span>2 ACH (Low)</span>
                <span>4 ACH (CDC/ASHRAE Standard)</span>
                <span>6 ACH (Severe Smog / Asthma)</span>
              </div>
            </div>
          </div>

          {/* Real-time Calculation Result Card */}
          <div className="lg:col-span-6 bg-background rounded-2xl border border-charcoal-border p-6 flex flex-col justify-between shadow-subtle">
            {cadrResult ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-charcoal-border/50">
                  <span className="text-xs font-semibold text-charcoal-muted uppercase tracking-wider">
                    Required Purifier Sizing
                  </span>
                  <span className="text-xs font-mono text-charcoal font-medium">
                    Vol: <strong>{cadrResult.room_volume_m3} m³</strong> ({cadrResult.room_area_sqm} m²)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 bg-background-secondary rounded-xl border border-charcoal-border/60">
                    <span className="text-[10px] uppercase font-bold text-charcoal-muted block">Required CADR (m³/h)</span>
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-forest">
                      {cadrResult.recommended_cadr_m3h}
                    </span>
                    <span className="text-[10px] text-charcoal-muted block mt-0.5">m³ clean air per hour</span>
                  </div>

                  <div className="p-3.5 bg-background-secondary rounded-xl border border-charcoal-border/60">
                    <span className="text-[10px] uppercase font-bold text-charcoal-muted block">Required CADR (CFM)</span>
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-teal">
                      {cadrResult.recommended_cadr_cfm}
                    </span>
                    <span className="text-[10px] text-charcoal-muted block mt-0.5">Cubic feet per minute</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs text-charcoal bg-forest-soft p-3 rounded-xl border border-forest/20">
                  <Clock className="w-4 h-4 text-forest flex-shrink-0" />
                  <span>
                    Est. 90% particle clearance time: <strong className="font-mono font-bold text-forest">{cadrResult.estimated_clearing_time_min} minutes</strong> on full speed.
                  </span>
                </div>

                <div className="text-[11px] text-charcoal-muted leading-relaxed">
                  <strong className="text-charcoal font-semibold">Recommended Filter Grade: </strong>
                  {cadrResult.filter_grade_recommendation}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-xs text-charcoal-muted">
                Adjust room parameters to inspect engineering sizing.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Room-by-Room Audit Checklist with Architectural Cutaway Diagram */}
      <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest">Room-by-Room Household Cleanliness Audit</h2>
          <p className="text-xs text-charcoal-muted mt-0.5">
            Practical physical barriers and habits to prevent outdoor particulate intrusion into domestic sanctuaries.
          </p>
        </div>

        {/* Architectural Cutaway Diagram */}
        <figure className="rounded-2xl overflow-hidden border border-charcoal-border/70 bg-background shadow-subtle">
          <img
            src="/images/apartment-sanctuary-cutaway.jpg"
            alt="Architectural cutaway cross-section of modern apartment showing bedroom HEPA sanctuary, window weatherstripping, kitchen exhaust hood, and indoor plants during winter smog"
            className="w-full h-auto max-h-[460px] object-contain mx-auto bg-background"
            loading="lazy"
          />
          <figcaption className="p-3 text-[11px] text-charcoal-muted bg-background border-t border-charcoal-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span>Architectural Model: Sealed Windows, Range-Hood Convection Venting, and Sleeping Sanctuary Air Exchange</span>
            <span className="font-mono text-[10px] text-forest font-semibold uppercase">ASHRAE Standard 62.2 Guideline</span>
          </figcaption>
        </figure>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {guidelines?.room_audits.map((item) => {
            const isDone = completedAudits.includes(item.id);

            return (
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                aria-label={`Room audit: ${item.room} - ${item.title}`}
                key={item.id}
                onClick={() => toggleAudit(item.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/60'
                    : 'bg-background border-charcoal-border hover:border-forest/40'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center mt-0.5 ${
                        isDone ? 'bg-emerald-600 text-white' : 'border border-charcoal-border text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal">
                          {item.room}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-background-secondary text-charcoal-muted font-medium">
                          {item.evidence_level}
                        </span>
                      </div>
                      <h4 className="font-serif text-base font-bold text-forest mt-0.5">{item.title}</h4>
                      <p className="text-xs text-charcoal font-medium mt-1 leading-relaxed">{item.action}</p>
                      <p className="text-[11px] text-charcoal-muted mt-2">{item.impact_explanation}</p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Banned Practices & Safety Filter Banner */}
      <div className="bg-rose-950 text-rose-50 rounded-2xl p-6 sm:p-8 shadow-card border border-rose-900">
        <div className="flex items-start space-x-3 mb-4">
          <ShieldAlert className="w-6 h-6 text-rose-400 flex-shrink-0" />
          <div>
            <h3 className="font-serif text-xl font-bold tracking-tight">Strictly Prohibited Indoor Air Practices</h3>
            <p className="text-xs text-rose-200 mt-0.5">
              Consumer protection alert based on EPA and California Air Resources Board (CARB) clean air directives.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mt-4">
          {guidelines?.banned_practices.map((practice, index) => (
            <div key={index} className="bg-rose-900/40 p-4 rounded-xl border border-rose-800/60 leading-relaxed">
              <span className="font-bold text-rose-200 block mb-1">
                ⚠️ {practice.split(':')[0]}
              </span>
              <span className="text-rose-100">{practice.split(':')[1]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Safe Evidence-Based DIY Filtration Guide */}
      {guidelines?.safe_diy_filtration && (
        <div className="bg-forest text-background rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                Low-Cost Open Hardware
              </div>
              <h3 className="font-serif text-2xl font-bold">{guidelines.safe_diy_filtration.name}</h3>
              <p className="text-xs text-background/80 mt-2 max-w-2xl leading-relaxed">
                {guidelines.safe_diy_filtration.description}
              </p>
              <div className="mt-3 text-[11px] text-emerald-200 bg-forest-light p-3 rounded-xl border border-emerald-500/20">
                <strong>Safety Verification: </strong>
                {guidelines.safe_diy_filtration.safety_prerequisite}
              </div>
            </div>
          </div>

          {/* Exploded View Technical Blueprint */}
          <figure className="rounded-xl overflow-hidden border border-emerald-500/30 bg-background text-charcoal shadow-elevation">
            <img
              src="/images/corsi-rosenthal-blueprint.jpg"
              alt="Technical isometric exploded view blueprint of DIY Corsi-Rosenthal clean air box filter with 20-inch box fan and 4 MERV-13 filters"
              className="w-full h-auto max-h-[440px] object-contain mx-auto bg-background"
              loading="lazy"
            />
            <figcaption className="p-3 text-[11px] text-charcoal-muted bg-background-secondary border-t border-charcoal-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span>Figure 2: Assembly Schematic & Shroud Aerodynamics (80% Diameter Rule for Backdraft Prevention)</span>
              <span className="font-mono text-[10px] text-forest font-semibold uppercase">UC Davis & US EPA Clean Air Verification</span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
};
