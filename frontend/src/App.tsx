import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { TodayAirView } from './components/views/TodayAirView';
import { DailyPlanView } from './components/views/DailyPlanView';
import { IndoorAssistantView } from './components/views/IndoorAssistantView';
import { ImpactDashboardView } from './components/views/ImpactDashboardView';
import { GenAIAssistantView } from './components/views/GenAIAssistantView';
import { AboutScienceView } from './components/views/AboutScienceView';
import { LocationSelectorModal } from './components/modals/LocationSelectorModal';
import { HouseholdConfigModal } from './components/modals/HouseholdConfigModal';
import { Wind, CheckCircle2 } from 'lucide-react';

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } },
};

export const AppContent: React.FC = () => {
  const { activeTab, toastMessage } = useApp();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isHouseholdModalOpen, setIsHouseholdModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-charcoal flex flex-col justify-between selection:bg-teal-soft selection:text-forest">
      <div>
        {/* Navigation Bar */}
        <Navbar
          onOpenLocation={() => setIsLocationModalOpen(true)}
          onOpenHousehold={() => setIsHouseholdModalOpen(true)}
        />

        {/* Skip to Main Content Link (WCAG 2.4.1 Bypass Blocks) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-forest focus:text-white focus:rounded-xl focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>

        {/* Global Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed bottom-6 right-6 z-50 bg-forest text-background px-4 py-3 rounded-2xl shadow-elevation border border-emerald-500/20 text-xs font-medium flex items-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content View Switcher with AnimatePresence */}
        <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 outline-none">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div key="home" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <TodayAirView />
              </motion.div>
            )}
            {activeTab === 'plan' && (
              <motion.div key="plan" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <DailyPlanView />
              </motion.div>
            )}
            {activeTab === 'indoor' && (
              <motion.div key="indoor" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <IndoorAssistantView />
              </motion.div>
            )}
            {activeTab === 'impact' && (
              <motion.div key="impact" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <ImpactDashboardView />
              </motion.div>
            )}
            {activeTab === 'ai' && (
              <motion.div key="ai" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <GenAIAssistantView />
              </motion.div>
            )}
            {activeTab === 'about' && (
              <motion.div key="about" variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
                <AboutScienceView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Modals */}
      <LocationSelectorModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <HouseholdConfigModal
        isOpen={isHouseholdModalOpen}
        onClose={() => setIsHouseholdModalOpen(false)}
      />

      {/* Editorial Footer */}
      <footer className="bg-background-secondary border-t border-charcoal-border/50 py-10 mt-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-charcoal-border/40">
            <div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center text-background">
                  <Wind className="w-4 h-4 text-emerald-300" />
                </div>
                <span className="font-serif text-xl font-bold tracking-tight text-forest">AETHERA</span>
                <span className="text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded-full bg-forest-soft text-forest">
                  Clean Air Resilience
                </span>
              </div>
              <p className="text-xs text-charcoal-muted mt-1 max-w-md leading-relaxed">
                Empowering urban families to navigate severe winter smog through deterministic atmospheric science, low-emission routines, and grounded AI assistance.
              </p>
            </div>

            <div className="text-xs text-charcoal-muted space-y-1">
              <div>
                Data Grounding: <strong className="text-charcoal">WHO 2021 • US EPA AirNow • ASHRAE 62.2 • IPCC AR5</strong>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-charcoal-muted gap-3">
            <p>
              © 2026 AETHERA. Open environmental intelligence and clean air resilience. Built with rigor and care.
            </p>
            <p className="italic">
              Not a medical diagnosis tool. Follow municipal health warnings during severe pollution events.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
