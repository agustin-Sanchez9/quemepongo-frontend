import React from 'react';
import { Calendar, Clock, RotateCcw } from 'lucide-react';

interface DayHourSelectorProps {
  selectedDay: number;
  selectedHour: number | null;
  onSelectDay: (day: number) => void;
  onSelectHour: (hour: number | null) => void;
  currentForecastTime?: string;
}

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export const DayHourSelector: React.FC<DayHourSelectorProps> = ({
  selectedDay,
  selectedHour,
  onSelectDay,
  onSelectHour,
  currentForecastTime,
}) => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const label =
      i === 0
        ? 'Hoy'
        : i === 1
        ? 'Mañana'
        : `${WEEKDAYS[date.getDay()]} ${date.getDate()}`;
    const sublabel = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
    return { index: i, label, sublabel };
  });

  // Extract active hour from backend response time if selectedHour is null
  let effectiveHour = selectedHour;
  if (effectiveHour === null && currentForecastTime) {
    const parts = currentForecastTime.split('T');
    if (parts[1]) {
      const parsed = parseInt(parts[1].slice(0, 2), 10);
      if (!isNaN(parsed)) effectiveHour = parsed;
    }
  }

  const quickHours = [
    { label: 'Ahora (Auto)', value: null },
    { label: '08:00 Mañana', value: 8 },
    { label: '13:00 Mediodía', value: 13 },
    { label: '17:00 Tarde', value: 17 },
    { label: '21:00 Noche', value: 21 },
  ];

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-slate-800/90 p-4 sm:p-5 backdrop-blur-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Days Selector (0 to 6) */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              Día del pronóstico (0 a 6)
            </span>
            {(selectedDay !== 0 || selectedHour !== null) && (
              <button
                type="button"
                onClick={() => {
                  onSelectDay(0);
                  onSelectHour(null);
                }}
                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Volver a clima actual
              </button>
            )}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {days.map((d) => {
              const active = selectedDay === d.index;
              return (
                <button
                  key={d.index}
                  type="button"
                  onClick={() => onSelectDay(d.index)}
                  className={`py-2 px-1.5 rounded-xl text-center transition cursor-pointer border ${
                    active
                      ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold shadow-md shadow-sky-500/20'
                      : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border-slate-700/50'
                  }`}
                >
                  <div className="text-xs truncate">{d.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      active ? 'text-slate-900 font-medium' : 'text-slate-400'
                    }`}
                  >
                    {d.sublabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hour Selector (0 to 23) */}
        <div className="lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3.5 lg:pt-0 lg:pl-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              Horario de salida
            </span>
            <span className="text-xs font-semibold text-sky-300 bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 rounded-md">
              {selectedHour === null
                ? `Hora actual (${
                    effectiveHour !== null
                      ? `${String(effectiveHour).padStart(2, '0')}:00`
                      : 'Auto'
                  })`
                : `${String(selectedHour).padStart(2, '0')}:00 hs`}
            </span>
          </div>

          {/* Slider 0-23 */}
          <div className="mb-2.5">
            <input
              type="range"
              min={0}
              max={23}
              step={1}
              value={effectiveHour ?? 12}
              onChange={(e) => onSelectHour(parseInt(e.target.value, 10))}
              className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>

          {/* Quick hour pills */}
          <div className="flex flex-wrap gap-1">
            {quickHours.map((qh) => {
              const isSelected = selectedHour === qh.value;
              return (
                <button
                  key={qh.label}
                  type="button"
                  onClick={() => onSelectHour(qh.value)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                      : 'bg-slate-800/70 hover:bg-slate-800 text-slate-400 border border-slate-700/40'
                  }`}
                >
                  {qh.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
