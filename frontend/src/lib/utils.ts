import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAQIColor(aqi: number): {
  bg: string;
  text: string;
  border: string;
  badge: string;
  label: string;
} {
  if (aqi <= 50) {
    return {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-200 dark:border-emerald-800/60',
      badge: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200',
      label: 'Good',
    };
  }
  if (aqi <= 100) {
    return {
      bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100',
      text: 'text-amber-700 dark:text-amber-400',
      border: 'border-amber-200 dark:border-amber-800/60',
      badge: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200',
      label: 'Moderate',
    };
  }
  if (aqi <= 150) {
    return {
      bg: 'bg-orange-50 dark:bg-orange-950/40 text-orange-950 dark:text-orange-100',
      text: 'text-orange-700 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-800/60',
      badge: 'bg-orange-100 dark:bg-orange-900/60 text-orange-800 dark:text-orange-200',
      label: 'Unhealthy for Sensitive Groups',
    };
  }
  if (aqi <= 200) {
    return {
      bg: 'bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100',
      text: 'text-red-700 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800/60',
      badge: 'bg-red-100 dark:bg-red-900/60 text-red-800 dark:text-red-200',
      label: 'Unhealthy',
    };
  }
  if (aqi <= 300) {
    return {
      bg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-950 dark:text-purple-100',
      text: 'text-purple-700 dark:text-purple-400',
      border: 'border-purple-200 dark:border-purple-800/60',
      badge: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200',
      label: 'Very Unhealthy',
    };
  }
  return {
    bg: 'bg-rose-950/90 dark:bg-rose-950/60 text-rose-50 dark:text-rose-100',
    text: 'text-rose-400 dark:text-rose-300',
    border: 'border-rose-800 dark:border-rose-700/60',
    badge: 'bg-rose-900 dark:bg-rose-900/80 text-rose-100 dark:text-rose-200',
    label: 'Hazardous',
  };
}
