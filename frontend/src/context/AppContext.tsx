import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CurrentAQIResponse,
  DailyPlanResponse,
  HouseholdProfile,
  ImpactSummaryResponse,
  LocationInfo,
} from '../types';
import {
  fetchCurrentAQI,
  generateDailyPlan,
  fetchImpactSummary,
  toggleImpactAction,
} from '../lib/api';

interface AppContextType {
  activeTab: 'home' | 'plan' | 'indoor' | 'impact' | 'ai' | 'about';
  setActiveTab: (tab: 'home' | 'plan' | 'indoor' | 'impact' | 'ai' | 'about') => void;
  location: LocationInfo;
  setLocation: (loc: LocationInfo) => void;
  household: HouseholdProfile;
  setHousehold: (profile: HouseholdProfile) => void;
  updateHousehold: <K extends keyof HouseholdProfile>(key: K, value: HouseholdProfile[K]) => void;
  aqiData: CurrentAQIResponse | null;
  dailyPlan: DailyPlanResponse | null;
  impactData: ImpactSummaryResponse | null;
  loadingAQI: boolean;
  loadingPlan: boolean;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toggleAction: (actionId: string) => Promise<void>;
  refreshAllData: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_LOCATION: LocationInfo = {
  name: 'New Delhi',
  region: 'National Capital Region',
  country: 'India',
  lat: 28.6139,
  lon: 77.2090,
};

const DEFAULT_HOUSEHOLD: HouseholdProfile = {
  has_children: true,
  has_elderly: false,
  has_respiratory: true,
  commute_mode: 'car',
  work_from_home: false,
  outdoor_exercise: true,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'plan' | 'indoor' | 'impact' | 'ai' | 'about'>('home');
  const [location, setLocation] = useState<LocationInfo>(() => {
    const saved = localStorage.getItem('aethera_location');
    return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
  });
  const [household, setHousehold] = useState<HouseholdProfile>(() => {
    const saved = localStorage.getItem('aethera_household');
    return saved ? JSON.parse(saved) : DEFAULT_HOUSEHOLD;
  });
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('aethera_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('aethera_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      // Apply immediately (synchronous) in addition to the useEffect
      // This prevents any perceived delay on first toggle
      const root = document.documentElement;
      if (next === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      return next;
    });
  };
  const [aqiData, setAqiData] = useState<CurrentAQIResponse | null>(null);
  const [dailyPlan, setDailyPlan] = useState<DailyPlanResponse | null>(null);
  const [impactData, setImpactData] = useState<ImpactSummaryResponse | null>(null);
  const [loadingAQI, setLoadingAQI] = useState<boolean>(false);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const updateHousehold = <K extends keyof HouseholdProfile>(key: K, value: HouseholdProfile[K]) => {
    setHousehold((prev) => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem('aethera_household', JSON.stringify(updated));
      return updated;
    });
  };

  const refreshAllData = useCallback(async () => {
    setLoadingAQI(true);
    setLoadingPlan(true);
    try {
      // 1. Fetch AQI
      const aqi = await fetchCurrentAQI(location.lat, location.lon, location.name, isDemoMode);
      setAqiData(aqi);
      
      // 2. Fetch Plan
      const plan = await generateDailyPlan(location.lat, location.lon, household, location.name, isDemoMode);
      setDailyPlan(plan);
      
      // 3. Fetch Impact
      const impact = await fetchImpactSummary();
      setImpactData(impact);
    } catch (err) {
      console.error('Error refreshing data:', err);
      showToast('Offline fallback active: Simulated atmospheric winter data loaded.');
    } finally {
      setLoadingAQI(false);
      setLoadingPlan(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.lat, location.lon, location.name, isDemoMode]);

  useEffect(() => {
    localStorage.setItem('aethera_location', JSON.stringify(location));
    refreshAllData();
  }, [location, isDemoMode, refreshAllData]);

  useEffect(() => {
    // Regenerate plan when household vulnerabilities change
    const updatePlan = async () => {
      setLoadingPlan(true);
      try {
        const plan = await generateDailyPlan(location.lat, location.lon, household, location.name, isDemoMode);
        setDailyPlan(plan);
      } catch (e) {
        console.error('Error updating plan:', e);
      } finally {
        setLoadingPlan(false);
      }
    };
    updatePlan();
  }, [household]);

  const toggleAction = async (actionId: string) => {
    try {
      const updated = await toggleImpactAction(actionId);
      setImpactData(updated);
      showToast('Daily action recorded. Environmental & exposure impact updated.');
    } catch (e) {
      console.error('Failed to toggle action:', e);
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        location,
        setLocation,
        household,
        setHousehold,
        updateHousehold,
        aqiData,
        dailyPlan,
        impactData,
        loadingAQI,
        loadingPlan,
        isDemoMode,
        setIsDemoMode,
        theme,
        toggleTheme,
        toggleAction,
        refreshAllData,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
