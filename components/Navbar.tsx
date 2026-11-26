"use client";

import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import type { WorkspaceSection } from "@/components/IsomerTerminal";

interface NavbarProps {
  name: string;
  location: string;
  statusBadge: string;
  sectionsVisibility?: SiteSettings["sections_visibility"];
  activeSection?: WorkspaceSection;
  onSelectSection?: (section: WorkspaceSection) => void;
  onReplayBoot?: () => void;
}

export function Navbar({
  name,
  location,
  statusBadge,
  sectionsVisibility,
  activeSection = "overview",
  onSelectSection,
  onReplayBoot,
}: NavbarProps) {
  const vis = sectionsVisibility ?? {
    projects: true,
    about: true,
    skills: true,
    education: true,
    certificates: true,
    participation: true,
    experiments: true,
    interests: true,
    spotify: true,
    contact: true,
  };

  const navItems: { id: WorkspaceSection; label: string; visible: boolean }[] = [
    { id: "overview", label: "overview", visible: true },
    { id: "projects", label: "projects", visible: vis.projects },
    { id: "about", label: "about", visible: vis.about },
    { id: "skills", label: "skills", visible: vis.skills },
    { id: "education", label: "education", visible: vis.education || vis.certificates },
    { id: "participations", label: "events", visible: vis.participation },
    { id: "experiments", label: "labs", visible: vis.experiments },
    { id: "interests", label: "logs", visible: vis.interests },
    { id: "music", label: "audio", visible: vis.spotify },
    { id: "contact", label: "contact", visible: vis.contact },
  ];

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#070908]/95 backdrop-blur-md font-mono text-xs">
      {/* Top IDE Status Bar */}
      <div className="h-11 px-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onSelectSection?.("overview")}
            className="inline-flex items-center gap-2 text-[#10B981] font-bold tracking-widest hover:text-[#34D399] transition-colors cursor-pointer shrink-0"
          >
            <span className="w-2 h-2 bg-[#10B981] rounded-full animate-pulse" />
            ISOMER.OS
          </button>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline text-white/75 truncate">
            {name} <span className="text-white/35">/ Shanid Kurikkal</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-white/50 shrink-0">
          <span className="hidden md:inline">{location}</span>
          <span className="px-2 py-0.5 border border-[#10B981]/30 bg-[#10B981]/10 text-[#34D399]">
            {statusBadge}
          </span>
          {onReplayBoot && (
            <button
              type="button"
              onClick={onReplayBoot}
              className="text-white/45 hover:text-[#10B981] transition-colors cursor-pointer"
              title="Replay initialization screen"
            >
              [BOOT]
            </button>
          )}
          <Link
            href="/admin"
            className="text-white/35 hover:text-[#10B981] transition-colors"
            title="Admin CMS"
          >
            [CMS]
          </Link>
        </div>
      </div>

      {/* IDE Module Tabs */}
      {onSelectSection && (
        <nav
          aria-label="ISOMER.OS Workspace Modules"
          className="px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-[#050505]/80"
        >
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`px-2.5 py-1 text-[11px] uppercase tracking-wider border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? "bg-[#10B981]/15 border-[#10B981]/50 text-[#34D399] font-semibold"
                      : "bg-transparent border-transparent text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </nav>
      )}
    </header>
  );
}
