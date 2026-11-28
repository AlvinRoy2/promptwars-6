import React from 'react';
import { useApp } from '../../context/AppContext';
import { Wind, MapPin, Users, Sparkles, RefreshCw, Sun, Moon } from 'lucide-react';
import { getAQIColor } from '../../lib/utils';

interface NavbarProps {
  onOpenLocation: () => void;
  onOpenHousehold: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLocation, onOpenHousehold }) => {
  const {
    activeTab,
    setActiveTab,
    location,
    household,
    aqiData,
    loadingAQI,
    refreshAllData,
    isDemoMode,
    setIsDemoMode,
    theme,
    toggleTheme,
  } = useApp();

  const aqiStyle = aqiData ? getAQIColor(aqiData.aqi) : null;

  const householdLabel = [
    household.has_children && 'Children',
    household.has_respiratory && 'Asthma/Respiratory',
    household.has_elderly && 'Seniors',
  ].filter(Boolean).join(', ') || 'Standard Profile';

  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-charcoal-border/40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand Identity (Keyboard accessible button) */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xl p-1 -m-1"
            aria-label="Aethera Home - Return to Today's Air Quality Overview"
          >
            <div className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-background shadow-subtle flex-shrink-0">
              <Wind className="w-5 h-5 text-emerald-300" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif text-2xl font-bold tracking-tight text-forest">AETHERA</span>
                <span className="text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded-full bg-forest-soft text-forest">
                  Winter Resilience
                </span>
              </div>
              <p className="text-xs text-charcoal-muted hidden sm:block">Atmospheric Smog & Clean Air Assistant</p>
            </div>
          </button>

          {/* Quick Context Chips (Location & Household) */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Location Selector Chip */}
            <button
              type="button"
              onClick={onOpenLocation}
              className="min-h-[44px] flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-background-secondary border border-charcoal-border hover:border-forest/40 focus-visible:ring-2 focus-visible:ring-forest transition-all text-xs font-medium text-charcoal shadow-sm active:scale-95"
              aria-label={`Current location: ${location.name}. Click to change monitored city.`}
              title="Change monitored location"
            >
              <MapPin className="w-3.5 h-3.5 text-forest" aria-hidden="true" />
              <span>{location.name}</span>
              {aqiData && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${aqiStyle?.badge}`}>
                  AQI {aqiData.aqi}
                </span>
              )}
            </button>

            {/* Household Config Chip */}
            <button
              type="button"
              onClick={onOpenHousehold}
              className="min-h-[44px] flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-background-secondary border border-charcoal-border hover:border-forest/40 focus-visible:ring-2 focus-visible:ring-forest transition-all text-xs font-medium text-charcoal shadow-sm active:scale-95"
              aria-label={`Household sensitivity configuration: ${householdLabel}. Click to modify vulnerabilities.`}
              title="Configure household sensitivity"
            >
              <Users className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
              <span>
                {household.has_children && <span className="mr-1" title="Children in home"><span aria-hidden="true">👶 </span>Kids</span>}
                {household.has_respiratory && <span className="mr-1" title="Asthma / respiratory condition"><span aria-hidden="true">🫁 </span>Asthma</span>}
                {household.has_elderly && <span className="mr-1" title="Senior citizens"><span aria-hidden="true">👵 </span>Seniors</span>}
                {!household.has_children && !household.has_respiratory && !household.has_elderly && 'Standard Profile'}
              </span>
            </button>

            {/* Mode Switcher */}
            <div className="flex items-center space-x-1.5 bg-background-secondary p-1 rounded-full border border-charcoal-border text-[11px] font-medium" role="group" aria-label="Data source mode">
              <button
                type="button"
                onClick={() => setIsDemoMode(false)}
                className={`min-h-[36px] px-2.5 py-1 rounded-full transition-all focus-visible:ring-2 focus-visible:ring-forest ${
                  !isDemoMode ? 'bg-forest text-background shadow-xs font-semibold' : 'text-charcoal-muted hover:text-charcoal'
                }`}
                aria-pressed={!isDemoMode}
                title="Live Open-Meteo European CAMS Grid"
              >
                Live Station
              </button>
              <button
                type="button"
                onClick={() => setIsDemoMode(true)}
                className={`min-h-[36px] px-2.5 py-1 rounded-full transition-all focus-visible:ring-2 focus-visible:ring-amber ${
                  isDemoMode ? 'bg-amber text-background shadow-xs font-semibold' : 'text-charcoal-muted hover:text-charcoal'
                }`}
                aria-pressed={isDemoMode}
                title="Deterministic Winter Smog Simulation (High Fidelity)"
              >
                Demo Simulation
              </button>
            </div>

            {/* Dark Theme Switcher Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-background-secondary text-charcoal-muted hover:text-amber focus-visible:ring-2 focus-visible:ring-forest transition-colors active:scale-90"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-forest" aria-hidden="true" />
              )}
            </button>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={refreshAllData}
              disabled={loadingAQI}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-background-secondary text-charcoal-muted hover:text-forest focus-visible:ring-2 focus-visible:ring-forest transition-colors active:scale-90"
              aria-label="Refresh environmental and air quality intelligence"
              title="Refresh environmental intelligence"
            >
              <RefreshCw className={`w-4 h-4 ${loadingAQI ? 'animate-spin text-forest' : ''}`} aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Quick Action Buttons (Location, Household, Theme) */}
          <div className="flex items-center space-x-1.5 md:hidden">
            <button
              type="button"
              onClick={onOpenLocation}
              className="min-h-[38px] px-2.5 py-1 rounded-full bg-background-secondary border border-charcoal-border text-xs font-medium text-charcoal flex items-center space-x-1"
              aria-label="Change city"
            >
              <MapPin className="w-3 h-3 text-forest" aria-hidden="true" />
              <span className="truncate max-w-[80px]">{location.name}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-background-secondary border border-charcoal-border text-charcoal"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber" /> : <Moon className="w-3.5 h-3.5 text-forest" />}
            </button>
          </div>
        </div>

        {/* Editorial Sub-Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto py-2 scrollbar-none border-t border-charcoal-border/30" aria-label="Main application sections">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'home'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            Today's Air
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('plan')}
            aria-current={activeTab === 'plan' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-1.5 focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'plan'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            <span>Daily Action Plan</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('indoor')}
            aria-current={activeTab === 'indoor' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'indoor'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            Indoor Assistant & CADR
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('impact')}
            aria-current={activeTab === 'impact' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'impact'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            Impact Tracker
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            aria-current={activeTab === 'ai' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center space-x-1.5 focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'ai'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber" aria-hidden="true" />
            <span>GenAI Advisor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            aria-current={activeTab === 'about' ? 'page' : undefined}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-forest ${
              activeTab === 'about'
                ? 'bg-forest text-background shadow-sm'
                : 'text-charcoal hover:bg-background-secondary'
            }`}
          >
            Methodology & Science
          </button>
        </nav>
      </div>
    </header>
  );
};
