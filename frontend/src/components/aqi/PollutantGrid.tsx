import React, { useState } from 'react';
import { PollutantsBreakdown, WeatherContext } from '../../types';
import { Thermometer, Droplets, Wind, Compass, ShieldAlert, Info, ChevronDown, ChevronUp } from 'lucide-react';

interface PollutantGridProps {
  pollutants: PollutantsBreakdown;
  weather: WeatherContext;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ pollutants, weather }) => {
  const [showInversionDetail, setShowInversionDetail] = useState(false);

  const pollutantList = [
    {
      key: 'pm2_5',
      name: 'PM2.5 (Fine Particulates)',
      data: pollutants.pm2_5,
      impact: 'Penetrates deep into lung alveoli and bloodstream; primary driver of cardiovascular & respiratory risk.',
    },
    {
      key: 'pm10',
      name: 'PM10 (Coarse Dust)',
      data: pollutants.pm10,
      impact: 'Irritates upper nasal airways, eyes, and throat; settles in tracheal passages.',
    },
    {
      key: 'no2',
      name: 'NO2 (Nitrogen Dioxide)',
      data: pollutants.no2,
      impact: 'Combustion gas from vehicular engines; directly triggers asthma exacerbation and bronchial spasms.',
    },
    {
      key: 'o3',
      name: 'O3 (Surface Ozone)',
      data: pollutants.o3,
      impact: 'Secondary photochemical pollutant; typically suppressed in cold winter smog due to lower solar UV flux.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Pollutant Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pollutantList.map(({ key, name, data, impact }) => {
          if (!data) return null;
          return (
            <div
              key={key}
              className="bg-background-secondary rounded-xl border border-charcoal-border/70 p-5 shadow-subtle hover:border-forest/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-charcoal-muted uppercase tracking-wider">{name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-background border border-charcoal-border/60 text-charcoal">
                    {data.standard_ratio}x Limit
                  </span>
                </div>
                <div className="mt-3 flex items-baseline space-x-1.5">
                  <span className="font-mono text-3xl font-extrabold text-charcoal tracking-tight">{data.value}</span>
                  <span className="text-xs text-charcoal-muted font-medium">{data.unit}</span>
                </div>
                <div className="mt-1 text-xs font-medium text-forest-light">
                  Status: <span className="font-semibold">{data.status}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-charcoal-border/40 text-[11px] text-charcoal-muted leading-relaxed">
                {impact}
              </div>
            </div>
          );
        })}
      </div>

      {/* Atmospheric Weather & Inversion Banner */}
      <div className="bg-forest-soft/70 border border-forest/20 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-background">
              <ShieldAlert className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-bold tracking-wider text-forest">Atmospheric Trap Status</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest text-background">
                  {weather.inversion_risk.split('-')[0]}
                </span>
              </div>
              <p className="text-xs text-charcoal-muted mt-0.5">{weather.inversion_risk}</p>
            </div>
          </div>

          {/* Key Meteorological Parameters */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-medium text-charcoal">
            <div className="flex items-center space-x-1.5">
              <Thermometer className="w-4 h-4 text-forest" />
              <span>Temp: <strong>{weather.temperature_c}°C</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Droplets className="w-4 h-4 text-teal" />
              <span>Humidity: <strong>{weather.humidity_pct}%</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Wind className="w-4 h-4 text-amber" />
              <span>Wind: <strong>{weather.wind_speed_kmh} km/h</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Compass className="w-4 h-4 text-forest" />
              <span>Direction: <strong>{weather.wind_direction}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => setShowInversionDetail(!showInversionDetail)}
              aria-expanded={showInversionDetail}
              aria-controls="thermal-inversion-explanation"
              className="text-xs text-forest hover:text-forest-light underline font-medium flex items-center space-x-1"
            >
              <span>{showInversionDetail ? 'Hide Physics' : 'Explain Physics'}</span>
              {showInversionDetail ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expandable Explanation & Scientific Diagram of Thermal Inversion */}
        {showInversionDetail && (
          <div id="thermal-inversion-explanation" className="mt-4 pt-4 border-t border-forest/20 text-xs text-charcoal leading-relaxed bg-background/60 p-5 rounded-xl space-y-4">
            <div>
              <h4 className="font-serif text-base font-bold text-forest mb-1">What is Winter Thermal Inversion?</h4>
              <p className="mb-2">
                Under normal atmospheric conditions, air temperature decreases with altitude, allowing warm air rising from the surface to disperse pollution into the upper troposphere.
                During winter, clear skies and cold ground temperatures create a rapid nocturnal cooling effect. A warm air layer forms overhead, acting as an invisible hermetic lid (capping inversion) that traps cold, dense vehicular exhaust, soot, and industrial gases within 50 to 150 meters of street level.
              </p>
              <p className="text-charcoal-muted">
                High relative humidity ({weather.humidity_pct}%) compounds this by triggering hygroscopic aerosol growth: fine chemical sulfates and nitrates absorb ambient moisture, expanding in diameter and forming dense, stagnant winter smog.
              </p>
            </div>

            {/* Scientific Inversion Infographic */}
            <figure className="rounded-xl overflow-hidden border border-charcoal-border/70 bg-background shadow-card">
              <img
                src="/images/inversion-valley-diagram.jpg"
                alt="Scientific 3D isometric cutaway diagram of winter thermal inversion in an urban valley trapping particulate emissions"
                className="w-full h-auto max-h-[420px] object-contain mx-auto"
                loading="lazy"
              />
              <figcaption className="p-3 text-[11px] text-charcoal-muted bg-background-secondary border-t border-charcoal-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span>Figure 1: Diurnal Valley Topography & Warm Air Inversion Lid (~100m Capping Layer)</span>
                <span className="font-mono text-[10px] text-forest font-semibold uppercase">National Oceanic & Atmospheric Administration (NOAA)</span>
              </figcaption>
            </figure>
          </div>
        )}
      </div>
    </div>
  );
};
