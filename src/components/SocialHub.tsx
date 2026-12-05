import React, { useState } from 'react';
import {
  ExternalLink,
  Sparkles,
  Play,
  Video,
  Mail,
  Send,
  MessageSquare,
  CheckCircle2,
  Copy,
  Check,
  User,
  Palette,
  AlertCircle,
  Loader2,
  Globe,
} from 'lucide-react';
import { Youtube, Instagram, Github } from './BrandIcons';
import { useStudioContent, ResolvedSocialLink } from '../contexts/StudioContentContext';
import {
  subscribeNewsletter,
  submitProposal,
  PROPOSAL_TYPES,
  SocialPlatform,
} from '../services/studioDatabase';
import { formatFirestoreError } from '../firebase';

function renderPlatformIcon(platform: SocialPlatform, className = 'w-6 h-6') {
  switch (platform) {
    case 'YouTube':
      return <Youtube className={className} />;
    case 'Instagram':
      return <Instagram className={className} />;
    case 'TikTok':
      return <Video className={className} />;
    case 'Kwai':
      return <Play className={`${className} fill-current`} />;
    case 'GitHub':
      return <Github className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export const SocialHub: React.FC = () => {
  const { socialLinks } = useStudioContent();

  const [emailInput, setEmailInput] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const [proposalType, setProposalType] = useState<string>(PROPOSAL_TYPES[0]);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [proposalText, setProposalText] = useState('');
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false);
  const [proposalSubmitted, setProposalSubmitted] = useState(false);
  const [proposalError, setProposalError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const professionalLinks = socialLinks.filter((s) => s.group === 'professional');
  const channelLinks = socialLinks.filter((s) => s.group === 'channel');
  const editorialAndPartnerLinks = socialLinks.filter(
    (s) => s.group === 'editorial' || s.group === 'partner'
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubscribing) return;
    setSubscribeError(null);
    setIsSubscribed(false);
    setIsSubscribing(true);

    try {
      await subscribeNewsletter(emailInput, 'social_hub');
      setIsSubscribed(true);
      setEmailInput('');
      setTimeout(() => setIsSubscribed(false), 6000);
    } catch (err) {
      const msg = formatFirestoreError(
        err,
        'Não foi possível salvar seu e-mail agora. Tente novamente em instantes.'
      );
      setSubscribeError(msg);
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingProposal) return;
    setProposalError(null);
    setProposalSubmitted(false);
    setIsSubmittingProposal(true);

    try {
      await submitProposal({
        senderName,
        senderEmail,
        proposalType,
        message: proposalText,
      });
      setProposalSubmitted(true);
      setSenderName('');
      setSenderEmail('');
      setProposalText('');
      setTimeout(() => setProposalSubmitted(false), 7000);
    } catch (err) {
      const msg = formatFirestoreError(
        err,
        'Não foi possível registrar sua proposta agora. Tente novamente em instantes.'
      );
      setProposalError(msg);
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  const handleCopyProposal = () => {
    const formatted = `[PROPOSTA / COLABORAÇÃO - TOMOSHI WORKS]
Tipo: ${proposalType}
Nome/Projeto: ${senderName || 'Não informado'}
E-mail: ${senderEmail || 'Não informado'}
Mensagem:
${proposalText || 'Olá Tomoshi, gostaria de propor uma colaboração criativa...'}`;

    navigator.clipboard.writeText(formatted);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  const renderChannelCard = (ch: ResolvedSocialLink) => {
    if (ch.platform === 'YouTube') {
      return (
        <div
          key={ch.id}
          className="bg-gradient-to-br from-[#180e14] via-[#101018] to-[#0d0d14] rounded-3xl p-6 sm:p-7 border border-red-500/30 hover:border-red-400/60 transition-all duration-300 shadow-xl shadow-red-950/30 relative overflow-hidden flex flex-col justify-between group"
        >
          <div className="absolute inset-0 manga-dots pointer-events-none opacity-20" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-[11px] font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>YouTube Oficial</span>
              </div>
              <span className="font-kanji text-xs text-zinc-400">公式チャンネル</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-900/50 shrink-0 group-hover:scale-105 transition-transform">
                <Youtube className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-cinzel text-xl font-bold text-white">{ch.name}</h3>
                <p className="text-xs font-mono text-red-300 mt-0.5">{ch.handle}</p>
              </div>
            </div>

            <p className="text-zinc-300 text-sm leading-relaxed">{ch.description}</p>
          </div>

          <div className="relative z-10 pt-5 mt-5 border-t border-white/10 flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">Vídeos e análises</span>
            <a
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-all border border-white/20"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{ch.ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      );
    }

    if (ch.platform === 'Instagram') {
      return (
        <div
          key={ch.id}
          className="bg-gradient-to-br from-[#1c1214] via-[#141018] to-[#0c0c14] rounded-3xl p-6 sm:p-7 border border-rose-500/30 hover:border-rose-400/60 transition-all duration-300 shadow-xl shadow-rose-950/20 flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <span className="px-3 py-1 rounded-full bg-rose-950/60 border border-rose-700/50 text-[11px] font-semibold text-rose-300">
                Instagram do Canal
              </span>
              <span className="text-xs text-zinc-400 font-kanji">公式SNS</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 via-rose-500 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-red-900/40 shrink-0 group-hover:scale-105 transition-transform">
                <Instagram className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-cinzel text-xl font-bold text-white">{ch.name}</h3>
                <p className="text-xs font-mono text-rose-300 mt-0.5">{ch.handle}</p>
              </div>
            </div>

            <p className="text-zinc-300 text-sm leading-relaxed">{ch.description}</p>
          </div>

          <div className="pt-5 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">Novidades e bastidores</span>
            <a
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 text-xs font-semibold text-rose-200 transition-colors border border-rose-500/35"
            >
              <span>{ch.ctaText || `Abrir ${ch.handle}`}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      );
    }

    if (ch.platform === 'TikTok') {
      return (
        <div
          key={ch.id}
          className="bg-[#101018] rounded-3xl p-6 sm:p-7 border border-white/[0.08] hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <span className="px-3 py-1 rounded-full bg-purple-950/60 border border-purple-700/50 text-[11px] font-semibold text-purple-300">
                TikTok Oficial
              </span>
              <span className="text-xs font-kanji text-zinc-400">短編動画</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-purple-400 group-hover:text-white transition-colors shrink-0">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-cinzel text-xl font-bold text-white">{ch.name}</h3>
                <p className="text-xs font-mono text-zinc-400 mt-0.5">{ch.handle}</p>
              </div>
            </div>

            <p className="text-zinc-300 text-sm leading-relaxed">{ch.description}</p>
          </div>

          <div className="pt-5 mt-5 border-t border-white/[0.06] flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">Vídeos curtos & reels</span>
            <a
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors border border-white/10"
            >
              <span>{ch.ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      );
    }

    if (ch.platform === 'Kwai') {
      return (
        <div
          key={ch.id}
          className="bg-[#101018] rounded-3xl p-6 sm:p-7 border border-white/[0.08] hover:border-orange-500/40 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <span className="px-3 py-1 rounded-full bg-orange-950/60 border border-orange-700/50 text-[11px] font-semibold text-orange-300">
                Kwai Oficial
              </span>
              <span className="text-xs font-kanji text-zinc-400">動画配信</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-orange-400 group-hover:text-white transition-colors shrink-0">
                <Play className="w-6 h-6 fill-current" />
              </div>
              <div className="min-w-0">
                <h3 className="font-cinzel text-xl font-bold text-white">{ch.name}</h3>
                <p className="text-xs font-mono text-zinc-400 truncate mt-0.5">{ch.handle}</p>
              </div>
            </div>

            <p className="text-zinc-300 text-sm leading-relaxed">{ch.description}</p>
          </div>

          <div className="pt-5 mt-5 border-t border-white/[0.06] flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">Conteúdos no Kwai</span>
            <a
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors border border-white/10"
            >
              <span>{ch.ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      );
    }

    return (
      <div
        key={ch.id}
        className="bg-[#101018] rounded-3xl p-6 sm:p-7 border border-white/[0.08] hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between group"
      >
        <div>
          <div className="flex items-center justify-between mb-5">
            <span className="px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-700/50 text-[11px] font-semibold text-cyan-300">
              {ch.platform}
            </span>
            <span className="text-xs font-kanji text-zinc-400">公式リンク</span>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-cyan-400 group-hover:text-white transition-colors shrink-0">
              {renderPlatformIcon(ch.platform, 'w-6 h-6')}
            </div>
            <div className="min-w-0">
              <h3 className="font-cinzel text-xl font-bold text-white">{ch.name}</h3>
              <p className="text-xs font-mono text-zinc-400 truncate mt-0.5">{ch.handle}</p>
            </div>
          </div>

          <p className="text-zinc-300 text-sm leading-relaxed">{ch.description}</p>
        </div>

        <div className="pt-5 mt-5 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-400">Perfil oficial</span>
          <a
            href={ch.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors border border-white/10"
          >
            <span>{ch.ctaText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <section id="redes" className="py-24 relative overflow-hidden bg-[#09090e] border-t border-white/[0.06]">
      {/* Background Ambience */}
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[350px] bg-red-950/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[400px] bg-purple-950/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        {/* Section Header */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-2">
            <span className="font-kanji text-sm text-red-300">公式SNS</span>
            <span>REDES SOCIAIS & CONTATO OFICIAL</span>
          </div>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Redes Sociais da Tomoshi Works
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
            Acompanhe os canais oficiais no YouTube, Instagram, TikTok e Kwai, fique por dentro dos lançamentos da HQ e utilize este espaço para contato profissional e propostas criativas.
          </p>
        </div>

        {/* 1. Tomoshi Works — Perfil Profissional Individual */}
        {professionalLinks.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-pink-400 font-semibold">
              <User className="w-4 h-4 text-pink-400" />
              <span>Tomoshi Works · Perfil Profissional do Autor</span>
            </div>

            {professionalLinks.map((prof) => (
              <a
                key={prof.id}
                href={prof.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1b1018] via-[#12101a] to-[#0c0c14] border border-pink-500/30 hover:border-pink-500/70 transition-all duration-300 shadow-xl shadow-pink-950/20 hover:scale-[1.005] active:scale-[0.995]"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-900/40 shrink-0 group-hover:scale-105 transition-transform">
                      {renderPlatformIcon(prof.platform, 'w-7 h-7')}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                        <span className="px-3 py-0.5 rounded-full bg-pink-950/60 border border-pink-700/50 text-[11px] font-semibold text-pink-300">
                          {prof.platform === 'Instagram' ? 'Instagram Profissional' : prof.platform}
                        </span>
                        <span className="text-xs font-mono text-pink-400/90 font-medium">
                          {prof.handle}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white font-cinzel group-hover:text-pink-300 transition-colors">
                        {prof.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-300 mt-1.5 max-w-2xl leading-relaxed">
                        {prof.description}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-pink-600/20 group-hover:bg-pink-600/35 border border-pink-500/40 text-xs text-pink-200 font-semibold shrink-0 transition-colors">
                    <span>{prof.ctaText || `Abrir ${prof.handle}`}</span>
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* 2. Tomoshi Animes 76 — Todos os Perfis do Canal Separadamente */}
        {channelLinks.length > 0 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-red-400 font-semibold">
              <Youtube className="w-4 h-4 text-red-400" />
              <span>Tomoshi Animes 76 · Perfis Oficiais do Canal</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {channelLinks.map(renderChannelCard)}
            </div>
          </div>
        )}

        {/* 3. Atlas Dell’Arte (Atlas Sonata) & Parceiros */}
        {editorialAndPartnerLinks.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-purple-400 font-semibold">
              <Palette className="w-4 h-4 text-purple-400" />
              <span>Atlas Dell’Arte (Atlas Sonata) · Design Gráfico & Editorial da HQ</span>
            </div>

            {editorialAndPartnerLinks.map((ed) => (
              <a
                key={ed.id}
                href={ed.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#171222] via-[#12101a] to-[#0c0c14] border border-purple-500/30 hover:border-purple-400/70 transition-all duration-300 shadow-xl shadow-purple-950/20 hover:scale-[1.005] active:scale-[0.995]"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-purple-900/40 shrink-0 group-hover:scale-105 transition-transform">
                      {renderPlatformIcon(ed.platform, 'w-7 h-7')}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                        <span className="px-3 py-0.5 rounded-full bg-purple-950/60 border border-purple-700/50 text-[11px] font-semibold text-purple-300">
                          {ed.group === 'partner' ? 'Parceiro Oficial' : 'Design Gráfico & Editorial'}
                        </span>
                        <span className="text-xs font-mono text-purple-400/90 font-medium">
                          {ed.handle}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white font-cinzel group-hover:text-purple-300 transition-colors">
                        {ed.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-300 mt-1.5 max-w-2xl leading-relaxed">
                        {ed.description}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-600/20 group-hover:bg-purple-600/35 border border-purple-500/40 text-xs text-purple-200 font-semibold shrink-0 transition-colors">
                    <span>{ed.ctaText || `Abrir ${ed.handle}`}</span>
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* 4. Área de Comunicação Direta, Cadastro & Propostas */}
        <div className="pt-6 border-t border-white/[0.08]">
          <div className="max-w-3xl mb-10">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-purple-400 font-semibold mb-2">
              <span className="font-kanji text-sm text-purple-300">連絡</span>
              <span>COMUNICAÇÃO DIRETA & CADASTRO</span>
            </div>
            <h3 className="font-cinzel text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Contato, Parcerias & Atualizações
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm mt-2 max-w-xl">
              Cadastre seu e-mail para acompanhar lançamentos da Tomoshi Works ou estruture sua proposta criativa para contato direto.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cadastro de E-mail Profissional */}
            <div className="lg:col-span-5 bg-[#0f0f16] border border-white/[0.08] rounded-3xl p-7 sm:p-9 space-y-6">
              <div>
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-wider text-red-400 font-semibold mb-1">
                  <Mail className="w-4 h-4" />
                  <span>Atualizações do Estúdio</span>
                </div>
                <h4 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                  Cadastrar E-mail
                </h4>
                <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
                  Receba avisos em primeira mão sobre novas páginas da HQ, capítulos seguintes, trilhas sonoras e atualizações do universo Tomoshi Works.
                </p>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  maxLength={160}
                  required
                  disabled={isSubscribing}
                  className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-purple-500 transition-colors disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-purple-700 to-red-600 hover:from-red-500 hover:to-purple-600 text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-lg shadow-purple-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:opacity-60"
                >
                  {isSubscribing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Salvando e-mail...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Cadastrar para novidades</span>
                    </>
                  )}
                </button>
              </form>

              {subscribeError && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 flex items-center gap-2.5 text-xs text-red-200 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{subscribeError}</span>
                </div>
              )}

              {isSubscribed && (
                <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>E-mail registrado no banco do estúdio! Você receberá avisos sobre novos lançamentos.</span>
                </div>
              )}

              {/* Lista Rápida com Todos os Canais */}
              <div className="pt-6 border-t border-white/[0.06] space-y-3">
                <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block">
                  Acesso Direto a Todos os Canais
                </span>
                <div className="flex flex-col gap-2">
                  {socialLinks.map((ch) => (
                    <a
                      key={ch.id}
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] text-xs text-zinc-300 hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {ch.platform === 'Instagram' && <Instagram className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                        {ch.platform === 'YouTube' && <Youtube className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                        {ch.platform === 'TikTok' && <Video className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                        {ch.platform === 'Kwai' && <Play className="w-3.5 h-3.5 text-orange-400 shrink-0" />}
                        {ch.platform === 'GitHub' && <Github className="w-3.5 h-3.5 text-zinc-200 shrink-0" />}
                        {ch.platform === 'Outro' && <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        <span className="font-medium truncate max-w-[200px]">{ch.name}</span>
                      </div>
                      <span className="text-zinc-500 flex items-center gap-1 font-mono text-[11px] shrink-0">
                        {ch.handle}
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Estruturador de Propostas & Colaborações */}
            <div className="lg:col-span-7 bg-[#111119] border border-white/[0.08] rounded-3xl p-7 sm:p-9 space-y-6">
              <div>
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-wider text-purple-400 font-semibold mb-1">
                  <MessageSquare className="w-4 h-4" />
                  <span>Propostas & Parcerias</span>
                </div>
                <h4 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                  Propostas Artísticas & Comerciais
                </h4>
                <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
                  Interessado em cocriação, divulgações temáticas de anime, ilustrações ou parcerias? Utilize o espaço abaixo para estruturar sua proposta formatada e enviá-la via Instagram ou e-mail.
                </p>
              </div>

              <form onSubmit={handleSubmitProposal} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="proposal-sender-name"
                      className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium"
                    >
                      Seu Nome / Marca
                    </label>
                    <input
                      id="proposal-sender-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Ex: João Silva / Estúdio Criativo"
                      minLength={2}
                      maxLength={120}
                      required
                      disabled={isSubmittingProposal}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-purple-500 disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proposal-sender-email"
                      className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium"
                    >
                      E-mail para Retorno
                    </label>
                    <input
                      id="proposal-sender-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="contato@projeto.com"
                      maxLength={160}
                      required
                      disabled={isSubmittingProposal}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-purple-500 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="proposal-type"
                    className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium"
                  >
                    Tipo de Proposta
                  </label>
                  <select
                    id="proposal-type"
                    value={proposalType}
                    onChange={(e) => setProposalType(e.target.value)}
                    disabled={isSubmittingProposal}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  >
                    {PROPOSAL_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proposal-message"
                    className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium"
                  >
                    Detalhes da Mensagem / Ideia
                  </label>
                  <textarea
                    id="proposal-message"
                    rows={4}
                    value={proposalText}
                    onChange={(e) => setProposalText(e.target.value)}
                    placeholder="Descreva brevemente a proposta, objetivos e cronograma estimado..."
                    minLength={10}
                    maxLength={2000}
                    required
                    disabled={isSubmittingProposal}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-purple-500 resize-none disabled:opacity-60"
                  />
                </div>

                {proposalError && (
                  <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 flex items-center gap-2.5 text-xs text-red-200 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{proposalError}</span>
                  </div>
                )}

                {proposalSubmitted && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Proposta enviada e registrada com sucesso! A Tomoshi Works responderá pelo e-mail informado.</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyProposal}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 text-xs font-semibold uppercase tracking-wider transition-all border border-white/10"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span>Proposta Copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Proposta Formatada</span>
                      </>
                    )}
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingProposal}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-700 to-red-600 hover:from-purple-600 hover:to-red-500 text-white text-xs font-semibold uppercase tracking-wider transition-all border border-white/20 shadow-lg shadow-purple-950/30 disabled:opacity-60"
                  >
                    {isSubmittingProposal ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Enviar Proposta ao Estúdio</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
