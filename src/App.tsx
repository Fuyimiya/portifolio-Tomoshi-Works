import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ContinueReadingSection } from './components/ContinueReadingSection';
import { AboutStudio } from './components/AboutStudio';
import { FeaturedWork } from './components/FeaturedWork';
import { FatecProjectsSection } from './components/FatecProjectsSection';
import { CreativeProcess } from './components/CreativeProcess';
import { SocialHub } from './components/SocialHub';
import { Footer } from './components/Footer';
import { AccessibilityControls } from './components/AccessibilityControls';
import { StudioAdminDashboard } from './components/StudioAdminDashboard';
import { AccessibilityProvider, useAccessibility } from './contexts/AccessibilityContext';
import { StudioContentProvider } from './contexts/StudioContentContext';
import { TabKey } from './types';
import { SearchAction, SearchNavigationTarget } from './utils/studioSearch';

const VALID_TABS: TabKey[] = ['sobre', 'obras', 'fatec', 'processo', 'redes'];

const TAB_LABELS: Record<TabKey, string> = {
  sobre: 'Sobre a Tomoshi Works',
  obras: 'Obras da HQ e Mangá',
  fatec: 'Projetos Acadêmicos Fatec Jahu',
  processo: 'Processo Criativo',
  redes: 'Redes Sociais e Contato',
};

const isAdminSubdomain = () => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'admin' || host.startsWith('admin.');
};

const getMainSiteUrl = () => {
  if (typeof window === 'undefined') return '/';
  const { protocol, hostname, port } = window.location;
  const lower = hostname.toLowerCase();
  const rootHost = lower.startsWith('admin.') ? hostname.slice(6) : hostname;
  const portSuffix = port ? `:${port}` : '';
  return `${protocol}//${rootHost}${portSuffix}/`;
};

const isAdminUrl = () => {
  if (typeof window === 'undefined') return false;
  if (isAdminSubdomain()) return true;
  const path = window.location.pathname;
  return path === '/admin' || path === '/admin/';
};

function PortfolioShell() {
  const { setIsPanelOpen, announce, isSpeaking, speakMainContent, stopSpeech } = useAccessibility();

  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '') as TabKey;
      if (VALID_TABS.includes(hash)) {
        return hash;
      }
      if (hash === ('contato' as unknown as TabKey)) {
        return 'redes';
      }
    }
    return 'sobre';
  });

  const [searchTarget, setSearchTarget] = useState<SearchNavigationTarget | null>(null);
  const adminSubdomainActive = isAdminSubdomain();
  const [isAdminOpen, setIsAdminOpen] = useState(() => isAdminUrl());

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = isAdminOpen
      ? 'Painel Administrativo — TOMOSHI WORKS'
      : 'TOMOSHI WORKS — Estúdio Criativo & Mangá';
  }, [isAdminOpen]);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      if (isAdminUrl()) {
        setIsAdminOpen(true);
        return;
      }

      setIsAdminOpen(false);
      const hash = window.location.hash.replace('#', '') as TabKey;
      if (VALID_TABS.includes(hash)) {
        setActiveTab(hash);
      } else if (hash === ('contato' as unknown as TabKey)) {
        setActiveTab('redes');
      }
    };

    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, []);

  const handleCloseAdmin = useCallback(() => {
    if (isAdminSubdomain()) {
      window.location.assign(getMainSiteUrl());
      return;
    }
    setIsAdminOpen(false);
    if (typeof window === 'undefined') return;
    const targetTab = activeTab || 'sobre';
    if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
      window.history.pushState({}, '', `/#${targetTab}`);
    }
  }, [activeTab]);

  const handleSelectTab = useCallback(
    (tab: TabKey) => {
      setActiveTab(tab);
      if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
        window.history.pushState({}, '', `/#${tab}`);
        setIsAdminOpen(false);
      } else {
        window.location.hash = tab;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      announce(`Aba selecionada: ${TAB_LABELS[tab]}`);
    },
    [announce]
  );

  const handleSearchNavigate = useCallback(
    (tab: TabKey, action: SearchAction) => {
      setActiveTab(tab);
      if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
        window.history.pushState({}, '', `/#${tab}`);
        setIsAdminOpen(false);
      } else {
        window.location.hash = tab;
      }
      setSearchTarget({ tab, action, nonce: Date.now() });
      announce(`Exibindo resultado em ${TAB_LABELS[tab]}`);
    },
    [announce]
  );

  // Global Accessibility Keyboard Shortcuts (Alt+1..5, Alt+A, Alt+L)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();

      if (key === 'a') {
        e.preventDefault();
        setIsPanelOpen((prev) => !prev);
      } else if (key === 'l') {
        e.preventDefault();
        if (isSpeaking) {
          stopSpeech();
          announce('Leitura em voz alta interrompida.');
        } else {
          speakMainContent();
        }
      } else if (['1', '2', '3', '4', '5'].includes(key)) {
        const idx = Number(key) - 1;
        const targetTab = VALID_TABS[idx];
        if (targetTab) {
          e.preventDefault();
          handleSelectTab(targetTab);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsPanelOpen, isSpeaking, speakMainContent, stopSpeech, announce, handleSelectTab]);

  if (adminSubdomainActive) {
    return (
      <div
        id="app-shell"
        className="min-h-screen bg-[#07080c] text-[#e6e6ed] font-sans selection:bg-purple-900/60 selection:text-white"
      >
        <StudioAdminDashboard isOpen={true} onClose={handleCloseAdmin} />
      </div>
    );
  }

  return (
    <div
      id="app-shell"
      className="min-h-screen bg-[#08080b] text-[#e6e6ed] flex flex-col font-sans selection:bg-purple-900/60 selection:text-white"
    >
      {/* Link de Pular para o Conteúdo Principal (Acessibilidade por Teclado / Leitor de Tela) */}
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          const mainEl = document.getElementById('main-content');
          mainEl?.focus();
          mainEl?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="skip-to-content-link"
      >
        Pular para o conteúdo principal
      </a>

      {/* Top Navigation Bar with Real Tab Switching & Accessibility Trigger */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
      />

      {/* Main Tab Content Display */}
      <main id="main-content" tabIndex={-1} className="flex-1 pt-[110px] lg:pt-[70px] outline-none">
        {/* TAB 1: SOBRE (Página Inicial: Hero, Continuar Lendo, Sobre o Estúdio & Abertura) */}
        {activeTab === 'sobre' && (
          <div className="animate-in fade-in duration-200">
            <Hero onSelectTab={handleSelectTab} />
            <ContinueReadingSection onContinue={handleSearchNavigate} />
            <AboutStudio searchTarget={searchTarget} />
          </div>
        )}

        {/* TAB 2: OBRAS (A Última Lâmina: Sombras do Sangue, Personagens, Leitor HQ) - ZERO PROJETOS ACADÊMICOS */}
        {activeTab === 'obras' && (
          <div className="animate-in fade-in duration-200">
            <FeaturedWork searchTarget={searchTarget} />
          </div>
        )}

        {/* TAB 3: FATEC JAHU (EXCLUSIVO PARA PROJETOS ACADÊMICOS DA FATEC JAHU) */}
        {activeTab === 'fatec' && (
          <div className="animate-in fade-in duration-200">
            <FatecProjectsSection searchTarget={searchTarget} />
          </div>
        )}

        {/* TAB 4: PROCESSO (Processo Criativo Sequencial de Mangás) - ZERO PROJETOS ACADÊMICOS */}
        {activeTab === 'processo' && (
          <div className="animate-in fade-in duration-200">
            <CreativeProcess searchTarget={searchTarget} />
          </div>
        )}

        {/* TAB 5: REDES SOCIAIS (Canais Oficiais, Perfis Instagram, Vídeos, Contato & Propostas) */}
        {activeTab === 'redes' && (
          <div className="animate-in fade-in duration-200">
            <SocialHub />
          </div>
        )}
      </main>

      {/* Rodapé Oficial com navegação rápida de abas */}
      <Footer onSelectTab={handleSelectTab} />

      {/* Painel e Recursos Completos de Acessibilidade + Sincronização Google */}
      <AccessibilityControls />

      {/* Painel Administrativo do Estúdio */}
      <StudioAdminDashboard
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
      />
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class StudioErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08080b] text-[#e6e6ed] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#111119] border border-red-500/30 p-7 text-center space-y-4 shadow-2xl">
            <h1 className="font-cinzel text-xl font-bold text-white">
              Algo inesperado aconteceu
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Ocorreu uma falha temporária ao carregar ou sincronizar os dados do estúdio. Recarregue a página para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <StudioErrorBoundary>
      <AccessibilityProvider>
        <StudioContentProvider>
          <PortfolioShell />
        </StudioContentProvider>
      </AccessibilityProvider>
    </StudioErrorBoundary>
  );
}
