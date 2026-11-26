"use client";

import type { Project } from "@/lib/types";
import { playClick } from "@/lib/audioEngine";

interface EdexFileBrowserProps {
  projects: Project[];
  onSelectProject: (slug: string) => void;
  activeSlug?: string;
}

export function EdexFileBrowser({
  projects,
  onSelectProject,
  activeSlug,
}: EdexFileBrowserProps) {
  return (
    <div className="bg-[#0B0B0B] border border-[#292929] flex flex-col h-full overflow-hidden font-mono text-[10px]">
      <div className="px-3.5 py-2 border-b border-[#292929] bg-[#111111] text-[9px] text-[#858585] uppercase tracking-[0.2em] shrink-0 flex items-center justify-between">
        <span className="text-[#F5F5F5]">PROJECT EXPLORER</span>
        <span className="text-[#5C5C5C]">~/portfolio/projects ({projects.length})</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-hide">
        {projects.length === 0 ? (
          <div className="px-2 py-4 text-[#858585] text-center">
            — no projects mounted in CMS —
          </div>
        ) : (
          projects.map((p) => {
            const isActive = activeSlug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  playClick();
                  onSelectProject(p.slug);
                }}
                className={`w-full text-left px-3 py-2 border transition-colors cursor-pointer flex flex-col gap-1 ${
                  isActive
                    ? "bg-[#111111] border-[#777777] border-l-2 border-l-[#FFFFFF]"
                    : "bg-[#080808] border-[#292929] hover:border-[#555555] hover:bg-[#0E0E0E]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] truncate ${
                      isActive ? "text-[#FFFFFF] font-medium" : "text-[#F5F5F5]"
                    }`}
                  >
                    {p.title}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[8px] px-1.5 py-0.5 bg-[#050505] border border-[#292929] text-[#858585] uppercase">
                      {p.category}
                    </span>
                    <span className="text-[8px] text-[#D0D0D0] uppercase">{p.status}</span>
                  </div>
                </div>
                <p className="text-[9px] text-[#858585] line-clamp-1">{p.description}</p>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
