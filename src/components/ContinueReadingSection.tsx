import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  FileText,
  Image as ImageIcon,
  ArrowRight,
  Trash2,
  X,
  Clock,
} from 'lucide-react';
import { TabKey } from '../types';
import { SearchAction } from '../utils/studioSearch';
import {
  RecentReadItem,
  getRecentReads,
  removeRecentRead,
  clearRecentReads,
  subscribeReadingHistory,
  formatRelativeReadTime,
} from '../utils/readingHistory';
import { useAccessibility } from '../contexts/AccessibilityContext';

interface ContinueReadingSectionProps {
  onContinue: (tab: TabKey, action: SearchAction) => void;
}

export const ContinueReadingSection: React.FC<ContinueReadingSectionProps> = ({
  onContinue,
}) => {
  const { announce } = useAccessibility();
  const [recentReads, setRecentReads] = useState<RecentReadItem[]>(() => getRecentReads());
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRecentReads(getRecentReads());
    return subscribeReadingHistory((items) => {
      setRecentReads(items);
    });
  }, []);

  const handleRemoveItem = (item: RecentReadItem) => {
    const updated = removeRecentRead(item.id);
    setRecentReads(updated);
    announce(`${item.title} removido do histórico de leitura.`);
  };

  const handleClearAll = () => {
    const updated = clearRecentReads();
    setRecentReads(updated);
    announce('Histórico de leitura recente limpo.');
  };

  const renderFallbackIcon = (type: RecentReadItem['type']) => {
    switch (type) {
      case 'manga':
        return <BookOpen className="w-6 h-6 text-red-400" />;
      case 'ilustracao':
        return <ImageIcon className="w-6 h-6 text-purple-400" />;
      default:
        return <FileText className="w-6 h-6 text-cyan-400" />;
    }
  };

  return (
    <section
      id="continuar-lendo"
      aria-labelledby="continuar-lendo-titulo"
      className="py-16 sm:py-20 bg-[#09090d] border-t border-white/[0.06] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-red-400 block">
              Histórico Local · Retomar Leitura
            </span>
            <h2
              id="continuar-lendo-titulo"
              className="font-cinzel text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance"
            >
              Continuar Lendo
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Seus capítulos de mangá, ilustrações e artigos acessados recentemente ficam salvos automaticamente neste navegador.
            </p>
          </div>

          {recentReads.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="self-start sm:self-end inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>Limpar histórico</span>
            </button>
          )}
        </div>

        {/* Empty State vs Populated Grid */}
        {recentReads.length === 0 ? (
          <div className="rounded-2xl bg-[#101017] border border-white/[0.08] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-xl">
              <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-purple-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">
                  Nenhuma leitura registrada ainda
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Abra qualquer página da HQ ou leia um dos artigos do estúdio para retomar da última seção visitada sempre que voltar.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onContinue('obras', { type: 'hq-page', pageIndex: 0 })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs sm:text-sm font-semibold border border-white/15 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ler A Última Lâmina</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onContinue('fatec', {
                    type: 'fatec-project',
                    projectId: 'encontrabilidade-mecanismos-busca',
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 hover:text-white text-xs sm:text-sm font-semibold border border-white/10 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Ler Artigos da Fatec</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentReads.map((item) => {
              const showImage = Boolean(item.thumbnail) && !failedImages[item.id];
              const progressPct =
                item.pageNumber && item.totalPages
                  ? Math.min(100, Math.round((item.pageNumber / item.totalPages) * 100))
                  : null;

              return (
                <article
                  key={item.id}
                  className="group relative rounded-2xl bg-[#101017] border border-white/[0.08] hover:border-purple-500/40 transition-colors duration-200 overflow-hidden flex"
                >
                  {/* Main clickable card surface */}
                  <button
                    type="button"
                    onClick={() => onContinue(item.tab, item.action)}
                    className="flex-1 text-left p-4 pr-10 flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-400"
                  >
                    {/* Thumbnail or Styled Fallback */}
                    {showImage ? (
                      <div className="w-16 sm:w-20 aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-black shrink-0">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="w-16 sm:w-20 aspect-[3/4] rounded-xl border border-white/10 bg-gradient-to-br from-[#161622] to-[#0b0b10] flex items-center justify-center shrink-0">
                        {renderFallbackIcon(item.type)}
                      </div>
                    )}

                    {/* Metadata, Title & Progress */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400 tabular-nums">
                          <span className="font-semibold text-purple-300">{item.typeLabel}</span>
                          {item.pageNumber && item.totalPages && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                Pág. {item.pageNumber}/{item.totalPages}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeReadTime(item.updatedAt)}</span>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-purple-200 transition-colors line-clamp-2 leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-xs text-zinc-400 line-clamp-1">{item.subtitle}</p>
                      </div>

                      <div className="space-y-2 pt-1">
                        {progressPct !== null && (
                          <div className="space-y-1">
                            <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-red-500 to-purple-500"
                                style={{ width: `${progressPct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 group-hover:text-red-300 transition-colors">
                          <span>Continuar leitura</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Remove single history entry button (outside primary button to avoid nested interactive elements) */}
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item)}
                    aria-label={`Remover ${item.title} do histórico`}
                    title="Remover do histórico"
                    className="absolute top-3 right-3 w-7 h-7 rounded-lg inline-flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
