"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import gsap from "gsap";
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
import EdexBootScreen from "@/components/edex/EdexBootScreen";
import { EdexLeftPanel } from "@/components/edex/EdexLeftPanel";
import { EdexRightPanel } from "@/components/edex/EdexRightPanel";
import { EdexTerminal, type WorkspaceSection } from "@/components/edex/EdexTerminal";
import { EdexFileBrowser } from "@/components/edex/EdexFileBrowser";
import { EdexKeyboard } from "@/components/edex/EdexKeyboard";
import { SectionsArchitecture } from "@/components/SectionsArchitecture";
import { setMuted, isMuted, subscribeAudioState, playClick } from "@/lib/audioEngine";

export interface EdexWorkspaceProps {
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

type MobileTab = "terminal" | "projects" | "left" | "right";

export function EdexWorkspace({
  settings,
  projects,
  skills,
  education,
  certificates,
  participations,
  experiments,
  interests,
  musicTracks,
}: EdexWorkspaceProps) {
  const [bootPhase, setBootPhase] = useState<"booting" | "revealing" | "done">("booting");
  const [activeSection, setActiveSection] = useState<WorkspaceSection>("overview");
  const [selectedSlug, setSelectedSlug] = useState<string | undefined>(projects[0]?.slug);
  const [externalTrigger, setExternalTrigger] = useState<{ slug: string; seq: number } | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("terminal");
  const [mute, setMuteState] = useState(false);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    setMuteState(isMuted());
    return subscribeAudioState(() => setMuteState(isMuted()));
  }, []);

  // Close contact modal on Escape
  useEffect(() => {
    if (!contactOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContactOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contactOpen]);

  const handleRevealStart = useCallback(() => {
    setBootPhase("revealing");
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (workspaceRef.current) {
      gsap.to(workspaceRef.current, {
        opacity: 1,
        scale: 1,
        duration: prefersReduced ? 0.15 : 0.65,
        ease: "power3.out",
        clearProps: "transform",
      });
    }
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootPhase("done");
  }, []);

  const handleReplayBoot = useCallback(() => {
    if (workspaceRef.current) {
      gsap.killTweensOf(workspaceRef.current);
      gsap.set(workspaceRef.current, { opacity: 0, scale: 0.985 });
    }
    setContactOpen(false);
    setBootPhase("booting");
  }, []);

  const handleNavigate = useCallback((section: WorkspaceSection, slug?: string) => {
    setActiveSection(section);
    if (slug) setSelectedSlug(slug);
    if (section === "contact") {
      setContactOpen(true);
    }
  }, []);

  const handleSelectProject = useCallback((slug: string) => {
    setSelectedSlug(slug);
    setActiveSection("projects");
    seqRef.current += 1;
    setExternalTrigger({ slug, seq: seqRef.current });
    setMobileTab("terminal");
  }, []);

  const handleKeyPress = useCallback((char: string) => {
    const el = terminalInputRef.current;
    if (!el) return;
    if (char === "BACKSPACE") {
      const s = el.selectionStart ?? el.value.length;
      const v = el.value;
      el.value = v.slice(0, Math.max(0, s - 1)) + v.slice(s);
      const nativeInput = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      nativeInput?.call(el, el.value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (char === "ENTER") {
      el.form?.requestSubmit();
    } else if (char === "\t") {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    } else {
      const s = el.selectionStart ?? el.value.length;
      const v = el.value;
      el.value = v.slice(0, s) + char + v.slice(s);
      const nativeInput = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      nativeInput?.call(el, el.value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    el.focus();
  }, []);

  const toggleMute = () => {
    const next = !mute;
    setMuteState(next);
    setMuted(next);
  };

  const MOBILE_TABS: { id: MobileTab; label: string }[] = [
    { id: "terminal", label: ">_ SHELL" },
    { id: "projects", label: "PROJECTS" },
    { id: "left", label: "SYS" },
    { id: "right", label: "NET" },
  ];

  return (
    <>
      {/* Boot screen overlay */}
      {bootPhase !== "done" && (
        <EdexBootScreen
          identity={settings.hero_title || settings.name}
          location={settings.location}
          statusBadge={settings.status_badge}
          projectCount={projects.length}
          onRevealStart={handleRevealStart}
          onComplete={handleBootComplete}
        />
      )}

      {/* Subtle grid background */}
      <div className="fixed inset-0 tron-grid pointer-events-none z-0 opacity-60" />

      {/* Full screen eDEX shell (always mounted underneath boot overlay) */}
      <div
        ref={workspaceRef}
        className={`relative z-10 flex flex-col h-dvh w-screen overflow-hidden bg-[#050505] ${
          bootPhase === "booting" ? "pointer-events-none" : ""
        }`}
        style={{ opacity: 0, transform: "scale(0.985)" }}
      >
        {/* ═══ TOP BAR ═══ */}
        <header className="h-9 shrink-0 flex items-center justify-between px-3.5 border-b border-[#292929] bg-[#0B0B0B] font-mono text-[10px]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] shrink-0" />
            <span className="text-[#FFFFFF] font-medium tracking-[0.18em] uppercase shrink-0">
              ISOMER.OS
            </span>
            <span className="text-[#858585] hidden sm:inline truncate">// {settings.name}</span>
            <span className="text-[#5C5C5C] hidden md:inline shrink-0">{settings.location}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[#D0D0D0] hidden md:inline mr-1">{settings.status_badge}</span>
            <button
              type="button"
              onClick={() => {
                playClick();
                setContactOpen(true);
              }}
              className="px-2.5 py-0.5 border border-[#777777] bg-[#111111] text-[#F5F5F5] hover:border-[#FFFFFF] hover:text-[#FFFFFF] transition-colors cursor-pointer uppercase"
            >
              CONTACT
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="px-2 py-0.5 border border-[#292929] text-[#858585] hover:border-[#777777] hover:text-[#FFFFFF] transition-colors cursor-pointer uppercase"
              aria-label={mute ? "Unmute audio" : "Mute audio"}
            >
              {mute ? "🔇" : "🔊"}
            </button>
            <button
              type="button"
              onClick={handleReplayBoot}
              className="px-2 py-0.5 border border-[#292929] text-[#858585] hover:border-[#777777] hover:text-[#FFFFFF] transition-colors cursor-pointer uppercase hidden sm:inline-block"
            >
              BOOT
            </button>
            <a
              href="/admin"
              className="px-2 py-0.5 border border-[#292929] text-[#858585] hover:border-[#777777] hover:text-[#FFFFFF] transition-colors uppercase"
            >
              CMS
            </a>
          </div>
        </header>

        {/* ═══ MOBILE / TABLET TAB SWITCHER (hidden lg+) ═══ */}
        <div className="lg:hidden shrink-0 flex border-b border-[#292929] bg-[#0B0B0B]">
          {MOBILE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playClick();
                setMobileTab(t.id);
              }}
              className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-[0.14em] border-r border-[#292929] last:border-r-0 transition-colors cursor-pointer ${
                mobileTab === t.id
                  ? "text-[#FFFFFF] bg-[#111111] border-b-2 border-b-[#FFFFFF]"
                  : "text-[#858585] hover:text-[#F5F5F5]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ═══ MAIN 3-COLUMN OPERATING ENVIRONMENT ═══ */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-[260px_1fr_280px] gap-1.5 p-1.5 bg-[#050505]">
          {/* LEFT PANEL: SYS MONITOR */}
          <div className={`overflow-hidden ${mobileTab === "left" ? "block" : "hidden"} lg:block`}>
            <EdexLeftPanel name={settings.name} location={settings.location} />
          </div>

          {/* CENTRE: TERMINAL + PROJECT EXPLORER + KEYBOARD */}
          <div
            className={`overflow-hidden flex flex-col gap-1.5 ${
              mobileTab === "terminal" || mobileTab === "projects" ? "flex" : "hidden"
            } lg:flex`}
          >
            {/* Central Terminal */}
            <div
              className={`flex-1 overflow-hidden ${
                mobileTab === "projects" ? "hidden lg:flex lg:flex-col" : "flex flex-col"
              }`}
            >
              <EdexTerminal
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
                selectedSlug={selectedSlug}
                externalTrigger={externalTrigger}
                onNavigate={handleNavigate}
                onOpenContact={() => setContactOpen(true)}
                onReplayBoot={handleReplayBoot}
                terminalInputRef={terminalInputRef}
              />
            </div>

            {/* Mobile Projects Tab (replaces terminal on mobile when selected, no forced desktop keyboard) */}
            <div
              className={`flex-1 overflow-hidden ${
                mobileTab === "projects" ? "flex flex-col lg:hidden" : "hidden"
              }`}
            >
              <EdexFileBrowser
                projects={projects}
                onSelectProject={handleSelectProject}
                activeSlug={selectedSlug}
              />
            </div>

            {/* Desktop Bottom Row: Project Explorer + Virtual Keyboard */}
            <div className="hidden lg:grid grid-cols-[1.15fr_1fr] gap-1.5 h-52 shrink-0">
              <EdexFileBrowser
                projects={projects}
                onSelectProject={handleSelectProject}
                activeSlug={selectedSlug}
              />
              <EdexKeyboard onKeyPress={handleKeyPress} />
            </div>
          </div>

          {/* RIGHT PANEL: COMPACT TELEMETRY & INTERACTIVE NETWORK */}
          <div className={`overflow-hidden ${mobileTab === "right" ? "block" : "hidden"} lg:block`}>
            <EdexRightPanel
              settings={settings}
              projects={projects}
              skills={skills}
              experiments={experiments}
              musicCount={musicTracks.length}
              onNavigate={handleNavigate}
              onOpenContact={() => setContactOpen(true)}
            />
          </div>
        </div>

        {/* ═══ STATUS BAR ═══ */}
        <footer className="h-6 shrink-0 flex items-center gap-4 px-3.5 border-t border-[#292929] bg-[#0B0B0B] font-mono text-[9px] text-[#858585]">
          <span className="text-[#F5F5F5]">◉</span>
          <span className="truncate">ISOMER.OS // {settings.name}</span>
          <span className="ml-auto hidden sm:inline">{settings.location}</span>
          <span className="text-[#D0D0D0]">SUPABASE:ONLINE</span>
          <span className="text-[#858585] hidden sm:inline">{projects.length} MODULES</span>
        </footer>
      </div>

      {/* ═══ DEDICATED CONTACT TRANSMISSION OVERLAY ═══ */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 font-mono"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0B0B0B] border border-[#777777] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-[#292929] bg-[#111111] flex items-center justify-between text-[10px] tracking-[0.2em] uppercase">
              <span className="text-[#FFFFFF]">CONTACT // TRANSMISSION MODULE</span>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="text-[#858585] hover:text-[#FFFFFF] cursor-pointer"
              >
                [ESC] CLOSE
              </button>
            </div>
            <div className="max-h-[80dvh] overflow-y-auto">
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
                activeSection="contact"
                selectedProjectSlug={selectedSlug}
                onSelectSection={handleNavigate}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
