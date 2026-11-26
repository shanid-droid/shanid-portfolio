"use client";

import { useState, useRef, useEffect } from "react";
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

interface IsomerTerminalProps {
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
  onNavigate: (section: WorkspaceSection, projectSlug?: string) => void;
  onReplayBoot: () => void;
}

const BASE_COMMANDS = [
  "help",
  "whoami",
  "about",
  "neofetch",
  "ls",
  "cd",
  "projects",
  "open",
  "cat",
  "skills",
  "experiments",
  "education",
  "participations",
  "interests",
  "music",
  "contact",
  "clear",
  "boot",
];

const QUICK_CHIPS = ["help", "projects", "skills", "experiments", "music", "contact", "clear"];

export function IsomerTerminal({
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
  onNavigate,
  onReplayBoot,
}: IsomerTerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [lines, setLines] = useState<TerminalLine[]>(() => [
    {
      id: "init-1",
      type: "accent",
      text: `ISOMER.OS Shell v2.6 // ${settings.name} (Shanid Kurikkal)`,
    },
    {
      id: "init-2",
      type: "muted",
      text: `Type "help" for commands, "projects" to list works, or use [TAB] to autocomplete.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lineCounterRef = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const appendLines = (newLines: Omit<TerminalLine, "id">[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((line) => {
        lineCounterRef.current += 1;
        return { ...line, id: `line-${lineCounterRef.current}` };
      }),
    ]);
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIndex(-1);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(" ").trim().toLowerCase();

    if (cmd === "clear") {
      setLines([]);
      return;
    }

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
        { type: "accent", text: "AVAILABLE COMMANDS:" },
        { type: "output", text: "  whoami / about      - Identity & bio (syncs GUI)" },
        { type: "output", text: "  neofetch            - System & CMS telemetry" },
        { type: "output", text: "  ls                  - List available portfolio modules" },
        { type: "output", text: "  projects            - List all published projects" },
        { type: "output", text: "  cat <slug>          - Inspect project details by slug" },
        { type: "output", text: "  open <module|slug>  - Switch GUI inspector to module or project" },
        { type: "output", text: "  skills              - List technical skills by category" },
        { type: "output", text: "  experiments         - List AI & ongoing experiments" },
        { type: "output", text: "  education           - Academic history & certificates" },
        { type: "output", text: "  participations      - Hackathons, residencies & events" },
        { type: "output", text: "  interests           - Hobbies, interests & memories" },
        { type: "output", text: "  music               - Playlist tracks in CMS" },
        { type: "output", text: "  contact             - Open contact channel & links" },
        { type: "output", text: "  clear | boot        - Clear console or replay boot screen" },
      ]);
      return;
    }

    if (cmd === "whoami" || cmd === "about") {
      onNavigate("about");
      appendLines([
        headerLine,
        { type: "accent", text: `${settings.name} // Shanid Kurikkal` },
        { type: "output", text: `Role: ${settings.hero_tag}` },
        { type: "output", text: `Location: ${settings.location}` },
        { type: "output", text: `Bio: ${settings.bio}` },
      ]);
      return;
    }

    if (cmd === "neofetch" || cmd === "sysinfo") {
      onNavigate("overview");
      appendLines([
        headerLine,
        { type: "accent", text: "ISOMER.OS // SYSTEM TELEMETRY" },
        { type: "output", text: `  HOST      : ${settings.name} (${settings.nickname || "Shanid"})` },
        { type: "output", text: `  KERNEL    : Next.js 16 + Supabase CMS` },
        { type: "output", text: `  STATUS    : ${settings.status_badge}` },
        { type: "output", text: `  LOC       : ${settings.location}` },
        {
          type: "output",
          text: `  MODULES   : ${projects.length} projects | ${skills.length} skills | ${experiments.length} experiments | ${musicTracks.length} tracks`,
        },
      ]);
      return;
    }

    if (cmd === "ls") {
      const vis = settings.sections_visibility;
      const modules = [
        vis.projects && `projects/ (${projects.length})`,
        vis.about && `about/`,
        vis.skills && `skills/ (${skills.length})`,
        (vis.education || vis.certificates) && `education/ (${education.length + certificates.length})`,
        vis.participation && `participations/ (${participations.length})`,
        vis.experiments && `experiments/ (${experiments.length})`,
        vis.interests && `interests/ (${interests.length})`,
        vis.spotify && `music/ (${musicTracks.length})`,
        vis.contact && `contact/`,
      ].filter(Boolean) as string[];

      appendLines([
        headerLine,
        { type: "accent", text: "MOUNTED CMS MODULES:" },
        { type: "output", text: `  ${modules.join("   ")}` },
      ]);
      return;
    }

    if (cmd === "projects") {
      onNavigate("projects");
      appendLines([
        headerLine,
        { type: "accent", text: `PUBLISHED PROJECTS (${projects.length}):` },
        ...projects.map((p, idx) => ({
          type: "output" as const,
          text: `  [${idx + 1}] ${p.slug.padEnd(20)} ${p.title} — ${p.status}`,
        })),
        { type: "muted", text: `Tip: run "cat <slug>" or "open <slug>" to inspect a project.` },
      ]);
      return;
    }

    if (cmd === "cat" || cmd === "open" || cmd === "cd") {
      if (!arg) {
        appendLines([
          headerLine,
          { type: "error", text: `Usage: ${cmd} <section-or-project-slug>` },
        ]);
        return;
      }

      const sectionMap: Record<string, WorkspaceSection> = {
        overview: "overview",
        home: "overview",
        projects: "projects",
        about: "about",
        skills: "skills",
        education: "education",
        certificates: "education",
        participations: "participations",
        events: "participations",
        experiments: "experiments",
        interests: "interests",
        music: "music",
        spotify: "music",
        contact: "contact",
      };

      if (sectionMap[arg]) {
        onNavigate(sectionMap[arg]);
        appendLines([
          headerLine,
          { type: "accent", text: `Switched GUI inspector to [${arg}].` },
        ]);
        return;
      }

      const matchedProject = projects.find(
        (p) => p.slug.toLowerCase() === arg || p.title.toLowerCase() === arg
      );

      if (matchedProject) {
        onNavigate("projects", matchedProject.slug);
        appendLines([
          headerLine,
          { type: "accent", text: `${matchedProject.title} [${matchedProject.status}]` },
          { type: "muted", text: `Category: ${matchedProject.category}` },
          { type: "output", text: matchedProject.description },
          ...(matchedProject.tags.length > 0
            ? [{ type: "muted" as const, text: `Tags: ${matchedProject.tags.join(", ")}` }]
            : []),
          ...(matchedProject.demo_url
            ? [{ type: "output" as const, text: `Demo: ${matchedProject.demo_url}` }]
            : []),
          ...(matchedProject.repo_url
            ? [{ type: "output" as const, text: `Repo: ${matchedProject.repo_url}` }]
            : []),
        ]);
        return;
      }

      appendLines([
        headerLine,
        { type: "error", text: `Target "${arg}" not found. Try "ls" or "projects".` },
      ]);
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
        { type: "accent", text: `TECHNICAL STACK (${skills.length} skills):` },
        ...Object.entries(grouped).map(([category, items]) => ({
          type: "output" as const,
          text: `  ${category}: ${items.join(", ")}`,
        })),
      ]);
      return;
    }

    if (cmd === "experiments") {
      onNavigate("experiments");
      appendLines([
        headerLine,
        { type: "accent", text: `EXPERIMENTS & PROTOTYPES (${experiments.length}):` },
        ...(experiments.length > 0
          ? experiments.map((e) => ({
              type: "output" as const,
              text: `  • ${e.title} [${e.status}] — ${e.description}`,
            }))
          : [{ type: "muted" as const, text: "  No published experiments in CMS yet." }]),
      ]);
      return;
    }

    if (cmd === "education") {
      onNavigate("education");
      appendLines([
        headerLine,
        {
          type: "accent",
          text: `EDUCATION (${education.length}) & CERTIFICATES (${certificates.length}):`,
        },
        ...education.map((ed) => ({
          type: "output" as const,
          text: `  • ${ed.degree} @ ${ed.institution}`,
        })),
        ...certificates.map((c) => ({
          type: "output" as const,
          text: `  ✓ ${c.title} — ${c.issuer}`,
        })),
      ]);
      return;
    }

    if (cmd === "participations" || cmd === "events") {
      onNavigate("participations");
      appendLines([
        headerLine,
        { type: "accent", text: `PARTICIPATIONS (${participations.length}):` },
        ...(participations.length > 0
          ? participations.map((p) => ({
              type: "output" as const,
              text: `  • ${p.title} (${p.organization_or_event})`,
            }))
          : [{ type: "muted" as const, text: "  No published participations in CMS yet." }]),
      ]);
      return;
    }

    if (cmd === "interests") {
      onNavigate("interests");
      appendLines([
        headerLine,
        { type: "accent", text: `INTERESTS & MEMORIES (${interests.length}):` },
        ...(interests.length > 0
          ? interests.map((item) => ({
              type: "output" as const,
              text: `  • [${item.category}] ${item.title}`,
            }))
          : [{ type: "muted" as const, text: "  No published interests in CMS yet." }]),
      ]);
      return;
    }

    if (cmd === "music") {
      onNavigate("music");
      appendLines([
        headerLine,
        { type: "accent", text: `AUDIO SUBSYSTEM (${musicTracks.length} tracks):` },
        ...musicTracks.slice(0, 6).map((t, i) => ({
          type: "output" as const,
          text: `  ${String(i + 1).padStart(2, "0")}. ${t.title} — ${t.artist}`,
        })),
        ...(musicTracks.length > 6
          ? [{ type: "muted" as const, text: `  ...and ${musicTracks.length - 6} more in GUI inspector.` }]
          : []),
      ]);
      return;
    }

    if (cmd === "contact") {
      onNavigate("contact");
      appendLines([
        headerLine,
        { type: "accent", text: "CONTACT CHANNEL OPENED IN GUI INSPECTOR" },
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
    executeCommand(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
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
          "overview",
          "projects",
          "about",
          "skills",
          "education",
          "participations",
          "experiments",
          "interests",
          "music",
          "contact",
        ];
        const match = candidates.find((c) => c.startsWith(parts[1]));
        if (match) setInput(`${parts[0]} ${match}`);
      }
    }
  };

  return (
    <section
      onClick={() => inputRef.current?.focus()}
      className="bg-[#0A0D0C] border border-[#10B981]/25 flex flex-col h-[520px] lg:h-[calc(100vh-7.5rem)] cursor-text"
    >
      {/* Terminal Header */}
      <div className="px-4 py-2.5 border-b border-white/10 bg-[#070908] flex items-center justify-between font-mono text-[11px] shrink-0">
        <div className="flex items-center gap-2 text-[#34D399]">
          <span>&gt;_</span>
          <span className="uppercase tracking-wider font-semibold">isomer-shell</span>
          <span className="text-white/30">/ {activeSection}</span>
        </div>
        <span className="text-white/40">TAB: AUTOCOMPLETE</span>
      </div>

      {/* Quick Command Chips */}
      <div className="px-4 py-2 border-b border-white/5 bg-[#060807] flex items-center gap-1.5 overflow-x-auto shrink-0">
        <span className="font-mono text-[10px] text-white/35 mr-1 uppercase shrink-0">
          Quick:
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand(chip);
            }}
            className="px-2 py-0.5 font-mono text-[11px] bg-[#0F1412] border border-white/10 text-white/70 hover:border-[#10B981] hover:text-[#34D399] transition-colors cursor-pointer shrink-0"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Output Log */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 font-mono text-xs sm:text-[13px] space-y-1.5 leading-relaxed"
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={
              line.type === "command"
                ? "text-white font-semibold pt-1.5"
                : line.type === "accent"
                  ? "text-[#34D399] font-medium"
                  : line.type === "error"
                    ? "text-rose-400"
                    : line.type === "muted"
                      ? "text-white/45"
                      : "text-white/80 whitespace-pre-wrap"
            }
          >
            {line.text}
          </div>
        ))}
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={handleSubmit}
        className="px-4 py-3 border-t border-white/10 bg-[#070908] flex items-center gap-2 font-mono text-xs sm:text-[13px] shrink-0"
      >
        <span className="text-[#10B981] select-none shrink-0">shanid@isomer.os:~$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="type a command (e.g. help, projects, open skills)..."
          aria-label="ISOMER.OS terminal command input"
          className="flex-1 bg-transparent text-white placeholder:text-white/25 outline-none"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </section>
  );
}
