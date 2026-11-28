import React, { useState } from 'react';
import { DiurnalHour } from '../../types';
import { Sun, CloudRain, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface DiurnalChartProps {
  forecast: DiurnalHour[];
  ventilationWindow?: {
    window: string;
    status: string;
    reason: string;
  };
}

export const DiurnalChart: React.FC<DiurnalChartProps> = ({ forecast, ventilationWindow }) => {
  const [hoveredHour, setHoveredHour] = useState<DiurnalHour | null>(null);

  if (!forecast || forecast.length === 0) return null;

  const maxPM25 = Math.max(...forecast.map((f) => f.pm2_5), 100);

  return (
    <div className="bg-background-secondary rounded-2xl border border-charcoal-border/70 p-6 sm:p-8 shadow-card flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-charcoal-border/50 gap-2">
        <div>
          <h3 className="font-serif text-lg font-bold text-forest">24-Hour Diurnal Pollution & Inversion Forecast</h3>
          <p className="text-xs text-charcoal-muted mt-0.5">
            Diurnal thermal boundary curve showing nocturnal trapping and midday solar convective mixing.
          </p>
        </div>

        {/* Ventilation Window Callout */}
        {ventilationWindow && (
          <div className="flex items-center space-x-2 bg-teal-soft/80 border border-teal/30 px-3 py-1.5 rounded-xl text-xs">
            <Sun className="w-4 h-4 text-teal" />
            <div>
              <span className="font-semibold text-teal-dark block">Ventilation Window:</span>
              <span className="text-[11px] text-teal font-medium">{ventilationWindow.window}</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Bar Visualization */}
      <div className="mt-6 pt-4 relative">
        {/* Shaded Annotations for Inversion and Solar Mixing */}
        <div className="flex items-center justify-between text-[11px] font-semibold text-charcoal-muted mb-2 px-1">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-900/20 border border-rose-800/40 inline-block" />
            <span>Thermal Inversion Lid (Trapped Smog)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal/30 border border-teal/50 inline-block" />
            <span>Solar Convective Window (Particulate Dip)</span>
          </span>
        </div>

        {/* Chart Bars */}
        <div className="h-44 flex items-end justify-between space-x-1 sm:space-x-1.5 pt-6 pb-2 border-b border-charcoal-border">
          {forecast.map((item, index) => {
            const heightPercent = Math.min(Math.max((item.pm2_5 / maxPM25) * 100, 10), 100);
            const isHovered = hoveredHour?.hour === item.hour;

            let barColor = 'bg-amber/60 hover:bg-amber';
            if (item.pm2_5 > 250) {
              barColor = 'bg-rose-950/80 hover:bg-rose-900';
            } else if (item.pm2_5 > 150) {
              barColor = 'bg-rose-600/70 hover:bg-rose-700';
            } else if (item.is_safe_outdoor_window) {
              barColor = 'bg-teal/70 hover:bg-teal';
            }

            return (
              <div
                key={index}
                className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group relative"
                onMouseEnter={() => setHoveredHour(item)}
                onMouseLeave={() => setHoveredHour(null)}
              >
                {/* Visual Bar */}
                <div
                  className={`w-full rounded-t-sm transition-all duration-300 ${barColor} ${
                    isHovered ? 'scale-x-110 shadow-sm' : ''
                  } ${item.is_inversion_active ? 'border-t-2 border-rose-500' : ''}`}
                  style={{ height: `${heightPercent}%` }}
                />

                {/* Hour Label */}
                <span className="text-[9px] sm:text-[10px] font-mono text-charcoal-muted mt-2 group-hover:text-forest group-hover:font-bold">
                  {index % 3 === 0 ? item.hour.split(':')[0] : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover Readout Inspector */}
      <div className="mt-4 pt-3 flex flex-wrap items-center justify-between text-xs bg-background/80 rounded-xl px-4 py-2 border border-charcoal-border/50">
        {hoveredHour ? (
          <>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-forest" />
              <span className="font-semibold text-charcoal">Time: {hoveredHour.hour}</span>
            </div>
            <div className="flex items-center space-x-4">
              <span>AQI: <strong className="font-mono text-charcoal">{hoveredHour.aqi}</strong></span>
              <span>PM2.5: <strong className="font-mono text-charcoal">{hoveredHour.pm2_5} µg/m³</strong></span>
              <span>Temp: <strong className="font-mono text-charcoal">{hoveredHour.temperature_c}°C</strong></span>
            </div>
            <div className="flex items-center space-x-1.5 font-medium">
              {hoveredHour.is_inversion_active && (
                <span className="text-rose-700 flex items-center space-x-1 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Inversion Trapped</span>
                </span>
              )}
              {hoveredHour.is_safe_outdoor_window && (
                <span className="text-teal flex items-center space-x-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Optimal Ventilation Window</span>
                </span>
              )}
            </div>
          </>
        ) : (
          <span className="text-charcoal-muted italic">
            Hover over any hour column to inspect boundary layer inversion status and particulate density.
          </span>
        )}
      </div>
    </div>
  );
};
