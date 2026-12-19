"use client";

import { ArrowRight } from "lucide-react";

interface FeatureItem {
  title: string;
  description: string;
}

interface TitleScreenProps {
  title: string;
  subtitle: string;
  description: string;
  features: FeatureItem[];
  coverSrc?: string;
  onStart: () => void;
}

export function TitleScreen({
  title,
  subtitle,
  description,
  features,
  coverSrc,
  onStart,
}: TitleScreenProps) {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl space-y-6">
        {coverSrc && (
          <div className="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900">
            <img
              src={coverSrc}
              alt={title}
              className="h-44 w-full object-cover sm:h-52"
            />
          </div>
        )}

        <div className="space-y-2 text-center sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            {subtitle}
          </p>
          <h1 className="text-4xl font-black tracking-tight text-stone-100 sm:text-5xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-stone-400">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-stone-800/90 bg-stone-900/70 p-3.5 space-y-1"
            >
              <h2 className="text-xs font-bold text-amber-300">{f.title}</h2>
              <p className="text-[11px] leading-relaxed text-stone-400">
                {f.description}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400"
          >
            Começar Simulação
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
