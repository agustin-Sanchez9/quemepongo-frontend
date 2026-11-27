import { ForecastResponse, LocationItem } from '../types/api';

const DEFAULT_API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export function getApiBaseUrl(): string {
  const saved = localStorage.getItem('qmp_api_url');
  return (saved ? saved : DEFAULT_API_URL).trim().replace(/\/+$/, '');
}

export function setApiBaseUrl(url: string): void {
  if (!url.trim()) {
    localStorage.removeItem('qmp_api_url');
  } else {
    localStorage.setItem('qmp_api_url', url.trim().replace(/\/+$/, ''));
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${getApiBaseUrl()}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === 'ok';
  } catch {
    return false;
  }
}

export async function searchLocations(query: string): Promise<LocationItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const res = await fetch(
    `${getApiBaseUrl()}/locations?q=${encodeURIComponent(q)}`
  );

  if (!res.ok) {
    let errMsg = 'No se pudieron obtener las ubicaciones';
    try {
      const errData = await res.json();
      if (errData?.error) errMsg = errData.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  return res.json();
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<LocationItem | null> {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    });
    const res = await fetch(
      `${getApiBaseUrl()}/locations/reverse?${params.toString()}`
    );
    if (!res.ok) return null;
    const data: LocationItem = await res.json();
    if (!data?.name) return null;
    return data;
  } catch {
    return null;
  }
}

export interface FetchForecastParams {
  latitude: number;
  longitude: number;
  day?: number;
  hour?: number | null;
}

export async function fetchForecast({
  latitude,
  longitude,
  day = 0,
  hour = null,
}: FetchForecastParams): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    day: day.toString(),
  });

  if (hour !== null && hour !== undefined) {
    params.set('hour', hour.toString());
  }

  const res = await fetch(`${getApiBaseUrl()}/forecast?${params.toString()}`);

  if (!res.ok) {
    let errMsg = 'No se pudo obtener el pronóstico y recomendación';
    try {
      const errData = await res.json();
      if (errData?.error) errMsg = errData.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  return res.json();
}
