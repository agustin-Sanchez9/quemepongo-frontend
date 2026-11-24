import React, { useState } from 'react';
import { CheckCircle2, XCircle, Layers, Info, Eye } from 'lucide-react';
import { ForecastResponse } from '../types/api';
import { ALL_CATALOG_PNGS, buildOutfitItems } from '../utils/clothingMapper';

interface OutfitRecommendationProps {
  forecast: ForecastResponse;
}

export const OutfitRecommendation: React.FC<OutfitRecommendationProps> = ({
  forecast,
}) => {
  const [showNotNeeded, setShowNotNeeded] = useState(true);
  const [showCatalogModal, setShowCatalogModal] = useState(false);

  const { recommended, notNeeded } = buildOutfitItems(forecast);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/70 border border-slate-800/90 rounded-2xl p-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Outfit Recomendado ({recommended.length} prendas)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
            ¿Qué ponerte para este clima?
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotNeeded((prev) => !prev)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition cursor-pointer flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            <span>{showNotNeeded ? 'Ocultar descartadas' : 'Ver descartadas'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCatalogModal(true)}
            className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-xs font-medium text-sky-300 border border-sky-500/30 transition cursor-pointer flex items-center gap-1.5"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Reglas y 13 Prendas</span>
          </button>
        </div>
      </div>

      {/* Recommended Clothing Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {recommended.map((item) => (
          <div
            key={item.id}
            className="group relative rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-900/50 border border-slate-800 hover:border-sky-500/50 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/5 flex flex-col justify-between"
          >
            {/* Category Badge */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                {item.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Sí, usar
              </span>
            </div>

            {/* PNG Showcase Container */}
            <div className="my-2 flex items-center justify-center">
              <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-sky-100 via-white to-slate-200 p-4 shadow-inner flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <img
                  src={item.png}
                  alt={item.name}
                  className="w-full h-full object-contain drop-shadow-sm"
                />
              </div>
            </div>

            {/* Item Info */}
            <div className="mt-3 text-center">
              <h3 className="text-base font-extrabold text-white">
                {item.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{item.subtitle}</p>
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-300 bg-slate-950/50 rounded-xl px-3 py-2">
                {item.reason}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Not Needed / Discarded Items Section */}
      {showNotNeeded && notNeeded.length > 0 && (
        <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-5">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-slate-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              No necesarios para este horario ({notNeeded.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {notNeeded.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/70 opacity-75 hover:opacity-100 transition"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-200/90 p-2 shrink-0 flex items-center justify-center">
                  <img
                    src={item.png}
                    alt={item.name}
                    className="w-full h-full object-contain grayscale"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-300 truncate">
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                    {item.reason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: All 13 PNGs & Logic Rules */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Catálogo Completo de Prendas y Reglas del Backend
                  </h3>
                  <p className="text-xs text-slate-400">
                    Las 13 prendas en /pngs y sus condiciones meteorológicas exactas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ALL_CATALOG_PNGS.map((entry) => {
                const isCurrentlyActive = recommended.some(
                  (r) => r.png === entry.png
                );
                return (
                  <div
                    key={entry.png}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl border ${
                      isCurrentlyActive
                        ? 'bg-sky-500/10 border-sky-500/40'
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-xl bg-white p-2 shrink-0 flex items-center justify-center shadow">
                      <img
                        src={entry.png}
                        alt={entry.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-bold text-white truncate">
                          {entry.name}
                        </h4>
                        {isCurrentlyActive && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Activo
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-sky-400 block">
                        {entry.field}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-1 leading-tight">
                        {entry.rule}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
