import React from 'react';
import {
  Thermometer,
  CloudRain,
  Wind,
  Cloud,
  Sun,
  Moon,
  Droplets,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { LocationItem, WeatherSummary } from '../types/api';
import { getSunscreenInfo } from '../utils/clothingMapper';

interface WeatherSummaryPanelProps {
  location: LocationItem;
  weather: WeatherSummary;
  sunscreen: number;
}

export const WeatherSummaryPanel: React.FC<WeatherSummaryPanelProps> = ({
  location,
  weather,
  sunscreen,
}) => {
  const sunscreenInfo = getSunscreenInfo(sunscreen, weather.uv_index);
  const isDay = weather.is_day === 1;

  // Format date and time nicely
  const formatTimeLabel = (iso: string) => {
    try {
      const [datePart, timePart] = iso.split('T');
      const [year, month, day] = datePart.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      const dayName = d.toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      });
      return `${dayName} • ${timePart || ''}`;
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Weather Card */}
      <div
        className={`relative overflow-hidden rounded-3xl border p-6 shadow-xl transition-all ${
          isDay
            ? 'bg-gradient-to-br from-sky-950/90 via-slate-900/95 to-indigo-950/90 border-sky-500/30'
            : 'bg-gradient-to-br from-slate-900 via-indigo-950/80 to-slate-950 border-indigo-500/30'
        }`}
      >
        {/* Decorative background glow */}
        <div
          className={` -right-12 -top-12 w-44 h-44 rounded-full blur-3xl pointer-events-none absolute ${
            isDay ? 'bg-amber-400/15' : 'bg-indigo-500/15'
          }`}
        />

        {/* Location Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Ubicación seleccionada</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
              {location.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {[location.admin1, location.country].filter(Boolean).join(', ')}
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isDay
                ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
                : 'bg-indigo-400/15 text-indigo-300 border-indigo-400/30'
            }`}
          >
            {isDay ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Día</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Noche</span>
              </>
            )}
          </div>
        </div>

        {/* Timestamp */}
        <p className="text-xs text-slate-400 capitalize mt-2">
          Pronóstico para: <strong className="text-slate-200">{formatTimeLabel(weather.time)}</strong>
        </p>

        {/* Temperature Hero */}
        <div className="mt-5 flex items-baseline justify-between gap-4 border-y border-slate-800/80 py-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-400 block mb-0.5">
              Sensación Térmica (Base de cálculo)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black tracking-tight text-white">
                {weather.apparent_temperature.toFixed(1)}°
              </span>
              <span className="text-sm font-semibold text-sky-400">C</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block">Temp. Real</span>
            <span className="text-2xl font-bold text-slate-200">
              {weather.temperature.toFixed(1)}°C
            </span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/90 p-3 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400">
              <CloudRain className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Prob. Lluvia</div>
              <div className="text-sm font-bold text-slate-100">
                {weather.precipitation_probability}%
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/90 p-3 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-400">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Precipitación</div>
              <div className="text-sm font-bold text-slate-100">
                {weather.precipitation.toFixed(1)} mm
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/90 p-3 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/15 text-teal-400">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Viento</div>
              <div className="text-sm font-bold text-slate-100">
                {weather.wind_speed.toFixed(1)} km/h
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/90 p-3 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-500/15 text-slate-300">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Nubosidad</div>
              <div className="text-sm font-bold text-slate-100">
                {weather.cloud_cover}%
              </div>
            </div>
          </div>
        </div>

        {/* UV Index bar */}
        <div className="mt-3 rounded-2xl bg-slate-900/70 border border-slate-800/90 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Thermometer className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Índice UV</div>
              <div className="text-sm font-bold text-slate-100">
                {weather.uv_index.toFixed(1)}
              </div>
            </div>
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${sunscreenInfo.bgClass} ${sunscreenInfo.colorClass} ${sunscreenInfo.borderClass}`}
          >
            {sunscreenInfo.badge}
          </span>
        </div>
      </div>

      {/* Sunscreen Alert Card */}
      <div
        className={`rounded-3xl border p-5 transition-all ${sunscreenInfo.bgClass} ${sunscreenInfo.borderClass}`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`p-2.5 rounded-2xl border shrink-0 ${sunscreenInfo.bgClass} ${sunscreenInfo.borderClass} ${sunscreenInfo.colorClass}`}
          >
            {sunscreen > 0 ? (
              <ShieldAlert className="w-6 h-6" />
            ) : (
              <ShieldCheck className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Protector Solar (Nivel {sunscreen}/3)
              </span>
            </div>
            <h3 className={`text-base font-bold mt-0.5 ${sunscreenInfo.colorClass}`}>
              {sunscreenInfo.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {sunscreenInfo.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
