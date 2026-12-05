import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, BookOpen } from 'lucide-react';
import { MangaPage } from '../types';

interface MangaReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: MangaPage[];
  initialPageIndex?: number;
  workTitle: string;
  onPageChange?: (pageIndex: number) => void;
}

export const MangaReaderModal: React.FC<MangaReaderModalProps> = ({
  isOpen,
  onClose,
  pages,
  initialPageIndex = 0,
  workTitle,
  onPageChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialPageIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const wasOpenRef = React.useRef(false);

  useEffect(() => {
    setCurrentIndex(initialPageIndex);
    setIsZoomed(false);
  }, [initialPageIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }

    if (!wasOpenRef.current) {
      if (currentIndex !== initialPageIndex) {
        return;
      }
      wasOpenRef.current = true;
    }

    if (onPageChange) {
      onPageChange(currentIndex);
    }
  }, [currentIndex, initialPageIndex, isOpen, onPageChange]);

  const handleNext = useCallback(() => {
    if (currentIndex < pages.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsZoomed(false);
    }
  }, [currentIndex, pages.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setIsZoomed(false);
    }
  }, [currentIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  if (!isOpen || pages.length === 0) return null;

  const currentPage = pages[currentIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Leitor de HQ: ${workTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-2 sm:p-6 animate-in fade-in duration-200"
    >
      {/* Container */}
      <div className="relative w-full max-w-5xl h-[92vh] flex flex-col bg-[#0b0b0f] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#101016]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <div>
              <h4 className="text-sm font-semibold text-white truncate max-w-[240px] sm:max-w-md">
                {workTitle}
              </h4>
              <p className="text-xs text-zinc-400" aria-live="polite">
                {currentPage.title} · <span className="text-purple-300 font-mono">Página {currentIndex + 1} de {pages.length}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              title={isZoomed ? 'Reduzir zoom' : 'Ampliar imagem'}
              aria-label={isZoomed ? 'Reduzir zoom' : 'Ampliar imagem'}
            >
              {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              aria-label="Fechar leitor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Viewer Area */}
        <div className="relative flex-1 flex items-center justify-center p-4 overflow-auto bg-[#07070a]">
          {/* Previous Arrow */}
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`absolute left-4 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/10 backdrop-blur-sm transition-all ${
              currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'opacity-80 hover:opacity-100 hover:scale-105'
            }`}
            aria-label="Página anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Current Page Image */}
          <div className={`relative transition-all duration-200 flex items-center justify-center ${isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setIsZoomed(!isZoomed)}>
            <img
              src={currentPage.imageUrl}
              alt={`${currentPage.title} — ${currentPage.description || `Página ${currentIndex + 1} de ${workTitle}`}`}
              referrerPolicy="no-referrer"
              className="max-h-[68vh] sm:max-h-[72vh] w-auto object-contain rounded-lg shadow-2xl border border-white/10 select-none"
            />
          </div>

          {/* Next Arrow */}
          <button
            onClick={handleNext}
            disabled={currentIndex === pages.length - 1}
            className={`absolute right-4 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/10 backdrop-blur-sm transition-all ${
              currentIndex === pages.length - 1 ? 'opacity-30 cursor-not-allowed' : 'opacity-80 hover:opacity-100 hover:scale-105'
            }`}
            aria-label="Próxima página"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Bar: Thumbnail Navigation & Description */}
        <div className="p-4 border-t border-white/10 bg-[#101016] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400 line-clamp-1 max-w-xl text-center sm:text-left">
            {currentPage.description || 'Página ilustrada de visualização oficial Tomoshi Works.'}
          </p>

          {/* Mini Thumbnails */}
          <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsZoomed(false);
                }}
                aria-label={`Ir para página ${idx + 1}: ${p.title}`}
                className={`relative w-10 h-14 rounded overflow-hidden border transition-all shrink-0 ${
                  currentIndex === idx
                    ? 'border-red-500 ring-2 ring-red-500/40 scale-105'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
                title={p.title}
              >
                <img
                  src={p.imageUrl}
                  alt={p.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
