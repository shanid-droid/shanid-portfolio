"use client";

import { useState } from "react";
import type {
  SiteSettings,
  Project,
  Skill,
  Education,
  Certificate,
  Participation,
  Experiment,
  Interest,
  MusicTrack,
} from "@/lib/types";
import { IsomerBootScreen } from "@/components/IsomerBootScreen";
import { IsomerTerminal, type WorkspaceSection } from "@/components/IsomerTerminal";
import { Navbar } from "@/components/Navbar";
import { SectionsArchitecture } from "@/components/SectionsArchitecture";

export interface IsomerWorkspaceProps {
  settings: SiteSettings;
  projects: Project[];
  skills: Skill[];
  education: Education[];
  certificates: Certificate[];
  participations: Participation[];
  experiments: Experiment[];
  interests: Interest[];
  musicTracks: MusicTrack[];
}

export function IsomerWorkspace({
  settings,
  projects,
  skills,
  education,
  certificates,
  participations,
  experiments,
  interests,
  musicTracks,
}: IsomerWorkspaceProps) {
  const [booted, setBooted] = useState(false);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>("overview");
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string | undefined>(
    projects[0]?.slug
  );
  const [mobilePane, setMobilePane] = useState<"terminal" | "inspector">("terminal");

  const handleNavigate = (section: WorkspaceSection, projectSlug?: string) => {
    setActiveSection(section);
    if (projectSlug) {
      setSelectedProjectSlug(projectSlug);
    }
  };

  const selectedProject =
    projects.find((p) => p.slug === selectedProjectSlug) || projects[0];

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#E6ECE9] flex flex-col">
      <div className="fixed inset-0 tech-grid opacity-40 pointer-events-none z-0" />

      {!booted && (
        <IsomerBootScreen
          identity={settings.hero_title || settings.name}
          location={settings.location}
          statusBadge={settings.status_badge}
          projectCount={projects.length}
          onComplete={() => setBooted(true)}
        />
      )}

      <Navbar
        name={settings.name}
        location={settings.location}
        statusBadge={settings.status_badge}
        sectionsVisibility={settings.sections_visibility}
        activeSection={activeSection}
        onSelectSection={(section) => {
          handleNavigate(section);
          setMobilePane("inspector");
        }}
        onReplayBoot={() => setBooted(false)}
      />

      {/* Mobile Pane Switcher */}
      <div className="relative z-10 lg:hidden px-3 pt-3 flex gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={() => setMobilePane("terminal")}
          className={`flex-1 py-2 border uppercase tracking-wider cursor-pointer ${
            mobilePane === "terminal"
              ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399] font-semibold"
              : "bg-[#0A0D0C] border-white/10 text-white/55"
          }`}
        >
          &gt;_ Terminal
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("inspector")}
          className={`flex-1 py-2 border uppercase tracking-wider cursor-pointer ${
            mobilePane === "inspector"
              ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399] font-semibold"
              : "bg-[#0A0D0C] border-white/10 text-white/55"
          }`}
        >
          GUI // {activeSection}
        </button>
      </div>

      {/* Main Minimal IDE Dashboard Grid */}
      <div className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Primary Terminal Pane */}
        <div
          className={`lg:col-span-7 ${
            mobilePane === "terminal" ? "block" : "hidden lg:block"
          }`}
        >
          <IsomerTerminal
            settings={settings}
            projects={projects}
            skills={skills}
            education={education}
            certificates={certificates}
            participations={participations}
            experiments={experiments}
            interests={interests}
            musicTracks={musicTracks}
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onReplayBoot={() => setBooted(false)}
          />
        </div>

        {/* Secondary Graphical Portfolio Inspector */}
        <aside
          className={`lg:col-span-5 bg-[#0A0D0C] border border-white/10 flex flex-col lg:h-[calc(100vh-7.5rem)] overflow-hidden ${
            mobilePane === "inspector" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="px-4 py-2.5 border-b border-white/10 bg-[#070908] flex items-center justify-between font-mono text-[11px] shrink-0">
            <span className="text-white/70 uppercase tracking-wider">
              GUI // {activeSection}
              {activeSection === "projects" && selectedProject
                ? ` (${selectedProject.slug})`
                : ""}
            </span>
            <span className="text-[#10B981]">CMS SYNCED</span>
          </div>

          <SectionsArchitecture
            settings={settings}
            projects={projects}
            skills={skills}
            education={education}
            certificates={certificates}
            participations={participations}
            experiments={experiments}
            interests={interests}
            musicTracks={musicTracks}
            activeSection={activeSection}
            selectedProjectSlug={selectedProjectSlug}
            onSelectSection={handleNavigate}
          />
        </aside>
      </div>
    </div>
  );
}
