# ¿Qué Me Pongo? — Frontend (`quemepongo-frontend`)

Aplicación web frontend para **QueMePongo**, un recomendador inteligente de vestimenta basado en el pronóstico meteorológico por ubicación, día y horario. El pronóstico y la búsqueda de ubicaciones se obtienen **directamente desde [Open-Meteo](https://open-meteo.com/) en el navegador**, y la recomendación de vestimenta la calcula la API REST en Go + Fiber (`quemepongo-backend`) mediante `POST /recommendation`.

> Open-Meteo limita las consultas por IP. Al llamarla desde el navegador, cada usuario usa su propio cupo y la app no se ve afectada por la IP compartida del hosting del backend.

---

## Características principales

- **Buscador de Ubicaciones con Autocompletado (Open-Meteo Geocoding API)**:
  - Búsqueda con *debounce* (mínimo 2 caracteres).
  - Botón **"Usar mi ubicación"** mediante geolocalización GPS del navegador (`navigator.geolocation`).
  - Accesos rápidos a ciudades principales (Buenos Aires, Mar del Plata, Córdoba, Bariloche, Mendoza, Ushuaia).
- **Selector de Día (`0` a `6`) y Horario (`0` a `23`)**:
  - Permite consultar el clima y el outfit recomendado en el momento actual (modo automático en la zona horaria del destino) o planificar para cualquier día y hora de los próximos 7 días.
  - El pronóstico de cada ubicación se guarda en memoria 10 minutos, así cambiar de día u hora no vuelve a consultar Open-Meteo (el botón **Actualizar** fuerza una consulta nueva).
- **Visualización de Prendas Recomendadas con los 13 PNGs (`/pngs`)**:
  - Muestra tarjetas visuales con la prenda exacta recomendada por el backend, su categoría y la justificación climática.
  - Incluye vista de prendas descartadas/no necesarias para ese horario y un catálogo interactivo con las 13 prendas y sus reglas lógicas.
- **Panel Meteorológico (`weather_summary`) y Alerta de Protector Solar (`sunscreen`)**:
  - Sensación térmica (`apparent_temperature`, base de cálculo de todas las reglas del backend), temperatura real, probabilidad y milímetros de precipitación, viento, nubosidad, índice UV e indicador Día/Noche (`is_day`).
  - Alerta visual por niveles de protector solar (`0`, `1` +60 min, `2` +30 min, `3` +10 min al sol).
- **Indicador de Estado del Backend (`GET /health`)**:
  - Verifica si la API está activa y permite configurar la URL del backend desde la interfaz si corre en otro puerto o servidor.

---

## Mapeo de Iconos (`/pngs`) con el Backend (`POST /recommendation`)

| Campo Backend | Valor | Prenda Recomendada | Archivo PNG |
| :--- | :---: | :--- | :--- |
| `tshirt` | `0` | Musculosa | `tank-top.png` |
| `tshirt` | `1` | Remera Manga Corta | `t-shirt.png` |
| `tshirt` | `2` | Remera Manga Larga | `long-sleeves.png` |
| `hoodie` | `1` | Buzo / Hoodie | `hoodie.png` |
| `jacket` | `1` | Campera | `jacket.png` |
| `pants` | `0` | Pantalón Corto / Short | `shorts.png` |
| `pants` | `1` | Pantalón Largo / Jeans | `jeans.png` |
| `footwear` | `0` | Calzado Abierto / Ojotas | `slipper.png` |
| `footwear` | `1` | Zapatillas | `running-shoe.png` |
| `footwear` | `2` | Botas | `boot.png` |
| `hat` | `1` | Gorra / Sombrero | `hat.png` |
| `glasses` | `1` | Anteojos de Sol | `sun-glasses.png` |
| `umbrella` | `1` | Paraguas | `umbrella.png` |

---

## Tecnologías utilizadas

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4**
- **Lucide React** (iconografía complementaria meteorológica y de UI)

---

## Requisitos y Ejecución Local

1. **Iniciar el Backend (`quemepongo-backend`)**:
   ```bash
   cd ../quemepongo-backend
   go run main.go
   # El servidor iniciará por defecto en http://localhost:3000
   ```

2. **Instalar dependencias e iniciar el Frontend**:
   ```bash
   npm install
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:5173`.

3. **Compilar para producción**:
   ```bash
   npm run build
   npm run preview
   ```

---

## Ejecución con Docker Compose (Frontend + Backend juntos)

Este repositorio incluye un `docker-compose.yml` que compila y levanta tanto **`quemepongo-backend`** (desde `../quemepongo-backend`) como **`quemepongo-frontend`**:

```bash
docker compose up --build
```

- **Frontend (Nginx + React)**: `http://localhost:5173`
- **Backend (Go + Fiber)**: `http://localhost:3000` (con *healthcheck* automático en `/health`)

Para detener los contenedores:
```bash
docker compose down
```

### Ejecución individual del contenedor Frontend

```bash
docker build -t quemepongo-frontend --build-arg VITE_API_URL=http://localhost:3000 .
docker run -p 5173:80 quemepongo-frontend
```
