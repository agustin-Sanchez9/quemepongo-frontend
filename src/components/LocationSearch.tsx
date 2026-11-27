import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Navigation, Loader2, X, Sparkles } from 'lucide-react';
import { LocationItem } from '../types/api';
import { reverseGeocodeLocation, searchLocations } from '../services/api';

interface LocationSearchProps {
  selectedLocation: LocationItem;
  onSelectLocation: (loc: LocationItem) => void;
}

const POPULAR_CITIES: LocationItem[] = [
  {
    name: 'Buenos Aires',
    admin1: 'Ciudad Autónoma de Buenos Aires',
    country: 'Argentina',
    latitude: -34.61315,
    longitude: -58.37723,
  },
  {
    name: 'Mar del Plata',
    admin1: 'Buenos Aires',
    country: 'Argentina',
    latitude: -38.00042,
    longitude: -57.5562,
  },
  {
    name: 'Córdoba',
    admin1: 'Córdoba',
    country: 'Argentina',
    latitude: -31.4135,
    longitude: -64.18105,
  },
  {
    name: 'Bariloche',
    admin1: 'Río Negro',
    country: 'Argentina',
    latitude: -41.13425,
    longitude: -71.30822,
  },
  {
    name: 'Mendoza',
    admin1: 'Mendoza',
    country: 'Argentina',
    latitude: -32.89084,
    longitude: -68.82717,
  },
  {
    name: 'Ushuaia',
    admin1: 'Tierra del Fuego',
    country: 'Argentina',
    latitude: -54.81084,
    longitude: -68.31591,
  },
];

export const LocationSearch: React.FC<LocationSearchProps> = ({
  selectedLocation,
  onSelectLocation,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const data = await searchLocations(trimmed);
        setResults(data);
      } catch (err) {
        setSearchError(
          err instanceof Error ? err.message : 'Error al buscar ubicaciones'
        );
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (loc: LocationItem) => {
    onSelectLocation(loc);
    setQuery('');
    setIsOpen(false);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setSearchError('Tu navegador no soporta geolocalización.');
      return;
    }

    setIsLocatingGps(true);
    setSearchError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lon = Number(pos.coords.longitude.toFixed(5));

        const resolved = await reverseGeocodeLocation(lat, lon);
        setIsLocatingGps(false);

        if (resolved && resolved.name) {
          onSelectLocation({
            name: resolved.name,
            admin1: resolved.admin1 || '',
            country: resolved.country || '',
            latitude: lat,
            longitude: lon,
          });
        } else {
          onSelectLocation({
            name: 'Mi ubicación actual',
            admin1: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`,
            country: 'GPS',
            latitude: lat,
            longitude: lon,
          });
        }
        setIsOpen(false);
      },
      () => {
        setIsLocatingGps(false);
        setSearchError('No se pudo acceder a tu ubicación GPS.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex flex-col sm:flex-row gap-2.5">
        {/* Search Input Box */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder={`Buscar ciudad o localidad... (Actual: ${selectedLocation.name})`}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              title="Limpiar búsqueda"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* GPS Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocatingGps}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-sm font-medium transition cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isLocatingGps ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          <span>Usar mi ubicación</span>
        </button>
      </div>

      {/* Quick Preset Cities */}
      <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-1">
        <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0 mr-1">
          <Sparkles className="w-3 h-3 text-sky-400" />
          Rápido:
        </span>
        {POPULAR_CITIES.map((city) => {
          const isSelected =
            Math.abs(city.latitude - selectedLocation.latitude) < 0.01 &&
            Math.abs(city.longitude - selectedLocation.longitude) < 0.01;
          return (
            <button
              key={city.name}
              type="button"
              onClick={() => handleSelect(city)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-sky-500 text-slate-950 font-semibold shadow-sm shadow-sky-500/30'
                  : 'bg-slate-800/70 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>

      {/* Dropdown Results */}
      {isOpen && (query.trim().length >= 1 || searchError) && (
        <div className="absolute z-40 mt-2 w-full rounded-2xl bg-slate-900 border border-slate-700/90 shadow-2xl overflow-hidden">
          {query.trim().length === 1 && (
            <div className="px-4 py-3 text-xs text-slate-400">
              Escribí al menos 2 caracteres para buscar en Open-Meteo...
            </div>
          )}

          {isSearching && (
            <div className="px-4 py-4 flex items-center gap-2.5 text-sm text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
              <span>Buscando localidades...</span>
            </div>
          )}

          {!isSearching && searchError && (
            <div className="px-4 py-3 text-xs text-rose-300 bg-rose-500/10">
              {searchError}
            </div>
          )}

          {!isSearching &&
            !searchError &&
            query.trim().length >= 2 &&
            results.length === 0 && (
              <div className="px-4 py-3.5 text-sm text-slate-400">
                No se encontraron ubicaciones para &ldquo;{query}&rdquo;.
              </div>
            )}

          {!isSearching && results.length > 0 && (
            <ul className="divide-y divide-slate-800 max-h-64 overflow-y-auto">
              {results.map((item, idx) => (
                <li key={`${item.name}-${item.latitude}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-800/80 flex items-center justify-between gap-3 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                      <div className="truncate">
                        <p className="text-sm font-medium text-slate-100 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {[item.admin1, item.country]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      {item.latitude.toFixed(2)}, {item.longitude.toFixed(2)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
