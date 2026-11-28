import React from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Baby, HeartPulse, UserCheck, Car, Bike, Train, Briefcase, Dumbbell, Check } from 'lucide-react';

interface HouseholdConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HouseholdConfigModal: React.FC<HouseholdConfigModalProps> = ({ isOpen, onClose }) => {
  const { household, updateHousehold, showToast } = useApp();

  if (!isOpen) return null;

  const toggle = (key: keyof typeof household) => {
    updateHousehold(key, !household[key]);
  };

  const setCommute = (mode: string) => {
    updateHousehold('commute_mode', mode);
  };

  const handleSave = () => {
    showToast('Household profile saved. Daily plan and vulnerable alerts updated.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-background rounded-2xl border border-charcoal-border max-w-lg w-full p-6 shadow-elevation max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-charcoal-border/50">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-forest" />
            <h3 className="font-serif text-xl font-bold text-forest">Household Vulnerability Profiler</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close household settings"
            className="text-xs font-bold text-charcoal-muted hover:text-charcoal px-2 py-1 rounded hover:bg-background-secondary"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-charcoal-muted my-3 leading-relaxed">
          Configure members with higher alveolar vulnerability. Aethera customizes daily commute times, school run advice, and outdoor exercise thresholds accordingly.
        </p>

        {/* Sensitivity Switches */}
        <div className="space-y-3 my-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted block">
            Vulnerable Family Members
          </span>

          {/* Children */}
          <button
            type="button"
            role="switch"
            aria-checked={household.has_children}
            onClick={() => toggle('has_children')}
            className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              household.has_children
                ? 'bg-forest-soft border-forest'
                : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Baby className="w-5 h-5 text-forest" />
              <div>
                <span className="text-xs sm:text-sm font-semibold text-charcoal block">Children / Adolescents</span>
                <span className="text-[11px] text-charcoal-muted">Higher minute ventilation rate & developing bronchial tree</span>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center ${
                household.has_children ? 'bg-forest text-white' : 'border border-charcoal-border'
              }`}
            >
              {household.has_children && <Check className="w-3.5 h-3.5" />}
            </div>
          </button>

          {/* Asthmatics / Cardiac */}
          <button
            type="button"
            role="switch"
            aria-checked={household.has_respiratory}
            onClick={() => toggle('has_respiratory')}
            className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              household.has_respiratory
                ? 'bg-forest-soft border-forest'
                : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40'
            }`}
          >
            <div className="flex items-center space-x-3">
              <HeartPulse className="w-5 h-5 text-rose-700" />
              <div>
                <span className="text-xs sm:text-sm font-semibold text-charcoal block">Asthma / Cardiac Conditions</span>
                <span className="text-[11px] text-charcoal-muted">High sensitivity to cold thermal inversion particulates</span>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center ${
                household.has_respiratory ? 'bg-forest text-white' : 'border border-charcoal-border'
              }`}
            >
              {household.has_respiratory && <Check className="w-3.5 h-3.5" />}
            </div>
          </button>

          {/* Elderly */}
          <button
            type="button"
            role="switch"
            aria-checked={household.has_elderly}
            onClick={() => toggle('has_elderly')}
            className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
              household.has_elderly
                ? 'bg-forest-soft border-forest'
                : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40'
            }`}
          >
            <div className="flex items-center space-x-3">
              <UserCheck className="w-5 h-5 text-amber" />
              <div>
                <span className="text-xs sm:text-sm font-semibold text-charcoal block">Seniors (65+)</span>
                <span className="text-[11px] text-charcoal-muted">Elevated risk of vascular inflammation and cardiac strain</span>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center ${
                household.has_elderly ? 'bg-forest text-white' : 'border border-charcoal-border'
              }`}
            >
              {household.has_elderly && <Check className="w-3.5 h-3.5" />}
            </div>
          </button>
        </div>

        {/* Commute Mode Selector */}
        <div className="my-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted block mb-2" id="commute-mode-label">
            Primary Daily Commute Mode
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs" role="radiogroup" aria-labelledby="commute-mode-label">
            <button
              type="button"
              role="radio"
              aria-checked={household.commute_mode === 'car'}
              onClick={() => setCommute('car')}
              className={`p-3 rounded-xl border flex items-center space-x-2 transition-all ${
                household.commute_mode === 'car'
                  ? 'bg-forest text-background font-bold border-forest'
                  : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40 text-charcoal'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>Solo Car</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={household.commute_mode === 'public_transit'}
              onClick={() => setCommute('public_transit')}
              className={`p-3 rounded-xl border flex items-center space-x-2 transition-all ${
                household.commute_mode === 'public_transit'
                  ? 'bg-forest text-background font-bold border-forest'
                  : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40 text-charcoal'
              }`}
            >
              <Train className="w-4 h-4" />
              <span>Metro / Rail</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={household.commute_mode === 'motorcycle'}
              onClick={() => setCommute('motorcycle')}
              className={`p-3 rounded-xl border flex items-center space-x-2 transition-all ${
                household.commute_mode === 'motorcycle'
                  ? 'bg-forest text-background font-bold border-forest'
                  : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40 text-charcoal'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Two-Wheeler</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={household.commute_mode === 'active'}
              onClick={() => setCommute('active')}
              className={`p-3 rounded-xl border flex items-center space-x-2 transition-all ${
                household.commute_mode === 'active'
                  ? 'bg-forest text-background font-bold border-forest'
                  : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40 text-charcoal'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Walking / Cycle</span>
            </button>
          </div>
        </div>

        {/* Habits */}
        <div className="space-y-2 mb-6">
          <button
            type="button"
            role="switch"
            aria-checked={household.outdoor_exercise}
            onClick={() => toggle('outdoor_exercise')}
            className="w-full text-left p-3 bg-background-secondary rounded-xl border border-charcoal-border/60 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center space-x-2.5">
              <Dumbbell className="w-4 h-4 text-forest" />
              <span className="text-xs text-charcoal font-medium">Regular Outdoor Jogging / Cycling Habit</span>
            </div>
            <div
              className={`w-4 h-4 rounded-sm flex items-center justify-center ${
                household.outdoor_exercise ? 'bg-forest text-white' : 'border border-charcoal-border'
              }`}
            >
              {household.outdoor_exercise && <Check className="w-3 h-3" />}
            </div>
          </button>
        </div>

        <div className="pt-4 border-t border-charcoal-border/50 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-background-secondary border border-charcoal-border text-xs font-semibold hover:border-forest"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-forest text-background text-xs font-semibold hover:bg-forest-light transition-all active:scale-95 shadow-sm"
          >
            Save Household Profile
          </button>
        </div>
      </div>
    </div>
  );
};
