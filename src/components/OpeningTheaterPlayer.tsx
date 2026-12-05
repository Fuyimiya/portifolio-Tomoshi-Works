import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Music,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { OPENING_VIDEOS } from '../data/studioData';

interface OpeningTheaterPlayerProps {
  showLyrics?: boolean;
}

export const OpeningTheaterPlayer: React.FC<OpeningTheaterPlayerProps> = ({
  showLyrics = false,
}) => {
  const openingVideo = OPENING_VIDEOS[0];
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (customUrl) {
        URL.revokeObjectURL(customUrl);
      }
    };
  }, [customUrl]);

  const activeSrc = customUrl || openingVideo.src;
  const activePoster = customUrl ? undefined : openingVideo.poster;
  const activeDownloadName = 'A-Ultima-Lamina-Sombras-do-Sangue-Abertura.mp4';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setFeedback('Selecione um arquivo de vídeo válido.');
      return;
    }

    if (customUrl) {
      URL.revokeObjectURL(customUrl);
    }

    const nextUrl = URL.createObjectURL(file);
    setCustomUrl(nextUrl);
    setCustomFileName(file.name);
    setFeedback(null);
  };

  const handleRestoreOriginal = () => {
    if (customUrl) {
      URL.revokeObjectURL(customUrl);
    }
    setCustomUrl(null);
    setCustomFileName(null);
    setFeedback(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = async () => {
    if (isDownloading) return;

    if (customUrl) {
      const a = document.createElement('a');
      a.href = customUrl;
      a.download = activeDownloadName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    setIsDownloading(true);
    setFeedback(null);
    try {
      const response = await fetch(openingVideo.src);
      if (!response.ok) {
        throw new Error('Download unavailable');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = activeDownloadName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      const fallback = document.createElement('a');
      fallback.href = openingVideo.src;
      fallback.download = activeDownloadName;
      document.body.appendChild(fallback);
      fallback.click();
      fallback.remove();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFullscreen = async () => {
    const player = videoRef.current as (HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    }) | null;
    if (!player) return;

    try {
      if (player.requestFullscreen) {
        await player.requestFullscreen();
      } else if (player.webkitEnterFullscreen) {
        player.webkitEnterFullscreen();
      } else {
        setFeedback('Tela cheia indisponível neste navegador.');
      }
    } catch {
      setFeedback('Não foi possível abrir a tela cheia.');
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#1b141a] via-[#131119] to-[#0a0a0f] border border-[#66502f]/80 p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-2xl shadow-black/80">
      {/* Subtle Screentone overlay */}
      <div className="absolute inset-0 manga-dots pointer-events-none opacity-20" />

      <div className="relative z-10 space-y-6">
        {/* Cinema Header adapted with Tomoshi Works gold & crimson aesthetic */}
        <div className="text-center space-y-2 pb-2">
          <div className="text-xs uppercase tracking-[0.26em] text-[#d8b66d] font-semibold">
            Tomoshi Works apresenta
          </div>
          <h3 className="font-cinzel text-3xl sm:text-5xl font-bold text-[#f2dfb6] tracking-tight">
            A Última Lâmina
          </h3>
          <p className="text-sm sm:text-base text-[#c0b8aa]">
            Sombras do Sangue · Abertura Oficial
          </p>
        </div>

        {/* Full Widescreen 16:9 Video Player keeping the original video loaded */}
        <div className="relative rounded-2xl overflow-hidden border border-[#5c482d] bg-black shadow-2xl shadow-black/80 w-full aspect-video">
          <video
            ref={videoRef}
            key={activeSrc}
            src={activeSrc}
            poster={activePoster}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain bg-black"
          >
            Seu navegador não oferece suporte à reprodução de vídeo.
          </video>

          {/* Top Official Badge */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/90 text-white text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md shadow-md">
            <Music className="w-3.5 h-3.5" />
            <span>{customFileName ? 'Prévia Local' : 'Abertura Oficial'}</span>
          </div>
        </div>

        {/* Action Controls Bar adapted from HTML template */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#d8b66d] hover:bg-[#e5c683] disabled:opacity-60 text-[#17120a] font-bold text-sm transition-all border border-[#d8b66d] shadow-lg active:scale-[0.99]"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? 'Preparando MP4...' : 'Baixar vídeo MP4'}</span>
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-transparent hover:bg-white/5 text-[#f6f0e5] font-bold text-sm transition-all border border-[#756344] hover:border-[#d8b66d]"
          >
            <Maximize2 className="w-4 h-4 text-[#d8b66d]" />
            <span>Tela cheia</span>
          </button>

          <label className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#f6f0e5] font-semibold text-sm transition-all border border-white/15 hover:border-[#d8b66d]/60 cursor-pointer">
            <Upload className="w-4 h-4 text-[#d8b66d]" />
            <span>Escolher vídeo</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {customUrl && (
            <button
              type="button"
              onClick={handleRestoreOriginal}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-200 font-semibold text-sm transition-all border border-red-500/40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Voltar ao vídeo original</span>
            </button>
          )}
        </div>

        {feedback && (
          <p className="text-xs sm:text-sm text-[#d8b66d]" role="alert">
            {feedback}
          </p>
        )}

        {/* Helpful Mobile/Desktop Download Tip adapted from attached HTML */}
        <div className="p-4 rounded-xl border-l-[3px] border-[#d8b66d] bg-[#0d0c11] text-[#c0b8aa] text-xs sm:text-sm leading-relaxed">
          <strong className="text-[#f2dfb6]">Download:</strong> use “Baixar vídeo MP4” para salvar a abertura original diretamente. No celular, o arquivo ficará disponível na pasta de downloads ou no gerenciador de arquivos, conforme o navegador.
        </div>

        {/* Optional Official Lyrics Block (shown in AboutStudio) */}
        {showLyrics && (
          <div className="p-6 rounded-2xl bg-[#100e15]/90 border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
              <span className="text-xs uppercase tracking-wider text-[#d8b66d] font-semibold flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>Letra Oficial da Abertura</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                Symphonic Metal / Anime OST
              </span>
            </div>

            <blockquote className="space-y-1.5 text-sm sm:text-base text-zinc-200 font-serif italic leading-relaxed text-purple-100/95 pt-1">
              <p>"Por gerações um poder amaldiçoado, em suas veias um legado de dor.</p>
              <p>
                Nasce a lâmina forjada em escuridão,{' '}
                <span className="text-red-300 font-semibold">
                  seu preço: consumir o coração!
                </span>
              </p>
              <p className="pt-1 font-bold text-white">
                Em busca da Última Lâmina! A jornada final começa agora!
              </p>
              <p className="text-purple-200">
                Pelo amor! Contra as sombras do sangue! Nosso destino chama!
              </p>
              <p className="text-red-400 font-extrabold tracking-wide uppercase">
                A ÚLTIMA LÂMINA! AS SOMBRAS DO SANGUE!"
              </p>
            </blockquote>
          </div>
        )}

        <div className="text-center text-xs text-[#928a7d] pt-1">
          © Tomoshi Works · A Última Lâmina – Sombras do Sangue
        </div>
      </div>
    </div>
  );
};
