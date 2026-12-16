import { LocationItem, WeatherSummary } from '../types/api';

// Open-Meteo se consulta directamente desde el navegador: el límite de uso es por IP,
// así que cada usuario consume su propio cupo en lugar de compartir la IP del backend.
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const HOURLY_FIELDS = [
  'precipitation_probability',
  'precipitation',
  'temperature_2m',
  'apparent_temperature',
  'cloud_cover',
  'wind_speed_10m',
  'uv_index',
  'is_day',
].join(',');

const REQUEST_TIMEOUT_MS = 10000;
// El pronóstico horario no cambia de un minuto a otro: se reutiliza al cambiar día u hora.
const FORECAST_CACHE_TTL_MS = 10 * 60 * 1000;

interface OpenMeteoHourly {
  time: string[];
  precipitation_probability: (number | null)[];
  precipitation: (number | null)[];
  temperature_2m: (number | null)[];
  apparent_temperature: (number | null)[];
  cloud_cover: (number | null)[];
  wind_speed_10m: (number | null)[];
  uv_index: (number | null)[];
  is_day: (number | null)[];
}

interface OpenMeteoForecast {
  utc_offset_seconds: number;
  hourly: OpenMeteoHourly;
}

interface OpenMeteoGeocodingResult {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

async function fetchJson<T>(url: string, errorMessage: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch {
    throw new Error(`${errorMessage}: no se pudo conectar con Open-Meteo.`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    let reason = '';
    try {
      const data = await res.json();
      if (data?.reason) reason = `: ${data.reason}`;
    } catch {
      // ignore json parse error
    }
    if (res.status === 429) {
      throw new Error(`${errorMessage}: se alcanzó el límite de consultas de Open-Meteo. Probá de nuevo en unos minutos.`);
    }
    throw new Error(`${errorMessage} (Open-Meteo ${res.status}${reason})`);
  }

  return res.json() as Promise<T>;
}

export async function searchLocations(query: string): Promise<LocationItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const params = new URLSearchParams({
    name: q,
    count: '5',
    language: 'es',
    format: 'json',
  });

  const data = await fetchJson<{ results?: OpenMeteoGeocodingResult[] }>(
    `${GEOCODING_URL}?${params.toString()}`,
    'No se pudieron obtener las ubicaciones'
  );

  return (data.results ?? []).map((r) => ({
    name: r.name,
    admin1: r.admin1 ?? '',
    country: r.country ?? '',
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

const forecastCache = new Map<string, { data: OpenMeteoForecast; fetchedAt: number }>();

async function fetchForecast(latitude: number, longitude: number): Promise<OpenMeteoForecast> {
  const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  const cached = forecastCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < FORECAST_CACHE_TTL_MS) {
    return cached.data;
  }

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    hourly: HOURLY_FIELDS,
    timezone: 'auto',
    forecast_days: '7',
  });

  const data = await fetchJson<OpenMeteoForecast>(
    `${FORECAST_URL}?${params.toString()}`,
    'No se pudo obtener el pronóstico'
  );
  forecastCache.set(key, { data, fetchedAt: Date.now() });
  return data;
}

export function clearForecastCache(): void {
  forecastCache.clear();
}

export interface FetchHourlyWeatherParams {
  latitude: number;
  longitude: number;
  day?: number; // 0 = hoy ... 6
  hour?: number | null; // 0..23; null = hora actual en la zona horaria del lugar
}

/**
 * Obtiene el clima de una hora puntual (día relativo + hora local del lugar).
 */
export async function fetchHourlyWeather({
  latitude,
  longitude,
  day = 0,
  hour = null,
}: FetchHourlyWeatherParams): Promise<WeatherSummary> {
  const forecast = await fetchForecast(latitude, longitude);
  const h = forecast.hourly;

  let effectiveHour = hour;
  if (effectiveHour === null || effectiveHour === undefined) {
    // Hora actual en la zona horaria de la ubicación consultada.
    const localNow = new Date(Date.now() + forecast.utc_offset_seconds * 1000);
    effectiveHour = localNow.getUTCHours();
  }

  const index = 24 * day + effectiveHour;
  if (index < 0 || index >= (h?.time?.length ?? 0)) {
    throw new Error('El día y hora solicitados están fuera del rango del pronóstico.');
  }

  const temperature = h.temperature_2m[index];
  const apparentTemperature = h.apparent_temperature[index];
  if (apparentTemperature === null || apparentTemperature === undefined) {
    throw new Error('Open-Meteo no tiene datos para el día y hora solicitados.');
  }

  return {
    time: h.time[index],
    temperature: temperature ?? apparentTemperature,
    apparent_temperature: apparentTemperature,
    precipitation_probability: h.precipitation_probability[index] ?? 0,
    precipitation: h.precipitation[index] ?? 0,
    wind_speed: h.wind_speed_10m[index] ?? 0,
    cloud_cover: h.cloud_cover[index] ?? 0,
    uv_index: h.uv_index[index] ?? 0,
    is_day: h.is_day[index] ?? 0,
  };
}
