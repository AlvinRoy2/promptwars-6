import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LocationInfo } from '../../types';
import { MapPin, Search, Check, Globe } from 'lucide-react';

interface LocationSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_CITIES: LocationInfo[] = [
  { name: 'New Delhi', region: 'National Capital Region', country: 'India', lat: 28.6139, lon: 77.2090 },
  { name: 'Lahore', region: 'Punjab', country: 'Pakistan', lat: 31.5204, lon: 74.3587 },
  { name: 'Beijing', region: 'Hebei Plain', country: 'China', lat: 39.9042, lon: 116.4074 },
  { name: 'Salt Lake City', region: 'Utah Basin', country: 'United States', lat: 40.7608, lon: -111.8910 },
  { name: 'Bakersfield', region: 'San Joaquin Valley, CA', country: 'United States', lat: 35.3733, lon: -119.0187 },
  { name: 'London', region: 'Greater London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
];

export const LocationSelectorModal: React.FC<LocationSelectorModalProps> = ({ isOpen, onClose }) => {
  const { location, setLocation, showToast } = useApp();
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredCities = PRESET_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.country.toLowerCase().includes(search.toLowerCase()) ||
      c.region?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (city: LocationInfo) => {
    setLocation(city);
    showToast(`Monitored location updated to ${city.name}, ${city.country}.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-background rounded-2xl border border-charcoal-border max-w-lg w-full p-6 shadow-elevation max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-charcoal-border/50">
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-forest" />
            <h3 className="font-serif text-xl font-bold text-forest">Select Monitored Basin</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close location selector"
            className="text-xs font-bold text-charcoal-muted hover:text-charcoal px-2 py-1 rounded hover:bg-background-secondary"
          >
            ✕
          </button>
        </div>

        {/* Search Bar */}
        <div className="my-4 relative">
          <label htmlFor="location-search-input" className="sr-only">
            Search monitored city or region
          </label>
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-3" aria-hidden="true" />
          <input
            id="location-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by city or country..."
            className="w-full bg-background-secondary border border-charcoal-border rounded-xl pl-9 pr-4 py-2.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest/20 font-medium"
          />
        </div>

        {/* Winter Smog Hotspots Grid */}
        <div className="space-y-2 mt-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted block mb-2">
            Winter Smog & Thermal Inversion Basins
          </span>

          <div className="grid grid-cols-1 gap-2">
            {filteredCities.map((c) => {
              const isSelected = location.name === c.name;

              return (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => handleSelect(c)}
                  className={`w-full p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                    isSelected
                      ? 'bg-forest-soft border-forest text-forest font-bold'
                      : 'bg-background-secondary border-charcoal-border/60 hover:border-forest/40 text-charcoal'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Globe className="w-4 h-4 text-forest" />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold">{c.name}</div>
                      <div className="text-[11px] text-charcoal-muted">
                        {c.region}, {c.country}
                      </div>
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-forest" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-charcoal-border/50 flex justify-between items-center text-xs text-charcoal-muted">
          <span>Coordinates auto-synchronize with Open-Meteo European CAMS Grid.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-background-secondary border border-charcoal-border text-xs font-semibold hover:border-forest"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
