import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  X,
  Volume2,
  Pause,
  Play,
  Square,
  RotateCcw,
  Sun,
  Contrast,
  Type,
  Sparkles,
  Focus,
  Eye,
  Ruler,
  Hand,
  Keyboard,
  Minus,
  Plus,
} from 'lucide-react';
import { useAccessibility, DEFAULT_ACCESSIBILITY_SETTINGS } from '../contexts/AccessibilityContext';

export const AccessibilityControls: React.FC = () => {
  const {
    settings,
    isPanelOpen,
    setIsPanelOpen,
    updateSetting,
    resetSettings,
    liveAnnouncement,
    announce,
    speechSupported,
    isSpeaking,
    isPaused,
    speechError,
    speakMainContent,
    pauseOrResumeSpeech,
    stopSpeech,
  } = useAccessibility();

  const [guideY, setGuideY] = useState<number>(280);

  // Track pointer for horizontal reading guide ruler
  useEffect(() => {
    if (!settings.readingGuide) return;
    const handlePointerMove = (e: PointerEvent) => {
      setGuideY(e.clientY);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [settings.readingGuide]);

  // Close drawer on Escape
  useEffect(() => {
    if (!isPanelOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPanelOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPanelOpen, setIsPanelOpen]);

  const activeFeaturesCount = [
    settings.fontScale !== DEFAULT_ACCESSIBILITY_SETTINGS.fontScale,
    settings.highContrast,
    settings.lightReadingMode,
    settings.dyslexicSpacing,
    settings.reduceMotion,
    settings.highlightFocus,
    settings.grayscale,
    settings.readingGuide,
    settings.vlibrasEnabled,
  ].filter(Boolean).length;

  const handleToggle = async (
    key: Exclude<keyof typeof settings, 'fontScale' | 'speechRate'>,
    label: string
  ) => {
    const nextVal = !settings[key];
    await updateSetting(key, nextVal);
    announce(`${label} ${nextVal ? 'ativado' : 'desativado'}.`);
  };

  const stepFontScale = async (delta: number) => {
    const next = Math.min(160, Math.max(80, settings.fontScale + delta));
    await updateSetting('fontScale', next);
    announce(`Tamanho da fonte ajustado para ${next} por cento.`);
  };

  const toggleItems: {
    key: Exclude<keyof typeof settings, 'fontScale' | 'speechRate'>;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'highContrast',
      label: 'Alto Contraste',
      desc: 'Fundo preto puro, texto branco e foco amarelo WCAG AAA.',
      icon: <Contrast className="w-4 h-4 text-yellow-400" />,
    },
    {
      key: 'lightReadingMode',
      label: 'Modo Claro de Leitura',
      desc: 'Tema claro suave estilo papel para leitura prolongada.',
      icon: <Sun className="w-4 h-4 text-amber-400" />,
    },
    {
      key: 'dyslexicSpacing',
      label: 'Espaçamento Dislexia',
      desc: 'Tipografia sem serifa com maior espaçamento entre letras e linhas.',
      icon: <Type className="w-4 h-4 text-purple-400" />,
    },
    {
      key: 'reduceMotion',
      label: 'Reduzir Movimento',
      desc: 'Desativa transições e animações para conforto vestibular.',
      icon: <Sparkles className="w-4 h-4 text-cyan-400" />,
    },
    {
      key: 'highlightFocus',
      label: 'Realçar Foco e Links',
      desc: 'Bordas de destaque visíveis no teclado e sublinhado em links.',
      icon: <Focus className="w-4 h-4 text-emerald-400" />,
    },
    {
      key: 'grayscale',
      label: 'Escala de Cinza',
      desc: 'Visualização monocromática para conforto visual e daltonismo.',
      icon: <Eye className="w-4 h-4 text-zinc-300" />,
    },
    {
      key: 'readingGuide',
      label: 'Régua Guia de Leitura',
      desc: 'Faixa horizontal luminosa que acompanha a linha de leitura.',
      icon: <Ruler className="w-4 h-4 text-blue-400" />,
    },
    {
      key: 'vlibrasEnabled',
      label: 'Tradutor VLibras',
      desc: 'Ativa o assistente oficial de Língua Brasileira de Sinais.',
      icon: <Hand className="w-4 h-4 text-indigo-400" />,
    },
  ];

  return (
    <>
      {/* Screen Reader Polite Live Region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Global Grayscale Filter Overlay (never breaks position: fixed children) */}
      {settings.grayscale && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[85] backdrop-grayscale"
        />
      )}

      {/* Horizontal Reading Guide Ruler */}
      {settings.readingGuide && (
        <div
          aria-hidden="true"
          className="fixed left-0 right-0 pointer-events-none z-[80] border-y-2 border-purple-400/80 bg-purple-500/10 shadow-[0_0_24px_rgba(168,85,247,0.35)]"
          style={{
            top: `${Math.max(24, guideY - 22)}px`,
            height: '44px',
          }}
        />
      )}

      {/* Accessibility Modal / Drawer */}
      {isPanelOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex justify-end animate-in fade-in duration-150"
          onClick={() => setIsPanelOpen(false)}
        >
          <aside
            id="accessibility-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="a11y-panel-title"
            className="w-full max-w-md h-full bg-[#0c0d14] border-l border-white/15 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-white/10 bg-[#11121c] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-400/30 text-purple-300">
                  <Accessibility className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="a11y-panel-title" className="text-base font-bold text-white leading-tight">
                    Recursos de Acessibilidade
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Preferências adaptativas · Atalho Alt+A
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                aria-label="Fechar painel de acessibilidade"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* 1. Leitor em Voz Alta (Narrador pt-BR) */}
              <section
                aria-labelledby="a11y-voice-heading"
                className="p-4 rounded-2xl bg-[#12131d] border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3
                    id="a11y-voice-heading"
                    className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Leitor em Voz Alta (pt-BR)</span>
                  </h3>
                  <span className="text-[11px] text-zinc-400 font-mono">
                    {settings.speechRate}x
                  </span>
                </div>

                {speechSupported ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={speakMainContent}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/35 text-xs font-semibold transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{isSpeaking ? 'Reiniciar Leitura' : 'Ouvir Página'}</span>
                      </button>

                      {isSpeaking && (
                        <>
                          <button
                            type="button"
                            onClick={pauseOrResumeSpeech}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-medium transition-colors"
                            aria-label={isPaused ? 'Retomar leitura' : 'Pausar leitura'}
                          >
                            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                            <span>{isPaused ? 'Retomar' : 'Pausar'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={stopSpeech}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-200 border border-red-500/30 text-xs font-medium transition-colors"
                            aria-label="Parar leitura"
                          >
                            <Square className="w-3.5 h-3.5" />
                            <span>Parar</span>
                          </button>
                        </>
                      )}
                    </div>

                    {isSpeaking && (
                      <p className="text-[11px] text-cyan-300 font-medium">
                        {isPaused ? 'Leitura pausada.' : 'Reproduzindo áudio da página...'}
                      </p>
                    )}

                    {speechError && (
                      <div
                        role="alert"
                        className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-[11px] leading-snug"
                      >
                        {speechError}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-zinc-400">Velocidade da voz:</span>
                      <div className="flex items-center gap-1">
                        {[0.75, 1, 1.25, 1.5].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => updateSetting('speechRate', rate)}
                            className={`px-2 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                              settings.speechRate === rate
                                ? 'bg-cyan-600 text-white border-cyan-400'
                                : 'bg-white/5 text-zinc-400 hover:text-white border-white/10'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Seu navegador não possui suporte integrado à síntese de voz (Web Speech API).
                  </p>
                )}
              </section>

              {/* 3. Tamanho da Fonte */}
              <section
                aria-labelledby="a11y-font-heading"
                className="p-4 rounded-2xl bg-[#12131d] border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3
                    id="a11y-font-heading"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5"
                  >
                    <Type className="w-4 h-4 text-purple-400" />
                    <span>Tamanho do Texto</span>
                  </h3>
                  <span className="text-xs font-mono font-bold text-purple-300">
                    {settings.fontScale}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepFontScale(-10)}
                    disabled={settings.fontScale <= 80}
                    aria-label="Diminuir tamanho da fonte"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <input
                    type="range"
                    min={80}
                    max={160}
                    step={10}
                    value={settings.fontScale}
                    onChange={(e) => updateSetting('fontScale', Number(e.target.value))}
                    aria-label="Escala do tamanho da fonte"
                    className="flex-1 accent-purple-500 cursor-pointer"
                  />

                  <button
                    type="button"
                    onClick={() => stepFontScale(10)}
                    disabled={settings.fontScale >= 160}
                    aria-label="Aumentar tamanho da fonte"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* 4. Visual, Motor & Libras Toggles */}
              <section aria-labelledby="a11y-modes-heading" className="space-y-2.5">
                <h3
                  id="a11y-modes-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-400 px-1"
                >
                  Adaptações Visuais, Motoras e Libras
                </h3>

                <div className="space-y-2">
                  {toggleItems.map((item) => {
                    const checked = Boolean(settings[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        onClick={() => handleToggle(item.key, item.label)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          checked
                            ? 'bg-purple-950/35 border-purple-500/60 shadow-md'
                            : 'bg-[#12131d] border-white/[0.08] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="p-2 rounded-xl bg-white/5 border border-white/10 shrink-0 mt-0.5">
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-zinc-400 leading-snug mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        <div
                          aria-hidden="true"
                          className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                            checked ? 'bg-purple-600' : 'bg-zinc-700'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                              checked ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. Keyboard Shortcuts Legend */}
              <section
                aria-labelledby="a11y-shortcuts-heading"
                className="p-4 rounded-2xl bg-[#101119] border border-white/10 space-y-2.5"
              >
                <h3
                  id="a11y-shortcuts-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5"
                >
                  <Keyboard className="w-4 h-4 text-zinc-400" />
                  <span>Atalhos de Teclado</span>
                </h3>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-300">
                  <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <span>Sobre / Obras</span>
                    <kbd className="font-mono text-purple-300">Alt+1 / 2</kbd>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <span>Fatec / Processo</span>
                    <kbd className="font-mono text-purple-300">Alt+3 / 4</kbd>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <span>Redes Sociais</span>
                    <kbd className="font-mono text-purple-300">Alt+5</kbd>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <span>Acessibilidade</span>
                    <kbd className="font-mono text-purple-300">Alt+A</kbd>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg col-span-2">
                    <span>Ouvir / Parar Leitura em Voz</span>
                    <kbd className="font-mono text-cyan-300">Alt+L</kbd>
                  </div>
                </div>
              </section>
            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-4 border-t border-white/10 bg-[#11121c] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Padrão</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors shadow-md"
              >
                Concluir
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
