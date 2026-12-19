"use client";

import { useState, useRef, useEffect } from "react";
import { Info } from "lucide-react";
import { MB1_T2_GLOSSARY } from "@/lib/glossary";

export type ConceptKey = keyof typeof MB1_T2_GLOSSARY;

interface CurricularTooltipProps {
  conceptKey: ConceptKey;
  label?: string;
}

export function CurricularTooltip({
  conceptKey,
  label,
}: CurricularTooltipProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  const entry = MB1_T2_GLOSSARY[conceptKey];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!entry) return <span>{label ?? conceptKey}</span>;

  return (
    <span ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline-flex items-center gap-1 border-b border-dashed border-amber-400/70 text-amber-300 transition hover:text-amber-200 focus:outline-none"
      >
        <span>{label ?? entry.term}</span>
        <Info className="h-3 w-3 shrink-0 opacity-85" />
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-xl border border-stone-700 bg-stone-900 p-3 text-left text-[11px] leading-relaxed text-stone-200 shadow-2xl"
        >
          <span className="block font-bold text-amber-300">{entry.term}</span>
          <span className="mt-1 block text-stone-300">{entry.definition}</span>
          {entry.pageRef && (
            <span className="mt-1.5 block text-[10px] font-medium text-stone-500">
              {entry.pageRef}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
