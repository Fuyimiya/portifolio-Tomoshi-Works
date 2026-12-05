import React from 'react';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { Youtube } from './BrandIcons';
import { TabKey } from '../types';
import { useStudioContent } from '../contexts/StudioContentContext';

interface HeroProps {
  onSelectTab?: (tab: TabKey) => void;
}

export const Hero: React.FC<HeroProps> = ({ onSelectTab }) => {
  const { studioSettings, socialLinks } = useStudioContent();

  const youtubeUrl =
    socialLinks.find((c) => c.platform === 'YouTube')?.url ||
    'https://www.youtube.com/@TomoshiAnimes76';

  const handleAction = (tabKey: TabKey) => {
    if (onSelectTab) {
      onSelectTab(tabKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(tabKey);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-20 overflow-hidden">
      {/* Background Hero Key Visual with Cinematic Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={studioSettings.heroCoverImage || '/assets/manga/page_09.webp'}
          alt={`${studioSettings.name} — ${studioSettings.heroBannerTitle}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-105 filter brightness-[0.65] contrast-110"
        />
        {/* Layered dark scrims for WCAG readability & atmospheric Japanese dark aesthetic */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080b] via-[#08080b]/80 to-[#08080b]/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08080b] via-[#08080b]/70 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/30 via-red-950/25 to-transparent mix-blend-screen" />
        {/* Manga Screentone Texture */}
        <div className="absolute inset-0 manga-dots pointer-events-none opacity-40" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Release Pill Banner (.hero-banner) */}
        <div className="hero-banner inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-950/80 border border-red-500/50 text-red-200 text-xs sm:text-sm font-semibold tracking-wider uppercase mb-5 backdrop-blur-md shadow-lg shadow-red-950/50">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span>
            {studioSettings.heroBannerSubtitle} · {studioSettings.heroBannerTitle}
          </span>
        </div>

        {/* Subtle Japanese studio insignia */}
        <div className="flex items-center gap-3 mb-4 text-xs uppercase tracking-[0.28em] text-red-400 font-medium">
          <span className="w-8 h-[1px] bg-red-500/60" />
          <span className="font-kanji text-sm text-red-300">灯し</span>
          <span>{studioSettings.identity.toUpperCase()}</span>
          <span className="w-8 h-[1px] bg-red-500/60" />
        </div>

        {/* Main Title */}
        <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-4 drop-shadow-lg">
          <span className="bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            {studioSettings.name}
          </span>
        </h1>

        {/* Tagline */}
        <p className="font-serif italic text-base sm:text-xl text-purple-300/90 font-normal tracking-wide mb-6 max-w-2xl">
          {studioSettings.tagline}
        </p>

        {/* Description */}
        <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl mb-10 text-balance">
          {studioSettings.heroDescription}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 w-full max-w-lg">
          {/* Button 1: Conhecer as Obras */}
          <button
            onClick={() => handleAction('obras')}
            className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-red-600 via-purple-700 to-red-700 rounded-xl hover:from-red-500 hover:to-purple-600 transition-all duration-200 shadow-xl shadow-red-950/50 hover:shadow-purple-900/50 border border-white/20 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <BookOpen className="w-4 h-4 text-red-200" />
            <span>Conhecer as Obras</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Button 2: Canal Oficial */}
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-all duration-200 shadow-xl shadow-red-950/50 hover:scale-[1.02] active:scale-[0.98] border border-red-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Youtube className="w-4 h-4 fill-white text-white" />
            <span>Canal Oficial</span>
          </a>

          {/* Button 3: Conhecer o Estúdio */}
          <button
            onClick={() => handleAction('sobre')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-zinc-200 bg-[#121218]/90 hover:bg-[#1a1a24] rounded-xl transition-all duration-200 border border-white/10 hover:border-purple-400/40 hover:text-white hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <Compass className="w-4 h-4 text-purple-400" />
            <span>Conhecer o Estúdio</span>
          </button>
        </div>

        {/* Quiet scroll indicator */}
        <div className="mt-14 flex items-center gap-2 text-xs text-zinc-400 tracking-wider">
          <span>Mangás autorais</span>
          <span aria-hidden="true">·</span>
          <span>Dark Fantasy</span>
          <span aria-hidden="true">·</span>
          <span>Ilustrações originais</span>
        </div>
      </div>
    </section>
  );
};
