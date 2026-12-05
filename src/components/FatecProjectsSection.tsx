import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Database,
  Code2,
  FileText,
  Shield,
  Binary,
  Layers,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  Eye,
  Download,
  X,
  BookOpen,
  Palette,
  Server,
  FolderOpen,
  Sparkles,
  Images,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Volume2,
  Save,
} from 'lucide-react';
import { Github } from './BrandIcons';
import { FATEC_STUDENT_INFO, FATEC_SUBJECTS, FatecSubjectMeta } from '../data/fatecProjectsData';
import { FatecProject, FatecSubject } from '../types';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useStudioContent } from '../contexts/StudioContentContext';
import { SearchNavigationTarget } from '../utils/studioSearch';
import { recordRecentRead } from '../utils/readingHistory';

type CategoryFilter = FatecSubject | 'Todos' | 'Salvos';

interface FatecProjectsSectionProps {
  searchTarget?: SearchNavigationTarget | null;
}

export const FatecProjectsSection: React.FC<FatecProjectsSectionProps> = ({ searchTarget }) => {
  const { bookmarks, toggleBookmark, updateBookmarkNote, speakText, speechSupported } =
    useAccessibility();
  const { fatecProjects } = useStudioContent();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todos');
  const [activeModalProject, setActiveModalProject] = useState<FatecProject | null>(null);
  const [activeZoomState, setActiveZoomState] = useState<{ images: string[]; index: number; title: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  useEffect(() => {
    if (!searchTarget || searchTarget.tab !== 'fatec') return;
    if (searchTarget.action.type === 'fatec-project') {
      const targetId = searchTarget.action.projectId;
      const found = fatecProjects.find((p) => p.id === targetId);
      if (found) {
        setSelectedCategory('Todos');
        setActiveZoomState(null);
        setActiveModalProject(found);
        setTimeout(() => {
          document.getElementById('fatec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }
  }, [searchTarget, fatecProjects]);

  const savedCount = Object.keys(bookmarks).length;

  useEffect(() => {
    if (activeModalProject) {
      setNoteDraft(bookmarks[activeModalProject.id]?.note || '');
      setNoteSavedFeedback(false);
    }
  }, [activeModalProject, bookmarks]);

  useEffect(() => {
    if (!activeModalProject) return;
    const isArtIllustration =
      activeModalProject.category === 'Inteligência Artificial & Computação Visual';
    recordRecentRead({
      id: `fatec-${activeModalProject.id}`,
      type: isArtIllustration ? 'ilustracao' : 'artigo',
      typeLabel: isArtIllustration ? 'Ilustração IA' : 'Artigo & Projeto',
      title: activeModalProject.title,
      subtitle: activeModalProject.subject,
      thumbnail: activeModalProject.diagramImage,
      tab: 'fatec',
      action: { type: 'fatec-project', projectId: activeModalProject.id },
    });
  }, [activeModalProject]);

  useEffect(() => {
    if (!activeModalProject) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeZoomState) {
        setActiveModalProject(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeModalProject, activeZoomState]);

  const visibleSubjects: FatecSubjectMeta[] =
    selectedCategory === 'Todos' || selectedCategory === 'Salvos'
      ? FATEC_SUBJECTS.filter((s) => s.id !== 'Todos')
      : FATEC_SUBJECTS.filter((s) => s.id === selectedCategory);

  const totalFilteredCount =
    selectedCategory === 'Todos'
      ? fatecProjects.length
      : selectedCategory === 'Salvos'
      ? fatecProjects.filter((p) => Boolean(bookmarks[p.id])).length
      : fatecProjects.filter((p) => p.category === selectedCategory).length;

  const getCategoryIcon = (category: string, className = 'w-4 h-4') => {
    switch (category) {
      case 'Bancos de Dados & SQL':
        return <Database className={`${className} text-emerald-400`} />;
      case 'Engenharia de Software & Modelagem':
        return <Layers className={`${className} text-indigo-400`} />;
      case 'Design Digital & Front-End':
        return <Palette className={`${className} text-pink-400`} />;
      case 'Programação Web & Back-End':
        return <Server className={`${className} text-cyan-400`} />;
      case 'Inteligência Artificial & Computação Visual':
        return <Sparkles className={`${className} text-amber-400`} />;
      case 'Segurança da Informação & Redes':
        return <Shield className={`${className} text-red-400`} />;
      case 'Encontrabilidade & Arquitetura da Informação':
        return <BookOpen className={`${className} text-amber-300`} />;
      case 'Lógica de Programação & Algoritmos':
        return <Binary className={`${className} text-purple-400`} />;
      default:
        return <FileText className={`${className} text-blue-400`} />;
    }
  };

  const getCategoryAccentClasses = (category: string) => {
    switch (category) {
      case 'Bancos de Dados & SQL':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
      case 'Engenharia de Software & Modelagem':
        return 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300';
      case 'Design Digital & Front-End':
        return 'border-pink-500/30 bg-pink-500/10 text-pink-300';
      case 'Programação Web & Back-End':
        return 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300';
      case 'Inteligência Artificial & Computação Visual':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
      case 'Segurança da Informação & Redes':
        return 'border-red-500/30 bg-red-500/10 text-red-300';
      case 'Encontrabilidade & Arquitetura da Informação':
        return 'border-amber-400/30 bg-amber-400/10 text-amber-200';
      case 'Lógica de Programação & Algoritmos':
        return 'border-purple-500/30 bg-purple-500/10 text-purple-300';
      default:
        return 'border-blue-500/30 bg-blue-500/10 text-blue-300';
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const openImageZoom = (project: FatecProject, imageUrl: string) => {
    const gallery =
      project.galleryImages && project.galleryImages.length > 0
        ? project.galleryImages
        : project.diagramImage
        ? [project.diagramImage]
        : [imageUrl];
    const foundIdx = gallery.indexOf(imageUrl);
    setActiveZoomState({
      images: gallery,
      index: foundIdx >= 0 ? foundIdx : 0,
      title: project.title,
    });
  };

  useEffect(() => {
    if (!activeZoomState) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveZoomState(null);
      if (e.key === 'ArrowRight') {
        setActiveZoomState((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveZoomState((prev) =>
          prev ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length } : null
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeZoomState]);

  const renderProjectCard = (project: FatecProject) => {
    const galleryCount = project.galleryImages?.length || 0;
    const totalPdfCount = (project.pdfPath ? 1 : 0) + (project.extraPdfs?.length || 0);

    return (
      <div
        key={project.id}
        className="bg-[#0b0f17] border border-white/[0.08] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-500/40 transition-all duration-300 group shadow-lg hover:shadow-blue-950/20"
      >
        <div>
          {/* Card Preview */}
          {project.diagramImage ? (
            <div
              onClick={() => setActiveModalProject(project)}
              className="relative h-52 bg-zinc-950 border-b border-white/[0.08] overflow-hidden cursor-pointer group/thumb"
            >
              <img
                src={project.diagramImage}
                alt={project.title}
                className="w-full h-full object-cover object-top opacity-90 group-hover/thumb:opacity-100 group-hover/thumb:scale-105 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-black/15 to-transparent" />

              {galleryCount > 1 && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-sm text-[11px] font-semibold text-amber-300 border border-amber-500/30">
                  <Images className="w-3.5 h-3.5" />
                  <span>{galleryCount} imagens</span>
                </div>
              )}

              {/* Mini thumbnail strip when multiple gallery images exist */}
              {project.galleryImages && project.galleryImages.length > 1 && (
                <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-1">
                  {project.galleryImages.slice(1, 4).map((thumb, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded border border-white/25 overflow-hidden bg-black shadow-md"
                    >
                      <img src={thumb} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  {project.galleryImages.length > 4 && (
                    <div className="w-8 h-8 rounded border border-white/25 bg-black/85 text-[10px] font-bold text-white flex items-center justify-center">
                      +{project.galleryImages.length - 4}
                    </div>
                  )}
                </div>
              )}

              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-sm text-[11px] text-zinc-200 border border-white/10">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                <span>{galleryCount > 1 ? 'Abrir Galeria Completa' : 'Ver Anexo / Imagem'}</span>
              </div>
            </div>
          ) : project.codeSnippet ? (
            <div
              onClick={() => setActiveModalProject(project)}
              className="relative h-52 bg-[#06080e] p-4 font-mono text-[11px] text-zinc-400 border-b border-white/[0.08] overflow-hidden cursor-pointer group/thumb"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5 text-[10px] text-zinc-500 uppercase tracking-wider">
                <span>{project.codeLanguage?.toUpperCase() || 'CÓDIGO'}</span>
                <span className="text-cyan-400 font-semibold">{project.subject}</span>
              </div>
              <pre className="text-zinc-300 line-clamp-6 select-none opacity-85 group-hover/thumb:opacity-100 transition-opacity">
                {project.codeSnippet}
              </pre>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/40 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-sm text-[11px] text-zinc-200 border border-white/10">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span>Visualizar Código Completo</span>
              </div>
            </div>
          ) : project.pdfPath ? (
            <div
              onClick={() => setActiveModalProject(project)}
              className="relative h-52 bg-gradient-to-br from-blue-950/40 via-zinc-950 to-[#0b0f17] p-6 border-b border-white/[0.08] flex flex-col justify-between cursor-pointer group/thumb"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  {getCategoryIcon(project.category)}
                </div>
                <span className="text-xs text-zinc-500 font-mono">{project.date}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-blue-400 block mb-1">
                  Documento PDF Oficial
                </span>
                <p className="text-xs text-zinc-300 line-clamp-2">{project.subtitle}</p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 group-hover/thumb:text-white transition-colors">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Abrir Documentação Acadêmica</span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setActiveModalProject(project)}
              className="relative h-52 bg-[#0b0f17] p-6 border-b border-white/[0.08] flex flex-col justify-between cursor-pointer"
            >
              <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 w-fit">
                {getCategoryIcon(project.category)}
              </div>
              <p className="text-xs text-zinc-300 line-clamp-2">{project.subtitle}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                <span>Ver Detalhes</span>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 bg-blue-950/50 px-2.5 py-1 rounded-md border border-blue-800/40">
                {getCategoryIcon(project.category)}
                <span className="line-clamp-1">{project.subject}</span>
              </span>
              <span className="text-[11px] text-zinc-500 font-mono shrink-0">
                {project.date || project.institution}
              </span>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors leading-snug">
                {project.title}
              </h4>
              <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                {project.subtitle}
              </p>
            </div>

            <p className="text-xs text-zinc-300/80 leading-relaxed line-clamp-3">
              {project.description}
            </p>

            <ul className="space-y-1.5 pt-1">
              {project.highlights.slice(0, 3).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-zinc-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 rounded text-[11px] bg-white/[0.04] text-zinc-400 border border-white/[0.06]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveModalProject(project)}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{galleryCount > 1 ? `Ver ${galleryCount} Imagens` : 'Ver Detalhes'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  id: project.id,
                  title: project.title,
                  subject: project.subject,
                })
              }
              aria-pressed={Boolean(bookmarks[project.id])}
              aria-label={
                bookmarks[project.id]
                  ? `Remover ${project.title} dos favoritos`
                  : `Salvar ${project.title} nos favoritos`
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                bookmarks[project.id]
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white border-white/10'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${bookmarks[project.id] ? 'fill-amber-300 text-amber-300' : ''}`}
              />
              <span>{bookmarks[project.id] ? 'Salvo' : 'Salvar'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {project.pdfPath && (
              <a
                href={project.pdfPath}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-medium border border-blue-500/30 transition-colors"
                title="Baixar PDF"
              >
                <Download className="w-3 h-3" />
                <span>{totalPdfCount > 1 ? `${totalPdfCount} PDFs` : 'PDF'}</span>
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800/90 hover:bg-zinc-700 text-white text-xs font-medium border border-white/10 transition-colors shadow-sm"
                title="Acessar repositório no GitHub"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="fatec" className="py-24 bg-[#07090e] border-t border-white/[0.08] relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-widest">
            <GraduationCap className="w-4 h-4" />
            <span>Faculdade de Tecnologia de Jahu · Fatec Jahu</span>
          </div>

          <h2 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            Trabalhos Acadêmicos por Matéria
          </h2>

          <p className="text-base sm:text-lg text-zinc-400 font-light leading-relaxed">
            {FATEC_STUDENT_INFO.description}
          </p>

          {/* Academic Info Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-zinc-300">
            <span className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/10 font-medium">
              <span className="text-zinc-500 mr-1.5">Curso:</span>
              {FATEC_STUDENT_INFO.course}
            </span>
            <span className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/10 font-medium">
              <span className="text-zinc-500 mr-1.5">Autor:</span>
              {FATEC_STUDENT_INFO.author}
            </span>
            <span className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/10 font-medium">
              <span className="text-zinc-500 mr-1.5">Matérias:</span>
              {FATEC_SUBJECTS.length - 1} disciplinas
            </span>
            <a
              href={FATEC_STUDENT_INFO.githubProfile}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-zinc-800/80 hover:bg-zinc-700 text-white font-medium border border-white/10 transition-colors shadow-sm"
            >
              <Github className="w-4 h-4 text-white" />
              <span>GitHub: Fuyimiya/Fujimiya</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </div>
        </div>

        {/* Filter Categories Bar */}
        <div className="space-y-3 mb-12">
          <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5 text-blue-400">
              <FolderOpen className="w-4 h-4" />
              <span>Filtrar ou Navegar por Matéria</span>
            </span>
            <span>
              {totalFilteredCount} trabalhos · {visibleSubjects.length}{' '}
              {visibleSubjects.length === 1 ? 'matéria exibida' : 'matérias separadas'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-start lg:justify-center gap-2 pb-2">
            {FATEC_SUBJECTS.map((sub) => {
              const isActive = selectedCategory === sub.id;
              const count =
                sub.id === 'Todos'
                  ? fatecProjects.length
                  : fatecProjects.filter((p) => p.category === sub.id).length;

              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedCategory(sub.id as CategoryFilter)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all border flex items-center gap-2 ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/30 font-semibold'
                      : 'bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06] border-white/[0.08]'
                  }`}
                >
                  {sub.id !== 'Todos' && getCategoryIcon(sub.id, 'w-3.5 h-3.5')}
                  <span>{sub.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      isActive ? 'bg-blue-800 text-white' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedCategory('Salvos')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all border flex items-center gap-2 ${
                selectedCategory === 'Salvos'
                  ? 'bg-amber-600 text-white border-amber-400 shadow-lg shadow-amber-900/30 font-semibold'
                  : 'bg-white/[0.03] text-amber-300 hover:text-white hover:bg-white/[0.06] border-amber-500/25'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Meus Salvos</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  selectedCategory === 'Salvos'
                    ? 'bg-amber-800 text-white'
                    : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {savedCount}
              </span>
            </button>
          </div>
        </div>

        {/* SEPARATED SUBJECT SECTIONS */}
        <div className="space-y-16">
          {selectedCategory === 'Salvos' && savedCount === 0 && (
            <div className="rounded-3xl bg-[#090d16]/90 border border-white/10 p-10 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-amber-400 mx-auto" />
              <h3 className="font-cinzel text-xl font-bold text-white">
                Nenhum trabalho salvo ainda
              </h3>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                Clique em &ldquo;Salvar&rdquo; em qualquer projeto acadêmico para organizar seus favoritos e anotações de estudo.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Todos')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                Explorar todas as matérias
              </button>
            </div>
          )}

          {visibleSubjects.map((subjectMeta, idx) => {
            const subjectProjects = fatecProjects.filter((p) =>
              selectedCategory === 'Salvos'
                ? p.category === subjectMeta.id && Boolean(bookmarks[p.id])
                : p.category === subjectMeta.id
            );
            if (subjectProjects.length === 0) return null;

            return (
              <div
                key={subjectMeta.id}
                className="rounded-3xl bg-[#090d16]/90 border border-white/[0.08] p-6 sm:p-8 shadow-xl space-y-6"
              >
                {/* Subject Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-2xl border shrink-0 ${getCategoryAccentClasses(
                        subjectMeta.id
                      )}`}
                    >
                      {getCategoryIcon(subjectMeta.id, 'w-6 h-6')}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                          Matéria {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getCategoryAccentClasses(
                            subjectMeta.id
                          )}`}
                        >
                          {subjectProjects.length}{' '}
                          {subjectProjects.length === 1 ? 'conteúdo' : 'conteúdos'}
                        </span>
                      </div>
                      <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                        {subjectMeta.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-3xl">
                        {subjectMeta.description}
                      </p>
                    </div>
                  </div>

                  {selectedCategory === 'Todos' ? (
                    <button
                      onClick={() => setSelectedCategory(subjectMeta.id)}
                      className="self-start md:self-center px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-zinc-300 hover:text-white text-xs font-medium border border-white/10 transition-colors whitespace-nowrap"
                    >
                      Focar nesta matéria
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelectedCategory('Todos')}
                      className="self-start md:self-center px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-medium border border-blue-500/30 transition-colors whitespace-nowrap"
                    >
                      Ver todas as matérias
                    </button>
                  )}
                </div>

                {/* Subject Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {subjectProjects.map(renderProjectCard)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner with Academic Credentials */}
        <div className="mt-16 p-8 rounded-2xl bg-gradient-to-r from-blue-950/40 via-[#0d131f] to-zinc-950 border border-blue-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
              <GraduationCap className="w-4 h-4" />
              <span>Formação Superior · FATEC Jaú</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Sistemas para Internet — Faculdade de Tecnologia de Jahu
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Acervo de trabalhos acadêmicos de Josué Rodrigues dos Santos separados por disciplina, contemplando bancos de dados, engenharia de software, design digital, PHP/MySQL, IA generativa visual, cibersegurança, encontrabilidade e lógica.
            </p>
          </div>

          <a
            href={FATEC_STUDENT_INFO.githubProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-950/50 hover:scale-105 shrink-0"
          >
            <Github className="w-5 h-5" />
            <span>Perfil no GitHub</span>
            <ExternalLink className="w-4 h-4 opacity-75" />
          </a>
        </div>
      </div>

      {/* Modal de Detalhes do Projeto */}
      {activeModalProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fatec-modal-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setActiveModalProject(null)}
        >
          <div
            className="bg-[#0c101a] border border-blue-500/30 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 sticky top-0 bg-[#0c101a]/95 backdrop-blur-md z-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20">
                    {activeModalProject.category}
                  </span>
                  <span className="text-xs text-zinc-400">
                    Matéria: {activeModalProject.subject}
                  </span>
                  {activeModalProject.professor && (
                    <span className="text-xs text-blue-300 font-mono">
                      · {activeModalProject.professor}
                    </span>
                  )}
                </div>
                <h3 id="fatec-modal-title" className="text-xl sm:text-2xl font-bold text-white">
                  {activeModalProject.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Autor: {activeModalProject.author} · {activeModalProject.institution}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${activeModalProject.title}. Matéria: ${activeModalProject.subject}. ${activeModalProject.description}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/30 text-xs font-semibold transition-colors"
                    aria-label="Ouvir descrição do projeto em voz alta"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Ouvir</span>
                  </button>
                )}

                <button
                  onClick={() => setActiveModalProject(null)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Fechar visualização"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Primary Image if no multi-image gallery */}
              {activeModalProject.diagramImage &&
                (!activeModalProject.galleryImages || activeModalProject.galleryImages.length <= 1) && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-400" />
                        <span>Diagrama / Ilustração / Registro do Trabalho</span>
                      </h4>
                      <a
                        href={activeModalProject.diagramImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                      >
                        <span>Abrir imagem original</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="bg-zinc-950 rounded-xl p-3 border border-white/10 overflow-hidden flex items-center justify-center">
                      <img
                        src={activeModalProject.diagramImage}
                        alt={activeModalProject.title}
                        className="max-h-[500px] w-auto object-contain rounded cursor-pointer hover:scale-[1.02] transition-transform"
                        onClick={() =>
                          openImageZoom(activeModalProject, activeModalProject.diagramImage!)
                        }
                      />
                    </div>
                  </div>
                )}

              {/* Full Gallery Grid (when 2+ images exist) */}
              {activeModalProject.galleryImages && activeModalProject.galleryImages.length > 1 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                      <Images className="w-4 h-4 text-amber-400" />
                      <span>
                        Galeria Completa do Conteúdo ({activeModalProject.galleryImages.length}{' '}
                        imagens — clique para ampliar)
                      </span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {activeModalProject.galleryImages.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => openImageZoom(activeModalProject, img)}
                        className="relative bg-black/70 rounded-xl border border-white/10 p-1.5 cursor-pointer hover:border-blue-400/60 transition-all group overflow-hidden"
                      >
                        <img
                          src={img}
                          alt={`${activeModalProject.title} - Imagem ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-40 object-cover rounded-lg group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-2.5 right-2.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-zinc-200 border border-white/15">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Code Snippet Display */}
              {activeModalProject.codeSnippet && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-cyan-400" />
                      <span>
                        Código Fonte / Script ({activeModalProject.codeLanguage?.toUpperCase() || 'SQL'})
                      </span>
                    </h4>
                    <button
                      onClick={() => handleCopyCode(activeModalProject.codeSnippet!)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-xs text-zinc-300 hover:text-white transition-colors border border-white/10"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Código</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-[#05070c] p-4 rounded-xl text-xs sm:text-sm font-mono text-cyan-300/90 border border-white/10 overflow-x-auto leading-relaxed max-h-80">
                    <code>{activeModalProject.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* PDF Documents (primary + extraPdfs) */}
              {(activeModalProject.pdfPath ||
                (activeModalProject.extraPdfs && activeModalProject.extraPdfs.length > 0)) && (
                <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/20 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-blue-400 shrink-0" />
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          Documentação Acadêmica em PDF
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Arquivos oficiais disponíveis para leitura e download.
                        </p>
                      </div>
                    </div>
                    {activeModalProject.pdfPath && (
                      <a
                        href={activeModalProject.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shadow-md whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar PDF Principal</span>
                      </a>
                    )}
                  </div>

                  {activeModalProject.extraPdfs && activeModalProject.extraPdfs.length > 0 && (
                    <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
                      {activeModalProject.extraPdfs.map((pdf) => (
                        <a
                          key={pdf.path}
                          href={pdf.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-blue-200 text-xs border border-blue-400/25 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-blue-400" />
                          <span>{pdf.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Full Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Descrição do Trabalho
                </h4>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {activeModalProject.description}
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Pontos Desenvolvidos & Aprendizado
                </h4>
                <ul className="space-y-2">
                  {activeModalProject.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technologies */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Tecnologias & Metodologias
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeModalProject.technologies.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-md text-xs bg-white/[0.05] text-zinc-300 border border-white/10"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              {/* Favorito & Anotação Pessoal de Estudo (sincronizada no Firebase) */}
              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                      Favorito & Anotação Pessoal de Estudo
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        id: activeModalProject.id,
                        title: activeModalProject.title,
                        subject: activeModalProject.subject,
                      })
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      bookmarks[activeModalProject.id]
                        ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                        : 'bg-white/5 hover:bg-white/10 text-zinc-300 border-white/15'
                    }`}
                  >
                    {bookmarks[activeModalProject.id] ? 'Remover dos Salvos' : 'Salvar Projeto'}
                  </button>
                </div>

                {bookmarks[activeModalProject.id] && (
                  <div className="space-y-2">
                    <label
                      htmlFor="fatec-bookmark-note"
                      className="block text-[11px] text-zinc-400"
                    >
                      Anotação privada (até 500 caracteres):
                    </label>
                    <textarea
                      id="fatec-bookmark-note"
                      rows={2}
                      maxLength={500}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Escreva lembretes ou observações sobre este trabalho..."
                      className="w-full rounded-xl bg-[#070a12] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-zinc-500 font-mono">
                        {noteDraft.length}/500
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateBookmarkNote(activeModalProject.id, noteDraft);
                          setNoteSavedFeedback(true);
                          setTimeout(() => setNoteSavedFeedback(false), 2500);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{noteSavedFeedback ? 'Anotação Salva!' : 'Salvar Anotação'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-500">
                Fatec Jahu · Josué Rodrigues dos Santos
              </span>
              <button
                onClick={() => setActiveModalProject(null)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zoom Modal de Imagem com Navegação */}
      {activeZoomState && (
        <div
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setActiveZoomState(null)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-xs text-zinc-300 px-1">
              <span className="font-medium truncate">
                {activeZoomState.title} ({activeZoomState.index + 1} de{' '}
                {activeZoomState.images.length})
              </span>
              <button
                onClick={() => setActiveZoomState(null)}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Fechar zoom"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative flex items-center justify-center w-full">
              {activeZoomState.images.length > 1 && (
                <button
                  onClick={() =>
                    setActiveZoomState((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index - 1 + prev.images.length) % prev.images.length,
                          }
                        : null
                    )
                  }
                  className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-black/75 hover:bg-black text-white border border-white/20 transition-colors z-10"
                  aria-label="Imagem anterior"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <img
                src={activeZoomState.images[activeZoomState.index]}
                alt={`${activeZoomState.title} - Imagem ${activeZoomState.index + 1}`}
                className="max-h-[82vh] max-w-full object-contain rounded-lg border border-white/20 shadow-2xl"
              />

              {activeZoomState.images.length > 1 && (
                <button
                  onClick={() =>
                    setActiveZoomState((prev) =>
                      prev
                        ? { ...prev, index: (prev.index + 1) % prev.images.length }
                        : null
                    )
                  }
                  className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-black/75 hover:bg-black text-white border border-white/20 transition-colors z-10"
                  aria-label="Próxima imagem"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
