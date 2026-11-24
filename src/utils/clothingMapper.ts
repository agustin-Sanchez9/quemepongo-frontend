import { ClothingCardItem, ForecastResponse } from '../types/api';

export interface SunscreenInfo {
  level: number;
  badge: string;
  title: string;
  description: string;
  colorClass: string;
  borderClass: string;
  bgClass: string;
}

export function getSunscreenInfo(sunscreen: number, uvIndex: number): SunscreenInfo {
  switch (sunscreen) {
    case 1:
      return {
        level: 1,
        badge: 'UV Moderado / Alto',
        title: 'Protector solar si estás +60 min al sol',
        description: `Índice UV de ${uvIndex.toFixed(1)}. Se recomienda aplicar factor de protección solar si vas a estar más de 1 hora expuesto al sol.`,
        colorClass: 'text-amber-300',
        borderClass: 'border-amber-500/40',
        bgClass: 'bg-amber-500/10',
      };
    case 2:
      return {
        level: 2,
        badge: 'UV Muy Alto',
        title: 'Protector solar si estás +30 min al sol',
        description: `Índice UV de ${uvIndex.toFixed(1)}. Radiación intensa: aplicá protector solar FPS 30+ si vas a estar más de 30 minutos al aire libre.`,
        colorClass: 'text-orange-300',
        borderClass: 'border-orange-500/40',
        bgClass: 'bg-orange-500/15',
      };
    case 3:
      return {
        level: 3,
        badge: 'UV Extremo',
        title: 'Protector solar obligatorio (+10 min al sol)',
        description: `Índice UV extremo (${uvIndex.toFixed(1)}). Aplicá protector solar FPS 50+ incluso para exposiciones mayores a 10 minutos.`,
        colorClass: 'text-rose-300',
        borderClass: 'border-rose-500/50',
        bgClass: 'bg-rose-500/15',
      };
    default:
      return {
        level: 0,
        badge: 'UV Bajo',
        title: 'No es necesario usar protector solar',
        description: `Índice UV bajo (${uvIndex.toFixed(1)}). No se requiere protección solar especial en este horario.`,
        colorClass: 'text-emerald-300',
        borderClass: 'border-emerald-500/30',
        bgClass: 'bg-emerald-500/10',
      };
  }
}

/**
 * Construye la lista de prendas recomendadas y opcionalmente todas las alternativas
 * usando los 13 PNGs del repositorio.
 */
export function buildOutfitItems(data: ForecastResponse): {
  recommended: ClothingCardItem[];
  notNeeded: ClothingCardItem[];
} {
  const w = data.weather_summary;
  const temp = w.apparent_temperature;

  // 1. Remera / Torso base (tshirt: 0=musculosa, 1=corta, 2=larga)
  const tshirtItem: ClothingCardItem =
    data.tshirt === 0
      ? {
          id: 'tshirt-tank',
          category: 'Torso Base',
          name: 'Musculosa',
          subtitle: 'Prenda base fresca',
          reason: `Sensación térmica elevada (${temp.toFixed(1)}°C ≥ 30°C)`,
          png: '/pngs/tank-top.png',
          recommended: true,
          priority: 'essential',
        }
      : data.tshirt === 1
      ? {
          id: 'tshirt-short',
          category: 'Torso Base',
          name: 'Remera Manga Corta',
          subtitle: 'Prenda base versátil',
          reason: `Sensación térmica templada (${temp.toFixed(1)}°C entre 10°C y 30°C)`,
          png: '/pngs/t-shirt.png',
          recommended: true,
          priority: 'essential',
        }
      : {
          id: 'tshirt-long',
          category: 'Torso Base',
          name: 'Remera Manga Larga',
          subtitle: 'Primera capa térmica',
          reason: `Sensación térmica fría (${temp.toFixed(1)}°C < 10°C)`,
          png: '/pngs/long-sleeves.png',
          recommended: true,
          priority: 'essential',
        };

  // 2. Pantalón (pants: 0=corto, 1=largo)
  const pantsItem: ClothingCardItem =
    data.pants === 0
      ? {
          id: 'pants-shorts',
          category: 'Piernas',
          name: 'Pantalón Corto / Short',
          subtitle: 'Comodidad para el calor',
          reason: `Sensación térmica cálida (${temp.toFixed(1)}°C ≥ 25°C)`,
          png: '/pngs/shorts.png',
          recommended: true,
          priority: 'essential',
        }
      : {
          id: 'pants-jeans',
          category: 'Piernas',
          name: 'Pantalón Largo / Jeans',
          subtitle: 'Cobertura para piernas',
          reason: `Sensación térmica menor a 25°C (${temp.toFixed(1)}°C)`,
          png: '/pngs/jeans.png',
          recommended: true,
          priority: 'essential',
        };

  // 3. Calzado (footwear: 0=ojotas, 1=zapatillas, 2=botas)
  const footwearItem: ClothingCardItem =
    data.footwear === 2
      ? {
          id: 'footwear-boot',
          category: 'Calzado',
          name: 'Botas Impermeables',
          subtitle: 'Protección contra lluvia intensa',
          reason: `Precipitación abundante (${w.precipitation.toFixed(1)} mm > 7 mm)`,
          png: '/pngs/boot.png',
          recommended: true,
          priority: 'essential',
        }
      : data.footwear === 0
      ? {
          id: 'footwear-slipper',
          category: 'Calzado',
          name: 'Calzado Abierto / Ojotas',
          subtitle: 'Fresco y ventilado',
          reason: `Mucho calor (${temp.toFixed(1)}°C > 30°C) y baja prob. de lluvia (${w.precipitation_probability}%)`,
          png: '/pngs/slipper.png',
          recommended: true,
          priority: 'essential',
        }
      : {
          id: 'footwear-sneakers',
          category: 'Calzado',
          name: 'Zapatillas Cerradas',
          subtitle: 'Calzado todo terreno',
          reason: 'Ideales para la temperatura y condiciones actuales',
          png: '/pngs/running-shoe.png',
          recommended: true,
          priority: 'essential',
        };

  // 4. Buzo (hoodie: 0 | 1)
  const hoodieItem: ClothingCardItem = {
    id: 'hoodie',
    category: 'Abrigo',
    name: 'Buzo / Hoodie',
    subtitle: 'Capa media de abrigo',
    reason:
      data.hoodie === 1
        ? temp <= 23
          ? `Sensación térmica fresca (${temp.toFixed(1)}°C ≤ 23°C)`
          : `Viento fuerte (${w.wind_speed.toFixed(0)} km/h) con ${temp.toFixed(1)}°C`
        : `No hace falta abrigo medio (${temp.toFixed(1)}°C)`,
    png: '/pngs/hoodie.png',
    recommended: data.hoodie === 1,
    priority: 'layer',
  };

  // 5. Campera (jacket: 0 | 1)
  let jacketReason = `No se requiere campera (${temp.toFixed(1)}°C)`;
  if (data.jacket === 1) {
    if (temp <= 10) {
      jacketReason = `Frío intenso (${temp.toFixed(1)}°C ≤ 10°C)`;
    } else if (data.umbrella === 1 && temp <= 20) {
      jacketReason = `Lluvia intensa con clima fresco (${temp.toFixed(1)}°C ≤ 20°C)`;
    } else if (w.wind_speed > 20 && temp <= 20) {
      jacketReason = `Viento fuerte (${w.wind_speed.toFixed(0)} km/h) y ${temp.toFixed(1)}°C`;
    } else {
      jacketReason = 'Protección exterior recomendada';
    }
  }

  const jacketItem: ClothingCardItem = {
    id: 'jacket',
    category: 'Abrigo',
    name: 'Campera',
    subtitle: 'Capa exterior protectora',
    reason: jacketReason,
    png: '/pngs/jacket.png',
    recommended: data.jacket === 1,
    priority: 'layer',
  };

  // 6. Gorro (hat: 0 | 1)
  const hatItem: ClothingCardItem = {
    id: 'hat',
    category: 'Cabeza y Ojos',
    name: 'Gorra / Sombrero',
    subtitle: 'Protección solar directa',
    reason:
      data.hat === 1
        ? `Cielo despejado (${w.cloud_cover}% nubosidad) durante el día`
        : w.is_day === 0
        ? 'Es de noche, no necesitas gorra para el sol'
        : `Nubosidad del ${w.cloud_cover}% (> 20%)`,
    png: '/pngs/hat.png',
    recommended: data.hat === 1,
    priority: 'accessory',
  };

  // 7. Anteojos de sol (glasses: 0 | 1)
  const glassesItem: ClothingCardItem = {
    id: 'glasses',
    category: 'Cabeza y Ojos',
    name: 'Anteojos de Sol',
    subtitle: 'Confort visual y filtro UV',
    reason:
      data.glasses === 1
        ? `Día soleado con baja nubosidad (${w.cloud_cover}%)`
        : w.is_day === 0
        ? 'Horario nocturno'
        : `Cielo con ${w.cloud_cover}% de nubes`,
    png: '/pngs/sun-glasses.png',
    recommended: data.glasses === 1,
    priority: 'accessory',
  };

  // 8. Paraguas (umbrella: 0 | 1)
  const umbrellaItem: ClothingCardItem = {
    id: 'umbrella',
    category: 'Accesorios',
    name: 'Paraguas',
    subtitle: 'Protección contra lluvias',
    reason:
      data.umbrella === 1
        ? `Alta probabilidad (${w.precipitation_probability}%) y ${w.precipitation.toFixed(1)} mm de lluvia`
        : `Sin lluvias fuertes previstas (${w.precipitation_probability}% prob., ${w.precipitation.toFixed(1)} mm)`,
    png: '/pngs/umbrella.png',
    recommended: data.umbrella === 1,
    priority: 'accessory',
  };

  const allEvaluated = [
    tshirtItem,
    hoodieItem,
    jacketItem,
    pantsItem,
    footwearItem,
    hatItem,
    glassesItem,
    umbrellaItem,
  ];

  return {
    recommended: allEvaluated.filter((item) => item.recommended),
    notNeeded: allEvaluated.filter((item) => !item.recommended),
  };
}

export const ALL_CATALOG_PNGS = [
  {
    name: 'Musculosa',
    png: '/pngs/tank-top.png',
    rule: 'Sensación térmica ≥ 30°C',
    field: 'tshirt = 0',
  },
  {
    name: 'Remera Manga Corta',
    png: '/pngs/t-shirt.png',
    rule: '10°C ≤ Sensación térmica < 30°C',
    field: 'tshirt = 1',
  },
  {
    name: 'Remera Manga Larga',
    png: '/pngs/long-sleeves.png',
    rule: 'Sensación térmica < 10°C',
    field: 'tshirt = 2',
  },
  {
    name: 'Buzo / Hoodie',
    png: '/pngs/hoodie.png',
    rule: 'Sensación ≤ 23°C, o viento > 20 km/h con sensación ≤ 25°C',
    field: 'hoodie = 1',
  },
  {
    name: 'Campera',
    png: '/pngs/jacket.png',
    rule: 'Sensación ≤ 10°C, o (paraguas y ≤ 20°C), o (viento > 20 km/h y ≤ 20°C)',
    field: 'jacket = 1',
  },
  {
    name: 'Pantalón Corto',
    png: '/pngs/shorts.png',
    rule: 'Sensación térmica ≥ 25°C',
    field: 'pants = 0',
  },
  {
    name: 'Pantalón Largo',
    png: '/pngs/jeans.png',
    rule: 'Sensación térmica < 25°C',
    field: 'pants = 1',
  },
  {
    name: 'Calzado Abierto / Ojotas',
    png: '/pngs/slipper.png',
    rule: 'Lluvia ≤ 7 mm, sensación > 30°C y prob. lluvia < 20%',
    field: 'footwear = 0',
  },
  {
    name: 'Zapatillas',
    png: '/pngs/running-shoe.png',
    rule: 'Calzado estándar cuando no aplican botas ni ojotas',
    field: 'footwear = 1',
  },
  {
    name: 'Botas',
    png: '/pngs/boot.png',
    rule: 'Precipitación > 7 mm',
    field: 'footwear = 2',
  },
  {
    name: 'Gorra',
    png: '/pngs/hat.png',
    rule: 'Es de día (is_day = 1) y nubosidad ≤ 20%',
    field: 'hat = 1',
  },
  {
    name: 'Anteojos de Sol',
    png: '/pngs/sun-glasses.png',
    rule: 'Es de día (is_day = 1) y nubosidad ≤ 20%',
    field: 'glasses = 1',
  },
  {
    name: 'Paraguas',
    png: '/pngs/umbrella.png',
    rule: 'Probabilidad de lluvia ≥ 70% y precipitación > 4 mm',
    field: 'umbrella = 1',
  },
];
