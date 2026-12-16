import { ForecastResponse, WeatherSummary } from '../types/api';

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

export async function getRecommendation(
  weather: WeatherSummary
): Promise<ForecastResponse> {
  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}/recommendation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(weather),
    });
  } catch {
    throw new Error(
      `No se pudo conectar con el backend de QueMePongo (${getApiBaseUrl()}).`
    );
  }

  if (!res.ok) {
    let errMsg = 'No se pudo obtener la recomendación de vestimenta';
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
