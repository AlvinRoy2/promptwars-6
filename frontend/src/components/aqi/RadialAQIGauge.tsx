import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, animate, useReducedMotion } from 'framer-motion';
import { getAQIColor } from '../../lib/utils';
import { AlertCircle } from 'lucide-react';

interface RadialAQIGaugeProps {
  aqi: number;
  category: string;
  primaryPollutant: string;
  pm25Value: number;
  whoRatio: number;
  lastUpdated: string;
}

export const RadialAQIGauge: React.FC<RadialAQIGaugeProps> = ({
  aqi,
  category,
  primaryPollutant,
  pm25Value,
  whoRatio,
  lastUpdated,
}) => {
  const style = getAQIColor(aqi);
  const shouldReduceMotion = useReducedMotion();

  // SVG circular arc calculations
  const radius = 95;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  // Arc displays 270 degrees (3/4 of circle)
  const arcLength = circumference * 0.75;
  const progressRatio = Math.min(Math.max(aqi / 400, 0), 1);
  const targetOffset = arcLength - progressRatio * arcLength;

  // Animated counter for the AQI number
  const displayValue = useMotionValue(shouldReduceMotion ? aqi : 0);
  const countRef = useRef<HTMLSpanElement>(null);

  // Animated stroke offset
  const strokeOffset = useMotionValue(shouldReduceMotion ? targetOffset : arcLength);
  const springOffset = useSpring(strokeOffset, { stiffness: 50, damping: 20 });

  useEffect(() => {
    if (shouldReduceMotion) {
      if (countRef.current) countRef.current.textContent = aqi.toString();
      strokeOffset.set(targetOffset);
      return;
    }

    // Animate counter to actual AQI value
    const controls = animate(displayValue, aqi, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (countRef.current) {
          countRef.current.textContent = Math.round(v).toString();
        }
      },
    });
    // Animate arc fill
    strokeOffset.set(arcLength); // reset first
    const timer = setTimeout(() => strokeOffset.set(targetOffset), 80);
    return () => {
      controls.stop();
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aqi, shouldReduceMotion]);

  const strokeColor =
    aqi <= 50  ? '#059669' :
    aqi <= 100 ? '#D97706' :
    aqi <= 150 ? '#EA580C' :
    aqi <= 200 ? '#DC2626' :
    aqi <= 300 ? '#7C3AED' : '#881337';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card flex flex-col items-center justify-between relative overflow-hidden"
      role="region"
      aria-label="Air Quality Index Gauge"
    >
      {/* Background ambient glow */}
      <div
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-15 pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: aqi > 200 ? '#881337' : aqi > 100 ? '#C8612A' : '#132E20' }}
        aria-hidden="true"
      />

      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-xs font-semibold tracking-wider uppercase text-charcoal-muted">
          Air Quality Index (EPA Standard)
        </span>
        <motion.span
          initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${style.badge}`}
        >
          {category}
        </motion.span>
      </div>

      {/* SVG Radial Meter */}
      <div
        className="relative w-64 h-64 flex items-center justify-center"
        role="meter"
        aria-label="Air Quality Index meter"
        aria-valuenow={aqi}
        aria-valuemin={0}
        aria-valuemax={500}
        aria-valuetext={`${aqi} AQI - ${category}`}
      >
        <svg className="w-full h-full -rotate-[135deg]" viewBox="0 0 240 240" aria-hidden="true">
          <title>Air Quality Gauge: {aqi} ({category})</title>
          {/* Background Track */}
          <circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="#E2DDD2"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Animated Progress Arc — driven by springOffset */}
          <motion.circle
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            style={{ strokeDashoffset: shouldReduceMotion ? targetOffset : springOffset }}
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-2">
          <span
            ref={countRef}
            className="font-mono text-5xl sm:text-6xl font-extrabold text-charcoal tracking-tight"
          >
            {shouldReduceMotion ? aqi : 0}
          </span>
          <span className="text-xs font-medium text-charcoal-muted mt-0.5">
            Primary: <strong className="text-charcoal font-semibold">{primaryPollutant}</strong>
          </span>
          <div className="mt-2 text-[11px] font-medium text-charcoal-muted">
            {pm25Value} µg/m³
          </div>
        </div>
      </div>

      {/* WHO Ratio Badge */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="w-full mt-4 pt-4 border-t border-charcoal-border/40 flex items-center justify-between text-xs"
      >
        <div className="flex items-center space-x-1.5 text-charcoal-muted">
          <AlertCircle className="w-4 h-4 text-amber" aria-hidden="true" />
          <span>WHO 24h Threshold Comparison:</span>
        </div>
        <span className="font-mono font-bold text-charcoal bg-background px-2 py-0.5 rounded border border-charcoal-border">
          {whoRatio}x WHO Limit
        </span>
      </motion.div>
    </motion.div>
  );
};
