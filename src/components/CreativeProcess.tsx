import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  BookOpen,
  Compass,
  PenTool,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { CREATIVE_STEPS } from '../data/studioData';
import { SearchNavigationTarget } from '../utils/studioSearch';
import { recordRecentRead } from '../utils/readingHistory';

const iconMap: Record<string, React.ElementType> = {
  UserCheck,
  BookOpen,
  Compass,
  PenTool,
  Sparkles,
};

interface CreativeProcessProps {
  searchTarget?: SearchNavigationTarget | null;
}

export const CreativeProcess: React.FC<CreativeProcessProps> = ({ searchTarget }) => {
  const [activeStepId, setActiveStepId] = useState<string>(CREATIVE_STEPS[0].id);

  const trackStepRead = (stepId: string) => {
    const step = CREATIVE_STEPS.find((s) => s.id === stepId);
    if (!step) return;
    recordRecentRead({
      id: `process-${step.id}`,
      type: 'artigo',
      typeLabel: 'Processo Criativo',
      title: `${step.number}. ${step.title}`,
      subtitle: step.subtitle,
      tab: 'processo',
      action: { type: 'creative-step', stepId: step.id },
    });
  };

  useEffect(() => {
    if (!searchTarget || searchTarget.tab !== 'processo') return;
    if (searchTarget.action.type === 'creative-step') {
      const targetId = searchTarget.action.stepId;
      if (CREATIVE_STEPS.some((s) => s.id === targetId)) {
        setActiveStepId(targetId);
        trackStepRead(targetId);
      }
      setTimeout(() => {
        document.getElementById('processo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [searchTarget]);

  const activeStep =
    CREATIVE_STEPS.find((s) => s.id === activeStepId) || CREATIVE_STEPS[0];
  const ActiveIcon = iconMap[activeStep.iconName] || Sparkles;

  return (
    <section id="processo" className="py-24 relative overflow-hidden bg-[#07070a] border-t border-white/[0.06]">
      {/* Background Ambience */}
      <div className="absolute top-1/2 right-10 w-80 h-80 bg-red-950/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-2">
            <span className="font-kanji text-sm text-red-300">制作</span>
            <span>MÉTODOS & ARTESANATO SEQUENCIAL</span>
          </div>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Por trás das histórias
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-xl">
            Conheça as etapas do processo criativo da Tomoshi Works para transformar ideias em mangás e narrativas originais envolventes.
          </p>
        </div>

        {/* 5 Process Steps: Left Steps Navigation, Right Detailed Deep Dive */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Step Selector Buttons (Left Column) */}
          <div className="lg:col-span-5 space-y-3">
            {CREATIVE_STEPS.map((step) => {
              const Icon = iconMap[step.iconName] || Sparkles;
              const isActive = activeStepId === step.id;

              return (
                <button
                  key={step.id}
                  onClick={() => {
                    setActiveStepId(step.id);
                    trackStepRead(step.id);
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 ${
                    isActive
                      ? 'bg-[#151522] border-purple-500/50 shadow-xl shadow-purple-950/30'
                      : 'bg-[#0f0f16] border-white/[0.06] hover:bg-[#13131c] hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md ${
                        isActive
                          ? 'bg-gradient-to-r from-red-600 to-purple-600 text-white'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {step.number}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-white truncate">
                        {step.title}
                      </h4>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                  <Icon
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      isActive ? 'text-purple-400' : 'text-zinc-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Step Showcase (Right Column) */}
          <div className="lg:col-span-7 bg-[#111119] border border-white/[0.08] rounded-3xl p-8 sm:p-10 relative overflow-hidden">
            {/* Subtle Screentone in Card Background */}
            <div className="absolute inset-0 manga-dots pointer-events-none opacity-20" />

            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-red-950/60 to-purple-950/60 border border-white/10 text-purple-300">
                    <ActiveIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-purple-400 uppercase tracking-widest">
                      Etapa {activeStep.number} · Metodologia
                    </span>
                    <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mt-0.5">
                      {activeStep.title}
                    </h3>
                  </div>
                </div>

                <span className="font-kanji text-xl text-zinc-400 hidden sm:inline">
                  創作
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#161622] border border-white/[0.06]">
                <h4 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-2">
                  Visão Geral da Etapa
                </h4>
                <p className="text-zinc-200 text-base leading-relaxed">
                  {activeStep.description}
                </p>
              </div>

              {/* Key Deliverables / Details */}
              <div className="space-y-3 pt-2">
                <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block">
                  Fundamentos & Execução
                </span>
                <div className="space-y-2.5">
                  {activeStep.details.map((detail, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-zinc-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Quote */}
              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                <span>Tomoshi Works · Padrão de Produção Autoral</span>
                <span className="font-serif italic text-purple-300">
                  Histórias que ganham vida através da arte.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
