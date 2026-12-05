import React, { useState, useEffect } from 'react';
import {
  Palette,
  Feather,
  Compass,
  Sparkles,
  Music,
  Users,
  CheckCircle2,
  PenTool,
  Layers,
  Shield,
  FileText,
  BookOpen,
  X,
} from 'lucide-react';
import { HQ_TEAM } from '../data/studioData';
import { OpeningTheaterPlayer } from './OpeningTheaterPlayer';
import { SearchNavigationTarget } from '../utils/studioSearch';
import { useStudioContent } from '../contexts/StudioContentContext';
import { StudioArticleRecord } from '../services/studioDatabase';

interface AboutStudioProps {
  searchTarget?: SearchNavigationTarget | null;
}

export const AboutStudio: React.FC<AboutStudioProps> = ({ searchTarget }) => {
  const { articles, studioSettings } = useStudioContent();
  const [activeArticle, setActiveArticle] = useState<StudioArticleRecord | null>(null);
  useEffect(() => {
    if (!searchTarget || searchTarget.tab !== 'sobre') return;
    if (searchTarget.action.type === 'about-team') {
      const targetElId =
        searchTarget.action.memberId === 'studio-manifesto' ? 'sobre' : 'equipe';
      setTimeout(() => {
        document.getElementById(targetElId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [searchTarget]);

  const getMemberIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Feather':
        return <Feather className="w-5 h-5" />;
      case 'PenTool':
        return <PenTool className="w-5 h-5" />;
      case 'Layers':
        return <Layers className="w-5 h-5" />;
      case 'Music':
        return <Music className="w-5 h-5" />;
      case 'Compass':
        return <Compass className="w-5 h-5" />;
      default:
        return <Users className="w-5 h-5" />;
    }
  };

  return (
    <section id="sobre" className="py-24 relative overflow-hidden bg-[#0a0a0e] border-y border-white/[0.06]">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-950/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-20">
        {/* Section Heading */}
        <div>
          <div className="max-w-3xl mb-14">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-purple-400 font-semibold mb-3">
              <span className="font-kanji text-sm text-purple-300">灯</span>
              <span>IDENTIDADE & MISSÃO DO ESTÚDIO</span>
            </div>
            <h2 className="font-cinzel text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight text-balance">
              {studioSettings.aboutTitle}
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-red-500 to-purple-600 mt-4 rounded-full" />

            {/* Author Profile Presentation */}
            <div className="mt-6 p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-[#14141f] to-[#0f1118] border border-cyan-500/20 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-36 sm:w-40 aspect-[4/5] rounded-xl overflow-hidden border border-cyan-400/30 shadow-lg shadow-purple-950/40 shrink-0 bg-black mx-auto sm:mx-0">
                  <img
                    src={studioSettings.creatorImage || '/assets/aistudio/foto_de_perfil_7a626215.jpeg'}
                    alt={studioSettings.creator}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-base sm:text-lg font-bold text-cyan-300 tracking-wide block">
                      {studioSettings.bioLine1}
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                      {studioSettings.bioLine2}
                    </p>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-serif italic text-purple-300 shrink-0">
                    "{studioSettings.tagline}"
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Grid: Studio manifesto + 3 Core Metadata Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Manifesto / Description Box */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#101017] p-8 sm:p-10 rounded-2xl border border-white/[0.08] relative manga-dots shadow-xl">
                <div className="relative z-10">
                  <p className="text-zinc-200 text-lg sm:text-xl font-normal leading-relaxed mb-6 font-serif italic text-purple-100/90">
                    "{studioSettings.aboutText}"
                  </p>
                  <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                    Com raízes na tradição estética oriental e no fascínio pela fantasia sombria, a Tomoshi Works une a delicadeza do nanquim ao impacto das narrativas dramáticas. Cada obra é tratada como um universo vivo, com regras próprias, estética visual autoral e profundo respeito pela arte sequencial do mangá.
                  </p>

                  {/* Cultural anime philosophy quote */}
                  <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span>Arte autoral · Narrativas originais</span>
                    </div>
                    <span className="font-kanji text-zinc-400">創作の魂</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Studio Credentials (Criador, Área, Identidade) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Card 1: Criador */}
              <div className="p-6 rounded-2xl bg-[#12121a] border border-white/[0.08] hover:border-purple-500/40 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/30 text-purple-400 group-hover:text-purple-300 transition-colors shrink-0">
                    <Feather className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                      Criador
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5 font-cinzel">
                      {studioSettings.creator}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      Autor, desenhista e idealizador de todas as histórias e conceitos visuais do estúdio.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Área */}
              <div className="p-6 rounded-2xl bg-[#12121a] border border-white/[0.08] hover:border-red-500/40 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/30 text-red-400 group-hover:text-red-300 transition-colors shrink-0">
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                      Área
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5">
                      {studioSettings.area}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      Foco na concepção de mangás, roteirização, ilustrações autorais e conteúdo de animes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: Identidade */}
              <div className="p-6 rounded-2xl bg-[#12121a] border border-white/[0.08] hover:border-purple-500/40 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-700/40 text-purple-300 group-hover:text-white transition-colors shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                      Identidade
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5">
                      {studioSettings.identity}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      Produção artística autônoma com liberdade criativa para desenvolver obras originais.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* EQUIPE DE DESENVOLVIMENTO DA HQ (A ÚLTIMA LÂMINA: SOMBRAS DO SANGUE) */}
        <div id="equipe" className="pt-6">
          <div className="max-w-3xl mb-10">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-3">
              <Users className="w-4 h-4 text-red-400" />
              <span>PRODUÇÃO & CRÉDITOS DA OBRA</span>
            </div>
            <h3 className="font-cinzel text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Equipe de Desenvolvimento da HQ
            </h3>
            <div className="w-16 h-1 bg-gradient-to-r from-red-500 to-purple-600 mt-4 rounded-full" />
            <p className="text-zinc-400 text-sm sm:text-base mt-4 leading-relaxed">
              Conheça os pilares e funções criativas responsáveis pela produção de <strong className="text-zinc-200">A Última Lâmina — Sombras do Sangue</strong>, unindo narrativa, arte sequencial, editoração e identidade sonora original.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HQ_TEAM.map((member) => (
              <div
                key={member.id}
                className="p-6 sm:p-7 rounded-2xl bg-[#12121a] border border-white/[0.08] hover:border-red-500/40 transition-all duration-300 relative group overflow-hidden shadow-xl hover:shadow-red-950/20"
              >
                {/* Decorative background glow on hover */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 group-hover:bg-red-600/10 rounded-full blur-2xl transition-all duration-300 pointer-events-none" />

                <div className="relative z-10 space-y-4">
                  {/* Top Bar with Avatar/Icon & Badge */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {member.imageUrl ? (
                        <div className="w-14 h-16 rounded-xl overflow-hidden border border-cyan-400/40 shadow-md shrink-0 bg-black group-hover:scale-105 transition-transform">
                          <img
                            src={member.imageUrl}
                            alt={member.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/30 text-red-400 group-hover:text-red-300 group-hover:scale-105 transition-all shrink-0">
                          {getMemberIcon(member.iconName)}
                        </div>
                      )}
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-purple-400 block">
                          {member.badge}
                        </span>
                        <h4 className="font-cinzel text-xl font-bold text-white group-hover:text-red-300 transition-colors">
                          {member.name}
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Subtitle / Role */}
                  <div className="text-xs font-medium text-cyan-300 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{member.role}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {member.description}
                  </p>

                  {/* Contributions List */}
                  {member.contributions && member.contributions.length > 0 && (
                    <div className="pt-3 border-t border-white/[0.06] space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block">
                        Principais Atividades:
                      </span>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {member.contributions.map((contribution, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-xs text-zinc-400 leading-snug"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                            <span>{contribution}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ARTIGOS & NOTAS DO ESTÚDIO (Sincronizados via Firestore) */}
        {articles.length > 0 && (
          <div id="artigos-estudio" className="pt-6 space-y-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-purple-400 font-semibold mb-2">
                <FileText className="w-4 h-4 text-purple-400" />
                <span>PUBLICAÇÕES & BASTIDORES</span>
              </div>
              <h3 className="font-cinzel text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Artigos & Notas do Estúdio
              </h3>
              <p className="text-zinc-400 text-sm sm:text-base mt-2 leading-relaxed">
                Textos sobre a criação dos personagens, mitologia do universo e bastidores das obras publicadas pela Tomoshi Works.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="p-6 rounded-2xl bg-[#12121a] border border-white/[0.08] hover:border-purple-500/40 transition-colors flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="text-purple-300 font-medium">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{article.readTimeMinutes} min de leitura</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.authorName}</span>
                    </div>

                    <h4 className="font-cinzel text-xl font-bold text-white leading-snug">
                      {article.title}
                    </h4>

                    {article.subtitle && (
                      <p className="text-xs text-zinc-400">{article.subtitle}</p>
                    )}

                    <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3">
                      {article.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500 truncate">
                      {article.tags.slice(0, 3).join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-purple-600/30 text-xs font-semibold text-white border border-white/10 transition-colors shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-purple-300" />
                      <span>Ler Artigo</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* MÚSICA DE ABERTURA OFICIAL DA HQ (A ÚLTIMA LÂMINA — SOMBRAS DO SANGUE) */}
        <div id="abertura" className="pt-6">
          <OpeningTheaterPlayer showLyrics />
        </div>
      </div>

      {/* Modal de Leitura Completa do Artigo */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-article-modal-title"
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] bg-[#0e0e16] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#13131d] border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1">
                  <span className="text-purple-300 font-medium">{activeArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTimeMinutes} min de leitura</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.authorName}</span>
                </div>
                <h3 id="studio-article-modal-title" className="font-cinzel text-xl font-bold text-white">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Fechar artigo"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {activeArticle.coverImage && (
                <div className="w-full max-h-72 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                  <img
                    src={activeArticle.coverImage}
                    alt={activeArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {activeArticle.subtitle && (
                <p className="text-base font-serif italic text-purple-200/90">
                  {activeArticle.subtitle}
                </p>
              )}

              <div className="text-sm sm:text-base text-zinc-200 leading-relaxed whitespace-pre-line">
                {activeArticle.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
