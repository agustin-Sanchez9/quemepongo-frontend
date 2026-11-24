import React, { useEffect, useState, useCallback } from 'react';
import {
  Shirt,
  RefreshCw,
  AlertTriangle,
  Settings,
  Check,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ForecastResponse, LocationItem } from './types/api';
import {
  checkBackendHealth,
  fetchForecast,
  getApiBaseUrl,
  setApiBaseUrl,
} from './services/api';
import { LocationSearch } from './components/LocationSearch';
import { DayHourSelector } from './components/DayHourSelector';
import { WeatherSummaryPanel } from './components/WeatherSummaryPanel';
import { OutfitRecommendation } from './components/OutfitRecommendation';

const DEFAULT_LOCATION: LocationItem = {
  name: 'Buenos Aires',
  admin1: 'Ciudad Autónoma de Buenos Aires',
  country: 'Argentina',
  latitude: -34.61315,
  longitude: -58.37723,
};

export function App() {
  const [selectedLocation, setSelectedLocation] = useState<LocationItem>(() => {
    try {
      const saved = localStorage.getItem('qmp_last_location');
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [backendHealthy, setBackendHealthy] = useState<boolean | null>(null);

  // API URL settings modal state
  const [showSettings, setShowSettings] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());

  const loadForecast = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [isOk, data] = await Promise.all([
        checkBackendHealth(),
        fetchForecast({
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
          day: selectedDay,
          hour: selectedHour,
        }),
      ]);
      setBackendHealthy(isOk);
      setForecast(data);
    } catch (err) {
      const healthy = await checkBackendHealth();
      setBackendHealthy(healthy);
      setError(
        err instanceof Error
          ? err.message
          : 'Error de conexión con el servidor backend.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedLocation, selectedDay, selectedHour]);

  useEffect(() => {
    loadForecast();
  }, [loadForecast]);

  const handleSelectLocation = (loc: LocationItem) => {
    setSelectedLocation(loc);
    try {
      localStorage.setItem('qmp_last_location', JSON.stringify(loc));
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveApiUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setApiBaseUrl(apiUrlInput);
    setShowSettings(false);
    loadForecast();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Ambient Glow */}
      <div className="fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-sky-500/10 via-indigo-500/5 to-transparent pointer-events-none -z-10" />

      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Brand Logo + Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 p-2 shadow-lg shadow-sky-500/20 flex items-center justify-center">
                  <Shirt className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-black tracking-tight text-white">
                      ¿Qué Me Pongo?
                    </h1>
                    <span
                      title={
                        backendHealthy
                          ? `Conectado a ${getApiBaseUrl()}`
                          : `Sin conexión con ${getApiBaseUrl()}`
                      }
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        backendHealthy === true
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : backendHealthy === false
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {backendHealthy ? (
                        <>
                          <Wifi className="w-2.5 h-2.5" />
                          <span>API Online</span>
                        </>
                      ) : (
                        <>
                          <WifiOff className="w-2.5 h-2.5" />
                          <span>API Offline</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Asistente inteligente de vestimenta según el pronóstico meteorológico
                  </p>
                </div>
              </div>

              {/* Mobile Settings & Refresh */}
              <div className="flex md:hidden items-center gap-1.5">
                <button
                  type="button"
                  onClick={loadForecast}
                  disabled={isLoading}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                  title="Actualizar pronóstico"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isLoading ? 'animate-spin text-sky-400' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setApiUrlInput(getApiBaseUrl());
                    setShowSettings((s) => !s);
                  }}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                  title="Configurar URL del Backend"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex-1 max-w-2xl">
              <LocationSearch
                selectedLocation={selectedLocation}
                onSelectLocation={handleSelectLocation}
              />
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={loadForecast}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition cursor-pointer disabled:opacity-50"
                title="Recargar datos del backend"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`}
                />
                <span>Actualizar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setApiUrlInput(getApiBaseUrl());
                  setShowSettings((s) => !s);
                }}
                className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                title="Configurar endpoint del Backend"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible Backend URL Configuration */}
          {showSettings && (
            <form
              onSubmit={handleSaveApiUrl}
              className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 text-xs"
            >
              <div className="flex items-center gap-2 text-slate-300">
                <Settings className="w-4 h-4 text-sky-400 shrink-0" />
                <span>URL del servidor Backend (Go / Fiber):</span>
              </div>
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <input
                  type="url"
                  value={apiUrlInput}
                  onChange={(e) => setApiUrlInput(e.target.value)}
                  placeholder="http://localhost:3000"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 font-mono text-xs focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Guardar
                </button>
              </div>
            </form>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Day & Hour Selector */}
        <DayHourSelector
          selectedDay={selectedDay}
          selectedHour={selectedHour}
          onSelectDay={setSelectedDay}
          onSelectHour={setSelectedHour}
          currentForecastTime={forecast?.weather_summary?.time}
        />

        {/* Error State */}
        {error && (
          <div className="rounded-3xl bg-rose-500/10 border border-rose-500/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-rose-200">
                  No se pudo conectar con el backend de QueMePongo
                </h3>
                <p className="text-xs text-rose-300/90 mt-1">{error}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Asegurate de que el servidor Go esté corriendo en{' '}
                  <code className="text-sky-300 font-mono">{getApiBaseUrl()}</code>{' '}
                  (<code className="font-mono">go run main.go</code> en{' '}
                  <code className="font-mono">quemepongo-backend</code>).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={loadForecast}
              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0"
            >
              Reintentar ahora
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && !forecast && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-4 space-y-4">
              <div className="h-96 rounded-3xl bg-slate-900/80 border border-slate-800" />
              <div className="h-28 rounded-3xl bg-slate-900/80 border border-slate-800" />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="h-20 rounded-2xl bg-slate-900/80 border border-slate-800" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="h-64 rounded-3xl bg-slate-900/80 border border-slate-800" />
                <div className="h-64 rounded-3xl bg-slate-900/80 border border-slate-800" />
                <div className="h-64 rounded-3xl bg-slate-900/80 border border-slate-800" />
              </div>
            </div>
          </div>
        )}

        {/* Active Forecast & Outfit Display */}
        {forecast && (
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-6 transition-opacity duration-200 ${
              isLoading ? 'opacity-60 pointer-events-none' : 'opacity-100'
            }`}
          >
            {/* Left Column: Weather Context & Sunscreen */}
            <div className="lg:col-span-4">
              <WeatherSummaryPanel
                location={selectedLocation}
                weather={forecast.weather_summary}
                sunscreen={forecast.sunscreen}
              />
            </div>

            {/* Right Column: Outfit PNG Cards */}
            <div className="lg:col-span-8">
              <OutfitRecommendation forecast={forecast} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>¿Qué Me Pongo?</strong> — Recomendador inteligente de vestimenta
          </span>
          <span>
            Datos meteorológicos vía{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 hover:underline"
            >
              Open-Meteo API
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
