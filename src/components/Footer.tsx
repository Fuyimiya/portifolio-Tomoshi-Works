import React from 'react';
import { ArrowUp, ExternalLink } from 'lucide-react';
import { Youtube } from './BrandIcons';
import { STUDIO_INFO } from '../data/studioData';
import { TabKey } from '../types';
import { useStudioContent } from '../contexts/StudioContentContext';

interface FooterProps {
  onSelectTab?: (tab: TabKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  const { studioSettings, socialLinks } = useStudioContent();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (tabKey: TabKey) => {
    if (onSelectTab) {
      onSelectTab(tabKey);
    }
    window.location.hash = tabKey;
    scrollToTop();
  };

  const youtubeChannel = socialLinks.find((ch) => ch.platform === 'YouTube');

  return (
    <footer className="bg-[#050508] border-t border-white/[0.08] pt-16 pb-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand & Quote */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-red-600 to-purple-800 p-[1px]">
                <div className="w-full h-full bg-[#0a0a0f] rounded flex items-center justify-center">
                  <span className="font-kanji text-sm font-bold text-red-400">
                    {STUDIO_INFO.sealText}
                  </span>
                </div>
              </div>
              <span className="font-cinzel text-xl sm:text-2xl font-bold tracking-wider text-white">
                {studioSettings.name}
              </span>
            </div>

            <p className="font-serif italic text-base sm:text-lg text-purple-200/90 max-w-md">
              "{studioSettings.footerQuote}"
            </p>

            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Identidade artística voltada à criação autoral de mangás, ilustrações e conteúdos dedicados à cultura dos animes.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Navegação por Abas
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button
                  onClick={() => handleNavClick('sobre')}
                  className="hover:text-white transition-colors text-left"
                >
                  Sobre a Tomoshi Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('obras')}
                  className="hover:text-white transition-colors text-left"
                >
                  Obras da HQ & Mangá
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('fatec')}
                  className="hover:text-white transition-colors text-left text-blue-400 font-medium"
                >
                  Projetos Fatec Jahu
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('processo')}
                  className="hover:text-white transition-colors text-left"
                >
                  Processo Criativo
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick('redes')}
                  className="hover:text-white transition-colors text-left"
                >
                  Redes Sociais
                </button>
              </li>
            </ul>
          </div>

          {/* Social Channels */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Redes Oficiais
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              {socialLinks.map((ch) => (
                <li key={ch.id}>
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <span>{ch.name}</span>
                    <ExternalLink className="w-3 h-3 text-zinc-600" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Centro Embaixo: Ícone e Botão do Canal Oficial em Vermelho */}
        <div className="py-12 flex flex-col items-center justify-center text-center border-b border-white/[0.08]">
          <a
            href={youtubeChannel?.url || 'https://www.youtube.com/@TomoshiAnimes76'}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-red-600 via-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-sm tracking-wide shadow-2xl shadow-red-950/80 hover:scale-105 active:scale-95 transition-all border border-red-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <div className="w-10 h-10 rounded-xl bg-black/25 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Youtube className="w-6 h-6 fill-white text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[11px] uppercase tracking-wider text-red-100 font-semibold leading-none">
                Canal Oficial no YouTube
              </span>
              <span className="text-base font-bold text-white leading-tight mt-1">
                {youtubeChannel?.handle || '@TomoshiAnimes76'}
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
          </a>

          <p className="text-xs text-zinc-400 mt-3 max-w-md leading-relaxed">
            Acompanhe o lançamento de A Última Lâmina, bastidores da arte e conteúdos de anime.
          </p>
        </div>

        {/* Bottom Strip: Exact Copyright, Admin Panel Trigger & Back-to-Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-center sm:text-left">
            <span>{studioSettings.copyright}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>{studioSettings.identity}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-white/5"
              aria-label="Voltar ao início da página"
            >
              <span>Voltar ao topo</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
