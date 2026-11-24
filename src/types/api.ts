export interface LocationItem {
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface WeatherSummary {
  time: string;
  temperature: number;
  apparent_temperature: number;
  precipitation_probability: number;
  precipitation: number;
  wind_speed: number;
  cloud_cover: number;
  uv_index: number;
  is_day: number; // 1 = day, 0 = night
}

export interface ForecastResponse {
  sunscreen: number; // 0=no, 1=+60min sol, 2=+30min sol, 3=+10min sol
  glasses: number;   // 0=no, 1=si
  umbrella: number;  // 0=no, 1=si
  hat: number;       // 0=no, 1=si
  jacket: number;    // 0=no, 1=si
  hoodie: number;    // 0=no, 1=si
  tshirt: number;    // 0=musculosa, 1=manga corta, 2=manga larga
  pants: number;     // 0=corto, 1=largo
  footwear: number;  // 0=ojotas, 1=zapatillas, 2=botas
  weather_summary: WeatherSummary;
}

export interface ClothingCardItem {
  id: string;
  category: 'Cabeza y Ojos' | 'Torso Base' | 'Abrigo' | 'Piernas' | 'Calzado' | 'Accesorios';
  name: string;
  subtitle: string;
  reason: string;
  png: string;
  recommended: boolean;
  priority: 'essential' | 'layer' | 'accessory';
}
