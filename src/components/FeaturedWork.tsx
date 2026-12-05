import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Sparkles,
  Users,
  ChevronRight,
  Layers,
  Flame,
  CheckCircle2,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
  FileText,
  Volume2,
} from 'lucide-react';
import { MAIN_PROJECT } from '../data/studioData';
import { MangaReaderModal } from './MangaReaderModal';
import { OpeningTheaterPlayer } from './OpeningTheaterPlayer';
import { Character } from '../types';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useStudioContent } from '../contexts/StudioContentContext';
import { SearchNavigationTarget } from '../utils/studioSearch';
import { recordRecentRead } from '../utils/readingHistory';
import { WorkCommentsSection } from './WorkCommentsSection';

interface FeaturedWorkProps {
  searchTarget?: SearchNavigationTarget | null;
}

export const FeaturedWork: React.FC<FeaturedWorkProps> = ({ searchTarget }) => {
  const { hqLastPage, saveHqLastPage, speakText, speechSupported } = useAccessibility();
  const { mainWork, catalogWorks, characters } = useStudioContent();
  const [selectedCharacter, setSelectedCharacter] = useState<Character>(
    characters[0] || MAIN_PROJECT.characters[0]
  );
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [coverZoomed, setCoverZoomed] = useState(false);

  useEffect(() => {
    const matched = characters.find((c) => c.id === selectedCharacter.id);
    if (matched) {
      setSelectedCharacter(matched);
    } else if (characters[0]) {
      setSelectedCharacter(characters[0]);
    }
  }, [characters, selectedCharacter.id]);

  const openReaderAt = (index: number) => {
    setActivePageIndex(index);
    setIsReaderOpen(true);
  };

  const handleMangaPageChange = useCallback(
    (pageIndex: number) => {
      saveHqLastPage(pageIndex);
      const page = MAIN_PROJECT.pages[pageIndex];
      if (page) {
        recordRecentRead({
          id: `manga-${MAIN_PROJECT.id}`,
          type: 'manga',
          typeLabel: 'Mangá',
          title: MAIN_PROJECT.title,
          subtitle: page.title,
          thumbnail: page.imageUrl,
          tab: 'obras',
          action: { type: 'hq-page', pageIndex },
          pageNumber: page.pageNumber,
          totalPages: MAIN_PROJECT.pages.length,
        });
      }
    },
    [saveHqLastPage]
  );

  useEffect(() => {
    if (!searchTarget || searchTarget.tab !== 'obras') return;
    const { action } = searchTarget;

    if (action.type === 'hq-page') {
      const clampedIdx = Math.max(0, Math.min(action.pageIndex, MAIN_PROJECT.pages.length - 1));
      setActivePageIndex(clampedIdx);
      setIsReaderOpen(true);
    } else if (action.type === 'character') {
      const char = characters.find((c) => c.id === action.characterId);
      if (char) {
        setSelectedCharacter(char);
      }
      setIsReaderOpen(false);
      setTimeout(() => {
        document.getElementById('personagens')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (action.type === 'future-work') {
      setIsReaderOpen(false);
      setTimeout(() => {
        document
          .getElementById('futuros-lancamentos')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (action.type === 'main-work') {
      setIsReaderOpen(false);
      setTimeout(() => {
        document.getElementById('obras')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [searchTarget]);

  return (
    <section id="obras" className="py-24 relative overflow-hidden bg-[#07070a]">
      {/* Background Ambience */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-red-950/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-purple-950/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-2">
              <span className="font-kanji text-sm text-red-300">血刃</span>
              <span>LANÇAMENTO OFICIAL DISPONÍVEL AGORA</span>
            </div>
            <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Obras da HQ & Mangá
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-xl">
              Criações originais da Tomoshi Works. Acompanhe o lançamento oficial de A Última Lâmina — Sombras do Sangue e as próximas histórias do universo.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-end">
            {mainWork.amazonUrl && (
              <a
                href={mainWork.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wider uppercase text-zinc-300 hover:text-white bg-[#121218] hover:bg-[#1a1a24] border border-white/10 rounded-xl transition-all shadow-md"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-red-400" />
                <span>Comprar na Amazon</span>
              </a>
            )}

            <button
              onClick={() => openReaderAt(0)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 border border-white/20 rounded-xl transition-all shadow-md"
            >
              <BookOpen className="w-4 h-4 text-purple-200" />
              <span>Ler HQ Completa ({MAIN_PROJECT.pages.length} Págs)</span>
            </button>
          </div>
        </div>

        {/* Main Work Master Showcase: Split Layout (Cover & Synopsis) */}
        <div className="bg-[#0e0e14] border border-white/[0.08] rounded-3xl p-6 sm:p-10 lg:p-12 mb-20 shadow-2xl relative overflow-hidden">
          {/* Subtle Screentone in Card Background */}
          <div className="absolute inset-0 manga-dots pointer-events-none opacity-25" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center relative z-10">
            {/* Left: Manga Tankobon Cover Image */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div
                onClick={() => openReaderAt(0)}
                className="relative group cursor-pointer max-w-[340px] sm:max-w-[380px] w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-red-950/40 transition-transform duration-300 group-hover:scale-[1.02]"
              >
                {/* Manga Volume Tag */}
                <div className="absolute top-4 left-4 z-20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white bg-red-600/90 backdrop-blur-md border border-white/20 rounded-md">
                  Lançamento Oficial
                </div>

                <div className="absolute top-4 right-4 z-20 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-200 bg-black/80 backdrop-blur-md border border-white/20 rounded-md">
                  {MAIN_PROJECT.pages.length} Páginas
                </div>

                <img
                  src={mainWork.coverImage}
                  alt={`Capa oficial de ${mainWork.title}: Yuuto e Stella em atmosfera de fantasia sombria com a lendária lâmina carmesim.`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-auto object-cover transition-transform duration-500 ${
                    coverZoomed ? 'zoom-ativo' : 'group-hover:scale-105'
                  }`}
                />

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end p-6 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold shadow-lg">
                    <BookOpen className="w-4 h-4" />
                    <span>Clique para Abrir o Leitor Online</span>
                  </div>
                </div>
              </div>

              {/* Japanese title caption + Cover Zoom Button */}
              <div className="mt-4 flex flex-col items-center gap-2 text-center">
                <span className="font-kanji text-sm text-zinc-400 tracking-widest">
                  {mainWork.japaneseTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setCoverZoomed((prev) => !prev)}
                  aria-pressed={coverZoomed}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white border border-white/10 transition-colors"
                >
                  {coverZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5 text-purple-400" />
                      <span>Reduzir Amostra da Capa</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-purple-400" />
                      <span>Ampliar Amostra da Capa</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Synopsis, Narrative Details & CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs text-red-400 uppercase tracking-widest font-semibold">
                <Flame className="w-4 h-4" />
                <span>HQ Autoral Completa · Tomoshi Works</span>
              </div>

              <h3 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
                {mainWork.title}
              </h3>

              {/* Genres without pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                {mainWork.genre.map((g, idx) => (
                  <React.Fragment key={g}>
                    <span className="text-purple-300 font-medium">{g}</span>
                    {idx < mainWork.genre.length - 1 && <span aria-hidden="true">·</span>}
                  </React.Fragment>
                ))}
              </div>

              {/* Official Synopsis & Lore from Publication */}
              <div className="p-6 rounded-2xl bg-[#14141d]/90 border border-white/[0.08] space-y-4">
                <h4 className="text-xs uppercase tracking-wider text-red-400 font-semibold flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Apresentação Oficial da HQ</span>
                </h4>
                <div className="text-zinc-200 text-sm sm:text-base leading-relaxed space-y-3 font-serif">
                  <p className="text-purple-100/95 italic">
                    Há milênios, a guerra contra o Dragão Primordial deu origem à Dark Sword: uma espada amaldiçoada cujo poder consome a alma de quem a empunha.
                  </p>
                  <p className="text-zinc-300">
                    A maldição persegue uma linhagem de guerreiros. Quando a vila de Hayato é atacada em busca desse sangue, Yuuto e Stella perdem suas famílias e encontram apoio um no outro. Crescem juntos, unidos pelo afeto e pela promessa de lutar lado a lado.
                  </p>
                  <p className="text-zinc-300">
                    Ao descobrirem a lenda da espada, partem rumo ao norte de Britânia para buscar a Última Lâmina — conscientes de que seu poder pode cobrar um preço terrível.
                  </p>
                  <p className="font-sans not-italic text-sm text-red-400 font-semibold pt-1 border-t border-white/[0.08]">
                    Uma fantasia sombria sobre amor, legado e destino.
                  </p>
                </div>
              </div>

              {/* Actions: Conhecer a obra / Abrir leitor / Comprar na Amazon */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => openReaderAt(0)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-red-600 via-purple-700 to-red-700 hover:from-red-500 hover:to-purple-600 rounded-xl transition-all shadow-lg shadow-red-950/40 hover:scale-[1.02] active:scale-[0.98] border border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Ler Agora no Navegador (23 Páginas)</span>
                </button>

                {hqLastPage > 0 && hqLastPage < MAIN_PROJECT.pages.length && (
                  <button
                    onClick={() => openReaderAt(hqLastPage)}
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-purple-200 bg-purple-900/40 hover:bg-purple-800/50 hover:text-white rounded-xl transition-all border border-purple-400/40 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  >
                    <BookOpen className="w-4 h-4 text-purple-300" />
                    <span>Continuar da Pág. {hqLastPage + 1}</span>
                  </button>
                )}

                {mainWork.amazonUrl && (
                  <a
                    href={mainWork.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-zinc-200 bg-[#171724] hover:bg-[#202030] hover:text-white rounded-xl transition-all border border-white/10 hover:border-purple-400/50 shadow-md"
                  >
                    <ShoppingBag className="w-4 h-4 text-purple-400" />
                    <span>Comprar Mangá na Amazon</span>
                  </a>
                )}

                <a
                  href="#personagens"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-purple-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ver Personagens</span>
                </a>
              </div>

              {/* Transcrição Textual Expansível para Leitores de Tela e Acessibilidade */}
              <details className="p-4 rounded-2xl bg-[#13131c] border border-white/10 text-xs sm:text-sm text-zinc-300">
                <summary className="cursor-pointer font-semibold text-purple-300 hover:text-white flex items-center justify-between gap-2 select-none">
                  <span className="inline-flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Ler audiodescrição da capa e transcrição da amostra</span>
                  </span>
                </summary>
                <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5 leading-relaxed">
                  <p>
                    <strong>Descrição da Capa:</strong> No topo, o título &ldquo;A Última Lâmina: Sombras do Sangue&rdquo; destaca-se em letras marcantes. Ao centro e primeiro plano, Yuuto e Stella aparecem em clima dramático de fantasia sombria sob luzes carmesim e violeta, acompanhados pela lendária lâmina amaldiçoada.
                  </p>
                  <p>
                    <strong>Amostra de Cenas ({MAIN_PROJECT.pages.length} páginas):</strong> A abertura apresenta a lenda do Dragão Primordial e da Dark Sword; em seguida, o ataque à vila de Hayato, o laço de sobrevivência e promessa entre Yuuto e Stella, o confronto contra Zagan e a partida rumo ao norte de Britânia.
                  </p>
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          'Audiodescrição de A Última Lâmina: Sombras do Sangue. Na capa, Yuuto e Stella aparecem em clima dramático de fantasia sombria sob luzes carmesim e violeta com a espada amaldiçoada. Há milênios, a guerra contra o Dragão Primordial deu origem à Dark Sword. Quando a vila de Hayato é atacada, Yuuto e Stella perdem suas famílias e partem rumo ao norte de Britânia para buscar a Última Lâmina.'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/35 text-xs font-semibold transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Ouvir Audiodescrição da HQ</span>
                    </button>
                  )}
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* Section: Música & Videoclipe de Abertura Oficial */}
        <div className="mb-20">
          <OpeningTheaterPlayer />
        </div>

        {/* Section: Apresentação dos Personagens */}
        <div id="personagens" className="mb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-purple-400 font-semibold mb-1">
                <Users className="w-3.5 h-3.5" />
                <span>PERSONAGENS DA OBRA</span>
              </div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
                Elenco de Personagens
              </h3>
            </div>
          </div>

          {/* Character Selector & Detailed Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Character Selector List (Left) */}
            <div className="lg:col-span-5 space-y-3">
              {characters.map((char) => {
                const isSelected = selectedCharacter.id === char.id;
                return (
                  <button
                    key={char.id}
                    onClick={() => setSelectedCharacter(char)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-center gap-4 ${
                      isSelected
                        ? 'bg-[#181824] border-purple-500/50 shadow-xl shadow-purple-950/30'
                        : 'bg-[#101017] border-white/[0.06] hover:bg-[#14141e] hover:border-white/15'
                    }`}
                  >
                    <img
                      src={char.imageUrl}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-white truncate">
                          {char.name}
                        </h4>
                        <span className="text-[11px] font-kanji text-purple-400 shrink-0">
                          {char.japaneseName}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {char.role}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected ? 'text-purple-400 translate-x-1' : 'text-zinc-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Character Spotlight Card (Right) */}
            <div className="lg:col-span-7 bg-[#111119] border border-white/[0.08] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                {/* Character Portrait */}
                <div className="w-full sm:w-52 h-64 sm:h-72 rounded-xl overflow-hidden border border-white/10 shrink-0 relative bg-black/40">
                  <img
                    src={selectedCharacter.imageUrl}
                    alt={selectedCharacter.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 text-center text-[10px] text-zinc-300 font-kanji tracking-wider bg-black/60 py-0.5 rounded backdrop-blur-xs">
                    {selectedCharacter.japaneseName}
                  </div>
                </div>

                {/* Character Bio & Traits */}
                <div className="flex-1 space-y-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-red-400 font-semibold">
                      {selectedCharacter.role}
                    </span>
                    <h4 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mt-1">
                      {selectedCharacter.name}
                    </h4>
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {selectedCharacter.description}
                  </p>

                  {/* Character Traits / Attributes */}
                  <div className="pt-2">
                    <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block mb-2">
                      Características & Papel na Trama
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedCharacter.traits.map((trait) => (
                        <div
                          key={trait}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-300"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                          <span>{trait}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Galeria de Páginas de Mangá Preview (23 Páginas) */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-1">
                <Layers className="w-3.5 h-3.5" />
                <span>EDIÇÃO COMPLETA · {MAIN_PROJECT.pages.length} PÁGINAS</span>
              </div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
                Páginas da HQ
              </h3>
            </div>
            <button
              onClick={() => openReaderAt(0)}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 hover:text-white transition-colors"
            >
              <span>Abrir no leitor interativo</span>
              <BookOpen className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Grid showing pages */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {MAIN_PROJECT.pages.map((page, idx) => (
              <div
                key={page.id}
                onClick={() => openReaderAt(idx)}
                className="group relative cursor-pointer rounded-xl overflow-hidden border border-white/10 bg-[#12121a] hover:border-red-500/60 transition-all duration-300 hover:scale-[1.03] shadow-lg"
              >
                <div className="aspect-[2/3] overflow-hidden bg-black/40">
                  <img
                    src={page.imageUrl}
                    alt={page.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent p-2.5 flex flex-col justify-end">
                  <span className="text-[10px] text-red-400 font-mono font-semibold">
                    Pág. {page.pageNumber}
                  </span>
                  <p className="text-[11px] font-medium text-white line-clamp-1 leading-snug">
                    {page.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Avaliações e Comentários da Comunidade (Firestore) */}
        <div className="mb-20">
          <WorkCommentsSection workId={MAIN_PROJECT.id} workTitle={MAIN_PROJECT.title} />
        </div>

        {/* Section: Futuras Obras e Temporadas do Universo */}
        <div id="futuros-lancamentos">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-zinc-400 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
              <span>CRONOGRAMA & EXPANSÃO DO UNIVERSO</span>
            </div>
            <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
              Próximos Lançamentos & Novas Temporadas
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              Com o lançamento oficial de A Última Lâmina — Sombras do Sangue, a Tomoshi Works planeja os próximos capítulos da saga e novas histórias em quadrinhos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {catalogWorks.map((proj) => (
              <div
                key={proj.id}
                className="p-6 sm:p-7 rounded-2xl bg-[#0f0f16] border border-white/[0.08] hover:border-purple-500/30 transition-all duration-200 relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-[11px] text-purple-400 uppercase tracking-wider font-semibold">
                      {proj.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.06] border border-white/10 text-zinc-300 whitespace-nowrap shrink-0">
                      {proj.stage}
                    </span>
                  </div>

                  <h4 className="font-cinzel text-lg sm:text-xl font-bold text-white mb-1">
                    {proj.title}
                  </h4>
                  {proj.japaneseTitle && (
                    <span className="font-kanji text-xs text-zinc-400 block mb-3">
                      {proj.japaneseTitle}
                    </span>
                  )}

                  <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed mb-6">
                    {proj.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                  <span>Tomoshi Works</span>
                  <span className="font-kanji text-zinc-400">企画進行中</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Manga Reader Modal */}
      <MangaReaderModal
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
        pages={MAIN_PROJECT.pages}
        initialPageIndex={activePageIndex}
        workTitle={MAIN_PROJECT.title}
        onPageChange={handleMangaPageChange}
      />
    </section>
  );
};
