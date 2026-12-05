import React, { useState, useEffect } from 'react';
import { Accessibility, Hand } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';
import { TabKey } from '../types';
import { useAccessibility, DEFAULT_ACCESSIBILITY_SETTINGS } from '../contexts/AccessibilityContext';
import { useStudioContent } from '../contexts/StudioContentContext';

interface NavbarProps {
  activeTab?: TabKey;
  onSelectTab?: (tab: TabKey) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab = 'sobre',
  onSelectTab,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [vlibrasIconFailed, setVlibrasIconFailed] = useState(false);
  const { settings, updateSetting, isPanelOpen, setIsPanelOpen, announce } = useAccessibility();
  const { studioSettings } = useStudioContent();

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

  const handleToggleVLibras = async () => {
    const appRoot = document.getElementById('vlibras-app-root');
    const isCurrentlyOpen =
      appRoot?.dataset?.active === 'true' && appRoot.style.display !== 'none';

    const win = window as unknown as {
      abrirJanelaVLibras?: () => void;
      fecharJanelaVLibras?: () => void;
    };

    if (isCurrentlyOpen) {
      if (typeof win.fecharJanelaVLibras === 'function') {
        win.fecharJanelaVLibras();
      }
      announce('Janela do VLibras fechada.');
      return;
    }

    if (!settings.vlibrasEnabled) {
      await updateSetting('vlibrasEnabled', true);
    }
    if (typeof win.abrirJanelaVLibras === 'function') {
      win.abrirJanelaVLibras();
    }
    announce('Abrindo tradutor VLibras.');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'sobre', label: 'Sobre' },
    { key: 'obras', label: 'Obras' },
    { key: 'fatec', label: 'Fatec Jahu' },
    { key: 'processo', label: 'Processo' },
    { key: 'redes', label: 'Redes Sociais' },
  ];

  const handleTabClick = (key: TabKey) => {
    if (onSelectTab) {
      onSelectTab(key);
    }
    window.location.hash = key;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderTabButtons = (compact = false) =>
    tabs.map((tab) => {
      const isActive = activeTab === tab.key;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => handleTabClick(tab.key)}
          aria-current={isActive ? 'page' : undefined}
          className={`${
            compact ? 'px-2.5 py-1.5 text-[11px] sm:text-xs' : 'px-3.5 py-2 text-xs'
          } rounded-lg font-semibold whitespace-nowrap transition-all ${
            isActive
              ? tab.key === 'fatec'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 border border-blue-400/30'
                : 'bg-gradient-to-r from-red-600 to-purple-700 text-white shadow-md shadow-red-950/40 border border-white/20'
              : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
          }`}
        >
          {tab.label}
        </button>
      );
    });

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#08080b]/95 backdrop-blur-md border-b border-white/[0.08] shadow-2xl'
          : 'bg-[#08080b]/85 backdrop-blur-sm border-b border-white/[0.04]'
      }`}
    >
      {/* Navegação Principal */}
      <div className={`max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 ${isScrolled ? 'py-2' : 'py-2.5'}`}>
        <div className="flex items-center justify-between gap-3">
          {/* Brand Wordmark with Studio Seal */}
          <button
            type="button"
            onClick={() => handleTabClick('sobre')}
            aria-label="Tomoshi Works — Ir para a aba Sobre"
            className="flex items-center gap-2.5 sm:gap-3 group whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-sm"
          >
            {/* Studio Seal Icon */}
            <div className="relative w-8 h-8 rounded bg-gradient-to-br from-red-600 via-purple-700 to-black p-[1px] shadow-sm">
              <div className="w-full h-full bg-[#0d0d12] rounded flex items-center justify-center border border-white/10 group-hover:border-purple-400/50 transition-colors">
                <span className="font-kanji text-sm font-semibold text-red-400 group-hover:text-purple-300 transition-colors">
                  {STUDIO_INFO.sealText}
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-cinzel tracking-wider text-sm sm:text-lg font-bold text-white group-hover:text-purple-300 transition-colors leading-none">
                {studioSettings.name}
              </span>
              <span className="text-[10px] tracking-widest text-zinc-400 font-kanji uppercase">
                {STUDIO_INFO.kanji} · STUDIO
              </span>
            </div>
          </button>

          {/* Desktop Tabs Navigation (lg+) */}
          <nav
            aria-label="Navegação principal do portfólio"
            className="hidden lg:flex items-center gap-1.5 p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-sm"
          >
            {renderTabButtons(false)}
          </nav>

          {/* Grouped Accessibility & Libras Icons inside the top options menu */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Menu de opções de acessibilidade e Libras"
              className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.1]"
            >
              <span className="hidden sm:inline text-[11px] font-medium text-zinc-400 pl-1.5 pr-1">
                Opções:
              </span>
              <button
                type="button"
                id="btn-acessibilidade-menu"
                onClick={() => setIsPanelOpen((prev) => !prev)}
                aria-label="Abrir opções de acessibilidade (Alt+A)"
                title="Acessibilidade (Alt+A)"
                aria-expanded={isPanelOpen}
                aria-controls="accessibility-drawer"
                className="relative w-8 h-8 inline-flex items-center justify-center rounded-lg bg-gradient-to-br from-purple-700 via-indigo-700 to-blue-700 hover:from-purple-600 hover:to-blue-600 text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                <Accessibility className="w-4 h-4 shrink-0" />
                {activeFeaturesCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 inline-flex items-center justify-center rounded-full bg-white text-purple-900 text-[9px] font-bold leading-none shadow">
                    {activeFeaturesCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                id="btn-vlibras-menu"
                onClick={handleToggleVLibras}
                aria-label="Abrir ou fechar tradutor VLibras em Língua Brasileira de Sinais"
                title="VLibras (Abrir / Fechar)"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#0d6efd] hover:bg-[#0b5ed7] text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              >
                {vlibrasIconFailed ? (
                  <Hand className="w-4 h-4" />
                ) : (
                  <img
                    src="https://vlibras.gov.br/app/assets/images/vlibras-access.svg"
                    alt="VLibras"
                    className="w-5 h-5 object-contain"
                    onError={() => setVlibrasIconFailed(true)}
                  />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Always-visible Navigation Menus on Mobile & Tablet (< lg) */}
        <nav
          aria-label="Menus do portfólio"
          className="lg:hidden mt-2 flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08]"
        >
          {renderTabButtons(true)}
        </nav>
      </div>
    </header>
  );
};
