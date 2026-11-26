"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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
import { playClick } from "@/lib/audioEngine";

export type WorkspaceSection =
  | "overview"
  | "projects"
  | "about"
  | "skills"
  | "education"
  | "participations"
  | "experiments"
  | "interests"
  | "music"
  | "contact";

interface TerminalLine {
  id: string;
  type: "command" | "output" | "accent" | "error" | "muted";
  text: string;
}

interface EdexTerminalProps {
  settings: SiteSettings;
  projects: Project[];
  skills: Skill[];
  education: Education[];
  certificates: Certificate[];
  participations: Participation[];
  experiments: Experiment[];
  interests: Interest[];
  musicTracks: MusicTrack[];
  activeSection: WorkspaceSection;
  selectedSlug?: string;
  externalTrigger?: { slug: string; seq: number } | null;
  onNavigate: (section: WorkspaceSection, projectSlug?: string) => void;
  onOpenContact: () => void;
  onReplayBoot: () => void;
  terminalInputRef?: React.RefObject<HTMLInputElement | null>;
}

const BASE_COMMANDS = [
  "help", "welcome", "home", "whoami", "about", "neofetch", "sysinfo", "ls", "cd",
  "projects", "open", "cat", "skills", "experiments", "education",
  "participations", "interests", "music", "contact", "clear", "boot",
];

const QUICK_CHIPS = ["welcome", "projects", "skills", "experiments", "music", "contact", "clear"];

const TABS = ["isomer-shell", "system-log", "neofetch"] as const;

export function EdexTerminal({
  settings,
  projects,
  skills,
  education,
  certificates,
  participations,
  experiments,
  interests,
  musicTracks,
  activeSection,
  selectedSlug,
  externalTrigger,
  onNavigate,
  onOpenContact,
  onReplayBoot,
  terminalInputRef,
}: EdexTerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [showWelcome, setShowWelcome] = useState(true);
  const [lines, setLines] = useState<TerminalLine[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const welcomeRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = terminalInputRef ?? internalInputRef;
  const lineCounterRef = useRef(0);
  const lastExternalSeqRef = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current && !showWelcome && activeTab === 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, showWelcome, activeTab]);

  // Subtle GSAP entrance for welcome environment
  useEffect(() => {
    if (!showWelcome || activeTab !== 0 || !welcomeRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".welcome-stagger",
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power2.out", clearProps: "transform" }
      );
    }, welcomeRef);
    return () => ctx.revert();
  }, [showWelcome, activeTab]);

  const appendLines = useCallback((newLines: Omit<TerminalLine, "id">[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((line) => {
        lineCounterRef.current += 1;
        return { ...line, id: `line-${lineCounterRef.current}` };
      }),
    ]);
  }, []);

  const showProjectDetail = useCallback(
    (p: Project, cmdLabel?: string) => {
      setActiveTab(0);
      setShowWelcome(false);
      onNavigate("projects", p.slug);
      appendLines([
        { type: "command", text: `shanid@isomer.os:~$ ${cmdLabel || `cat ${p.slug}`}` },
        { type: "accent", text: `PROJECT // ${p.title.toUpperCase()}` },
        { type: "output", text: `  Slug     : ${p.slug}` },
        { type: "output", text: `  Category : ${p.category}  |  Status: ${p.status.toUpperCase()}` },
        { type: "output", text: `  Summary  : ${p.description}` },
        ...(p.long_description ? [{ type: "muted" as const, text: `  Detail   : ${p.long_description}` }] : []),
        ...(p.tags?.length ? [{ type: "output" as const, text: `  Tags     : ${p.tags.join(" · ")}` }] : []),
        ...(p.demo_url ? [{ type: "accent" as const, text: `  Demo URL : ${p.demo_url}` }] : []),
        ...(p.repo_url ? [{ type: "output" as const, text: `  Repo URL : ${p.repo_url}` }] : []),
      ]);
    },
    [appendLines, onNavigate]
  );

  // Open project in terminal when selected from Project Explorer
  useEffect(() => {
    if (!externalTrigger || externalTrigger.seq === lastExternalSeqRef.current) return;
    lastExternalSeqRef.current = externalTrigger.seq;
    const found = projects.find((p) => p.slug === externalTrigger.slug);
    if (found) {
      showProjectDetail(found, `open ${found.slug}`);
    }
  }, [externalTrigger, projects, showProjectDetail]);

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setActiveTab(0);
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIndex(-1);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(" ").trim().toLowerCase();

    if (cmd === "clear") {
      setLines([]);
      setShowWelcome(true);
      return;
    }

    if (cmd === "welcome" || cmd === "home") {
      setShowWelcome(true);
      onNavigate("overview");
      return;
    }

    setShowWelcome(false);

    const headerLine: Omit<TerminalLine, "id"> = {
      type: "command",
      text: `shanid@isomer.os:~$ ${trimmed}`,
    };

    if (cmd === "boot") {
      appendLines([headerLine, { type: "accent", text: "Re-initializing ISOMER.OS bootloader..." }]);
      onReplayBoot();
      return;
    }

    if (cmd === "help") {
      appendLines([
        headerLine,
        { type: "accent", text: "AVAILABLE COMMANDS" },
        { type: "output", text: "  welcome / home  Restore ISOMER.OS welcome environment" },
        { type: "output", text: "  whoami          Developer identity & current status" },
        { type: "output", text: "  about           Full developer profile" },
        { type: "output", text: "  neofetch        System specifications & portfolio metrics" },
        { type: "output", text: "  sysinfo         Runtime & browser environment" },
        { type: "output", text: "  projects / ls   List all mounted CMS projects" },
        { type: "output", text: "  cat <slug>      Inspect full project record" },
        { type: "output", text: "  open <section>  Open module (projects, skills, music, contact)" },
        { type: "output", text: "  skills          List technical skills by category" },
        { type: "output", text: "  experiments     View R&D lab experiments" },
        { type: "output", text: "  education       Academic & certification records" },
        { type: "output", text: "  participations  Hackathons, communities & events" },
        { type: "output", text: "  interests       Research & creative focus areas" },
        { type: "output", text: "  music           Audio archive & playback" },
        { type: "output", text: "  contact         Open dedicated contact transmission modal" },
        { type: "output", text: "  clear           Clear terminal & return to welcome" },
        { type: "output", text: "  boot            Replay ISOMER.OS startup sequence" },
      ]);
      return;
    }

    if (cmd === "whoami") {
      onNavigate("about");
      appendLines([
        headerLine,
        { type: "accent", text: `${settings.name} // ${settings.hero_subtitle}` },
        { type: "output", text: `  Location : ${settings.location}` },
        { type: "output", text: `  Status   : ${settings.status_badge}` },
        { type: "output", text: `  Email    : ${settings.contact_email}` },
      ]);
      return;
    }

    if (cmd === "about") {
      onNavigate("about");
      appendLines([
        headerLine,
        { type: "accent", text: `PROFILE // ${settings.name}` },
        { type: "output", text: `  ${settings.bio}` },
        { type: "muted", text: `  Email: ${settings.contact_email} | GitHub: ${settings.github_url}` },
      ]);
      return;
    }

    if (cmd === "neofetch" || cmd === "sysinfo") {
      appendLines([
        headerLine,
        { type: "accent", text: "ISOMER.OS v2.6.0 // MONOCHROME KERNEL" },
        { type: "output", text: `  User      : ${settings.name}` },
        { type: "output", text: `  Role      : ${settings.hero_subtitle}` },
        { type: "output", text: `  Host      : Next.js 16.4.6 + Supabase SSR` },
        { type: "output", text: `  Location  : ${settings.location}` },
        { type: "output", text: `  Projects  : ${projects.length} mounted` },
        { type: "output", text: `  Skills    : ${skills.length} indexed` },
        { type: "output", text: `  Labs      : ${experiments.length} experiments` },
      ]);
      return;
    }

    if (cmd === "projects" || cmd === "ls") {
      onNavigate("projects");
      if (!projects.length) {
        appendLines([headerLine, { type: "muted", text: "No projects published in CMS." }]);
        return;
      }
      appendLines([
        headerLine,
        { type: "accent", text: `MOUNTED PROJECTS (${projects.length})` },
        ...projects.map((p) => ({
          type: "output" as const,
          text: `  [${p.status.toUpperCase().padEnd(9)}] ${p.slug.padEnd(24)} ${p.category}`,
        })),
        { type: "muted", text: `Run "cat <slug>" or select a project in the Project Explorer below.` },
      ]);
      return;
    }

    if (cmd === "cat" || cmd === "cd" || cmd === "open") {
      if (!arg) {
        appendLines([headerLine, { type: "error", text: `Usage: ${cmd} <project-slug | section>` }]);
        return;
      }
      const sections: WorkspaceSection[] = [
        "overview", "projects", "about", "skills", "education",
        "participations", "experiments", "interests", "music", "contact",
      ];
      if (arg === "contact") {
        onOpenContact();
        appendLines([headerLine, { type: "accent", text: "Opened dedicated CONTACT transmission modal." }]);
        return;
      }
      if (sections.includes(arg as WorkspaceSection)) {
        onNavigate(arg as WorkspaceSection);
        appendLines([headerLine, { type: "accent", text: `Navigated to section: ${arg.toUpperCase()}` }]);
        return;
      }
      const p = projects.find(
        (item) => item.slug.toLowerCase() === arg || item.title.toLowerCase().includes(arg)
      );
      if (!p) {
        appendLines([headerLine, { type: "error", text: `Target not found: "${arg}"` }]);
        return;
      }
      showProjectDetail(p, trimmed);
      return;
    }

    if (cmd === "skills") {
      onNavigate("skills");
      const grouped = skills.reduce<Record<string, string[]>>((acc, s) => {
        if (!acc[s.category]) acc[s.category] = [];
        acc[s.category].push(s.name);
        return acc;
      }, {});
      appendLines([
        headerLine,
        { type: "accent", text: `SKILLS INDEX (${skills.length})` },
        ...Object.entries(grouped).map(([cat, list]) => ({
          type: "output" as const,
          text: `  ${cat.padEnd(16)}: ${list.join(", ")}`,
        })),
      ]);
      return;
    }

    if (cmd === "experiments") {
      onNavigate("experiments");
      appendLines([
        headerLine,
        { type: "accent", text: `LAB EXPERIMENTS (${experiments.length})` },
        ...experiments.map((e) => ({
          type: "output" as const,
          text: `  [${e.status.toUpperCase()}] ${e.title} — ${e.description}`,
        })),
      ]);
      return;
    }

    if (cmd === "education") {
      onNavigate("education");
      appendLines([
        headerLine,
        { type: "accent", text: `EDUCATION & CERTIFICATES (${education.length + certificates.length})` },
        ...education.map((ed) => ({
          type: "output" as const,
          text: `  ${ed.degree} @ ${ed.institution} (${ed.start_date || "N/A"}–${ed.end_date || "Present"})`,
        })),
        ...certificates.map((c) => ({
          type: "muted" as const,
          text: `  [CERT] ${c.title} — ${c.issuer} (${c.issue_date || "N/A"})`,
        })),
      ]);
      return;
    }

    if (cmd === "participations") {
      onNavigate("participations");
      appendLines([
        headerLine,
        { type: "accent", text: `PARTICIPATIONS (${participations.length})` },
        ...participations.map((pt) => ({
          type: "output" as const,
          text: `  [${pt.date || "N/A"}] ${pt.title} — ${pt.organization_or_event}${pt.role_or_type ? ` (${pt.role_or_type})` : ""}`,
        })),
      ]);
      return;
    }

    if (cmd === "interests") {
      onNavigate("interests");
      appendLines([
        headerLine,
        { type: "accent", text: `RESEARCH & INTERESTS (${interests.length})` },
        ...interests.map((it) => ({
          type: "output" as const,
          text: `  • ${it.title}${it.description ? ` — ${it.description}` : ""}`,
        })),
      ]);
      return;
    }

    if (cmd === "music") {
      onNavigate("music");
      appendLines([
        headerLine,
        { type: "accent", text: `AUDIO ARCHIVE (${musicTracks.length} TRACKS)` },
        ...musicTracks.slice(0, 6).map((t) => ({
          type: "output" as const,
          text: `  ♫ ${t.title} — ${t.artist}`,
        })),
      ]);
      return;
    }

    if (cmd === "contact") {
      onOpenContact();
      appendLines([
        headerLine,
        { type: "accent", text: "CONTACT TRANSMISSION MODULE OPENED" },
        { type: "output", text: `  Email   : ${settings.contact_email}` },
        { type: "output", text: `  GitHub  : ${settings.github_url}` },
        { type: "output", text: `  LinkedIn: ${settings.linkedin_url}` },
      ]);
      return;
    }

    appendLines([
      headerLine,
      { type: "error", text: `Command not found: "${cmd}". Type "help" for available commands.` },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    playClick();
    executeCommand(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        const n = historyIndex - 1;
        setHistoryIndex(n);
        setInput(history[n]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const parts = val.split(/\s+/);
      if (parts.length === 1) {
        const match = BASE_COMMANDS.find((c) => c.startsWith(parts[0]));
        if (match) setInput(match);
      } else if (parts.length === 2 && (parts[0] === "cat" || parts[0] === "open")) {
        const candidates = [
          ...projects.map((p) => p.slug.toLowerCase()),
          "overview", "projects", "about", "skills", "education",
          "participations", "experiments", "interests", "music", "contact",
        ];
        const match = candidates.find((c) => c.startsWith(parts[1]));
        if (match) setInput(`${parts[0]} ${match}`);
      }
    }
  };

  // Activity bars derived from real CMS counts
  const maxStat = Math.max(1, projects.length, skills.length, experiments.length, musicTracks.length);
  const activitySegments = [
    { label: "PRJ", pct: Math.max(18, Math.round((projects.length / maxStat) * 100)), count: projects.length },
    { label: "SKL", pct: Math.max(18, Math.round((skills.length / maxStat) * 100)), count: skills.length },
    { label: "EXP", pct: Math.max(18, Math.round((experiments.length / maxStat) * 100)), count: experiments.length },
    { label: "EDU", pct: Math.max(18, Math.round(((education.length + certificates.length) / maxStat) * 100)), count: education.length + certificates.length },
    { label: "AUD", pct: Math.max(18, Math.round((musicTracks.length / maxStat) * 100)), count: musicTracks.length },
  ];

  return (
    <div
      className="bg-[#0B0B0B] border border-[#292929] flex flex-col h-full overflow-hidden cursor-text"
      onClick={() => resolvedInputRef.current?.focus()}
    >
      {/* Tab bar */}
      <div className="flex items-center border-b border-[#292929] bg-[#111111] shrink-0 overflow-x-auto scrollbar-hide">
        {TABS.map((tab, idx) => (
          <button
            key={tab}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              setActiveTab(idx);
            }}
            className={`px-3.5 py-2 text-[10px] font-mono uppercase tracking-[0.16em] border-r border-[#292929] transition-colors cursor-pointer shrink-0 ${
              activeTab === idx
                ? "text-[#FFFFFF] bg-[#0B0B0B] border-b-2 border-b-[#FFFFFF]"
                : "text-[#858585] hover:text-[#F5F5F5]"
            }`}
          >
            {idx === activeTab ? ">_ " : "   "}
            {tab}
          </button>
        ))}
        <div className="flex-1" />
        <span className="px-3 text-[9px] text-[#858585] shrink-0 uppercase tracking-[0.16em] hidden sm:inline">
          {activeSection}
        </span>
        <span className="px-3 text-[9px] text-[#5C5C5C] shrink-0 hidden md:inline">
          TAB:COMPLETE
        </span>
      </div>

      {/* Quick command bar */}
      <div className="px-3 py-1.5 border-b border-[#292929] bg-[#090909] flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-hide">
        <span className="font-mono text-[9px] text-[#5C5C5C] mr-1 uppercase shrink-0 tracking-[0.16em]">
          CMD:
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              executeCommand(chip);
            }}
            className="px-2 py-0.5 font-mono text-[10px] border border-[#292929] bg-[#111111] text-[#858585] hover:border-[#777777] hover:text-[#FFFFFF] transition-colors cursor-pointer shrink-0"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Main Viewport */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 font-mono terminal-output scrollbar-hide"
      >
        {/* TAB 0: ISOMER-SHELL */}
        {activeTab === 0 && showWelcome && (
          <div ref={welcomeRef} className="space-y-5 max-w-4xl">
            {/* Identity Header */}
            <div className="welcome-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#292929]">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[9px] tracking-[0.22em] text-[#858585] uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF]" />
                  <span>ISOMER.OS // WORKSTATION ENVIRONMENT</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-light tracking-[0.06em] text-[#FFFFFF]">
                  {settings.name}
                </h1>
                <p className="text-[11px] sm:text-xs text-[#D0D0D0] tracking-[0.04em]">
                  {settings.hero_subtitle}
                </p>
              </div>
              <div className="flex flex-col sm:items-end gap-1 text-[10px]">
                <span className="px-2 py-0.5 bg-[#111111] border border-[#292929] text-[#F5F5F5] tracking-[0.14em] uppercase">
                  {settings.status_badge}
                </span>
                <span className="text-[#858585]">{settings.location}</span>
              </div>
            </div>

            {/* Identity statement + System Activity */}
            <div className="welcome-stagger grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-4">
              <div className="bg-[#111111] border border-[#292929] p-3.5 space-y-2">
                <div className="text-[9px] tracking-[0.2em] text-[#858585] uppercase">
                  IDENTITY // STATEMENT
                </div>
                <p className="text-[11px] leading-relaxed text-[#D0D0D0]">
                  {settings.bio}
                </p>
              </div>

              <div className="bg-[#111111] border border-[#292929] p-3.5 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-[#858585] uppercase">
                  <span>CMS TELEMETRY</span>
                  <span className="text-[#F5F5F5]">SYNCED</span>
                </div>
                <div className="space-y-1.5">
                  {activitySegments.map((seg) => (
                    <div key={seg.label} className="flex items-center gap-2 text-[9px]">
                      <span className="w-7 text-[#858585]">{seg.label}</span>
                      <div className="flex-1 h-1 bg-[#050505] overflow-hidden">
                        <div
                          className="h-full bg-[#D0D0D0]"
                          style={{ width: `${seg.pct}%` }}
                        />
                      </div>
                      <span className="w-5 text-right text-[#F5F5F5] tabular-nums">{seg.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Featured Projects + Recent Experiments */}
            <div className="welcome-stagger grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Featured Projects */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-[#858585] uppercase">
                  <span>FEATURED PROJECTS</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playClick();
                      executeCommand("projects");
                    }}
                    className="text-[#F5F5F5] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    VIEW ALL ({projects.length}) →
                  </button>
                </div>
                <div className="space-y-1.5">
                  {projects.slice(0, 3).map((p) => {
                    const isSelected = selectedSlug === p.slug;
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClick();
                          showProjectDetail(p);
                        }}
                        className={`w-full text-left p-2.5 border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#111111] border-[#777777]"
                            : "bg-[#080808] border-[#292929] hover:border-[#777777] hover:bg-[#111111]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[#FFFFFF] truncate">
                            {p.title}
                          </span>
                          <span className="text-[8px] px-1.5 py-0.5 bg-[#050505] border border-[#292929] text-[#858585] uppercase shrink-0">
                            {p.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#858585] line-clamp-1 mt-1">
                          {p.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Experiments */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-[#858585] uppercase">
                  <span>RECENT EXPERIMENTS</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playClick();
                      executeCommand("experiments");
                    }}
                    className="text-[#F5F5F5] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    LAB INDEX ({experiments.length}) →
                  </button>
                </div>
                <div className="space-y-1.5">
                  {experiments.slice(0, 3).map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playClick();
                        executeCommand("experiments");
                      }}
                      className="w-full text-left p-2.5 bg-[#080808] border border-[#292929] hover:border-[#777777] hover:bg-[#111111] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#F5F5F5] truncate">
                          {exp.title}
                        </span>
                        <span className="text-[8px] px-1.5 py-0.5 bg-[#050505] border border-[#292929] text-[#D0D0D0] uppercase shrink-0">
                          {exp.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#858585] line-clamp-1 mt-1">
                        {exp.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Command Suggestions */}
            <div className="welcome-stagger pt-3 border-t border-[#292929] flex flex-wrap items-center gap-2 text-[10px]">
              <span className="text-[#858585] tracking-[0.14em] uppercase mr-1">
                SUGGESTED:
              </span>
              {[
                { cmd: "projects", desc: "Inspect works" },
                { cmd: "skills", desc: "Tech matrix" },
                { cmd: "music", desc: "Audio archive" },
                { cmd: "contact", desc: "Transmit inquiry" },
                { cmd: "help", desc: "All commands" },
              ].map((item) => (
                <button
                  key={item.cmd}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    executeCommand(item.cmd);
                  }}
                  className="px-2.5 py-1 bg-[#111111] border border-[#292929] hover:border-[#FFFFFF] text-[#F5F5F5] transition-colors cursor-pointer"
                >
                  <span className="text-[#FFFFFF]">{item.cmd}</span>
                  <span className="text-[#858585] ml-1.5">· {item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 0 && !showWelcome && (
          <div className="text-[11px] sm:text-[12px] space-y-1.5 leading-relaxed">
            {lines.map((line) => (
              <div
                key={line.id}
                className={
                  line.type === "command"
                    ? "text-[#FFFFFF] font-medium pt-2 border-t border-[#1A1A1A] first:border-t-0 first:pt-0"
                    : line.type === "accent"
                      ? "text-[#FFFFFF] tracking-[0.06em]"
                      : line.type === "error"
                        ? "text-[#B5B5B5]"
                        : line.type === "muted"
                          ? "text-[#858585]"
                          : "text-[#D0D0D0] whitespace-pre-wrap"
                }
              >
                {line.text}
              </div>
            ))}
          </div>
        )}

        {/* TAB 1: SYSTEM-LOG */}
        {activeTab === 1 && (
          <div className="space-y-3 text-[11px] max-w-3xl">
            <div className="text-[9px] tracking-[0.2em] text-[#858585] uppercase pb-2 border-b border-[#292929]">
              SYSTEM TELEMETRY // SUPABASE CMS SESSION LOG
            </div>
            {[
              ["[INIT]", `ISOMER.OS v2.6.0 mounted for ${settings.name}`],
              ["[GEO ]", `Active coordinate signature: ${settings.location}`],
              ["[STAT]", `Portfolio availability: ${settings.status_badge}`],
              ["[CMS ]", `Projects index synchronized (${projects.length} records)`],
              ["[CMS ]", `Skills matrix indexed (${skills.length} capabilities)`],
              ["[CMS ]", `Lab experiments mounted (${experiments.length} entries)`],
              ["[CMS ]", `Academic & certificate records (${education.length + certificates.length} entries)`],
              ["[CMS ]", `Audio archive loaded (${musicTracks.length} tracks)`],
              ["[CMD ]", `Session commands executed: ${history.length}`],
            ].map(([tag, msg], idx) => (
              <div key={idx} className="flex gap-3 leading-relaxed">
                <span className="text-[#FFFFFF] shrink-0">{tag}</span>
                <span className="text-[#D0D0D0]">{msg}</span>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: NEOFETCH */}
        {activeTab === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 items-start max-w-3xl text-[11px]">
            <pre className="text-[#F5F5F5] text-[10px] leading-tight p-3 bg-[#111111] border border-[#292929]">
{`  ___ ___  ___  __  __
 |_ _/ __|/ _ \\|  \\/  |
  | |\\__ \\ (_) | |\\/| |
 |___|___/\\___/|_|  |_|
       . O S   v 2 . 6`}
            </pre>
            <div className="space-y-1.5">
              <div className="text-[#FFFFFF] font-medium tracking-[0.12em] pb-1.5 border-b border-[#292929]">
                shanid@isomer.os
              </div>
              {[
                ["IDENTITY", settings.name],
                ["ROLE", settings.hero_subtitle],
                ["LOCATION", settings.location],
                ["STATUS", settings.status_badge],
                ["FRAMEWORK", "Next.js 16.4.6 (Turbopack)"],
                ["DATABASE", "Supabase SSR"],
                ["MODULES", `${projects.length} projects · ${skills.length} skills · ${experiments.length} labs`],
                ["CONTACT", settings.contact_email],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <span className="text-[#858585] w-24 shrink-0">{k}</span>
                  <span className="text-[#F5F5F5]">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Prompt input */}
      <form
        onSubmit={handleSubmit}
        className="px-3.5 py-2.5 border-t border-[#292929] bg-[#111111] flex items-center gap-2 font-mono text-[11px] sm:text-[12px] shrink-0"
      >
        <span className="text-[#FFFFFF] select-none shrink-0">shanid@isomer.os:~$</span>
        <input
          ref={resolvedInputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='type a command ("help", "projects", "contact")...'
          aria-label="ISOMER.OS terminal command input"
          className="flex-1 bg-transparent text-[#F5F5F5] placeholder:text-[#5C5C5C] outline-none"
          autoComplete="off"
          spellCheck={false}
        />
        <span className="terminal-cursor" style={{ width: 7, background: "#FFFFFF" }} />
      </form>
    </div>
  );
}
