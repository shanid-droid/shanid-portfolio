"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteSettings, Project } from "@/lib/types";
import type { WorkspaceSection } from "./EdexTerminal";
import { playClick } from "@/lib/audioEngine";

interface EdexRightPanelProps {
  settings: SiteSettings;
  projects: Project[];
  skills?: { name: string; category: string }[];
  experiments?: { title: string; status: string }[];
  musicCount?: number;
  onNavigate?: (section: WorkspaceSection) => void;
  onOpenContact?: () => void;
}

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
  primary?: boolean;
  section?: WorkspaceSection;
}

const NODES: GraphNode[] = [
  { id: "isomer",      x: 120, y: 100, label: "ISOMER.OS",   primary: true, section: "overview" },
  { id: "projects",    x: 42,  y: 36,  label: "PROJECTS",    section: "projects" },
  { id: "skills",      x: 198, y: 36,  label: "SKILLS",      section: "skills" },
  { id: "experiments", x: 34,  y: 138, label: "LABS",        section: "experiments" },
  { id: "music",       x: 206, y: 138, label: "AUDIO",       section: "music" },
  { id: "contact",     x: 120, y: 178, label: "CONTACT",     section: "contact" },
];

const EDGES: [string, string][] = [
  ["isomer", "projects"],
  ["isomer", "skills"],
  ["isomer", "experiments"],
  ["isomer", "music"],
  ["isomer", "contact"],
  ["projects", "experiments"],
  ["skills", "music"],
];

function nodeById(id: string) {
  return NODES.find((n) => n.id === id)!;
}

export function EdexRightPanel({
  settings,
  projects,
  skills = [],
  experiments = [],
  musicCount = 0,
  onNavigate,
  onOpenContact,
}: EdexRightPanelProps) {
  const [pulse, setPulse] = useState(0);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const pulseRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      pulseRef.current = (pulseRef.current + 1) % EDGES.length;
      setPulse(pulseRef.current);
    }, 1100);
    return () => clearInterval(id);
  }, []);

  const links = [
    { label: "GITHUB", href: settings.github_url },
    { label: "LINKEDIN", href: settings.linkedin_url },
  ];

  const handleNodeClick = (n: GraphNode) => {
    playClick();
    if (n.section === "contact") {
      onOpenContact?.();
    } else if (n.section) {
      onNavigate?.(n.section);
    }
  };

  return (
    <div className="bg-[#0B0B0B] border border-[#292929] flex flex-col h-full overflow-hidden text-[11px] font-mono">
      {/* Header */}
      <div className="px-3.5 py-2 border-b border-[#292929] bg-[#111111] text-[9px] text-[#858585] uppercase tracking-[0.22em] shrink-0 flex items-center justify-between">
        <span className="text-[#F5F5F5]">TELEMETRY // NET</span>
        <span className="text-[#D0D0D0]">SUPABASE:ONLINE</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide divide-y divide-[#292929]">
        {/* Identity & Status */}
        <div className="px-3.5 py-3 bg-[#0E0E0E] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#FFFFFF] truncate">
              {settings.name}
            </span>
            <span className="text-[8px] px-1.5 py-0.5 bg-[#111111] border border-[#292929] text-[#D0D0D0] uppercase shrink-0">
              {settings.status_badge}
            </span>
          </div>
          <div className="text-[10px] text-[#858585] truncate">{settings.hero_subtitle}</div>
        </div>

        {/* Interactive Network Graph */}
        <div className="px-3 py-3 space-y-2">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#858585]">
            <span>NODE TOPOLOGY</span>
            <span className="text-[#5C5C5C]">CLICK NODE</span>
          </div>
          <div className="bg-[#070707] border border-[#292929] p-1.5">
            <svg viewBox="0 0 240 205" className="w-full h-[185px]">
              {/* Subtle concentric reference ring */}
              <circle
                cx={120}
                cy={100}
                r={68}
                fill="none"
                stroke="#181818"
                strokeDasharray="3 4"
                strokeWidth={1}
              />

              {/* Edges */}
              {EDGES.map(([a, b], idx) => {
                const na = nodeById(a);
                const nb = nodeById(b);
                const isHovered = hoveredNode === a || hoveredNode === b;
                const active = idx === pulse || isHovered;
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={na.x}
                    y1={na.y}
                    x2={nb.x}
                    y2={nb.y}
                    stroke={isHovered ? "#FFFFFF" : active ? "#858585" : "#292929"}
                    strokeWidth={isHovered ? 1.4 : active ? 1.2 : 0.8}
                    style={{ transition: "stroke 0.25s, stroke-width 0.25s" }}
                  />
                );
              })}

              {/* Nodes */}
              {NODES.map((n) => {
                const isHover = hoveredNode === n.id;
                return (
                  <g
                    key={n.id}
                    onClick={() => handleNodeClick(n)}
                    onMouseEnter={() => setHoveredNode(n.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={n.primary ? 14 : 11}
                      fill="transparent"
                    />
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={n.primary ? 7 : isHover ? 5.5 : 4.5}
                      fill={n.primary || isHover ? "#FFFFFF" : "#111111"}
                      stroke={n.primary || isHover ? "#FFFFFF" : "#777777"}
                      strokeWidth={1.1}
                    />
                    <text
                      x={n.x}
                      y={n.y + (n.primary ? 18 : 15)}
                      textAnchor="middle"
                      fontSize={n.primary ? 7.5 : 6.8}
                      fill={n.primary || isHover ? "#FFFFFF" : "#858585"}
                      fontFamily="monospace"
                      letterSpacing="0.08em"
                    >
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* CMS Statistics */}
        <div className="px-3.5 py-3 space-y-2 bg-[#090909]">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#858585]">
            <span>CMS INVENTORY</span>
            <span className="text-[#D0D0D0]">LIVE</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: "PROJECTS", value: projects.length, section: "projects" as WorkspaceSection },
              { label: "SKILLS", value: skills.length, section: "skills" as WorkspaceSection },
              { label: "LABS", value: experiments.length, section: "experiments" as WorkspaceSection },
              { label: "AUDIO", value: musicCount, section: "music" as WorkspaceSection },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => {
                  playClick();
                  onNavigate?.(stat.section);
                }}
                className="p-2 bg-[#111111] border border-[#292929] hover:border-[#777777] text-left transition-colors cursor-pointer"
              >
                <div className="text-[8px] text-[#858585] tracking-[0.15em]">{stat.label}</div>
                <div className="text-sm font-light text-[#FFFFFF] tabular-nums mt-0.5">
                  {stat.value}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Contact Availability & Channels */}
        <div className="px-3.5 py-3 space-y-2.5">
          <div className="text-[9px] uppercase tracking-[0.18em] text-[#858585]">
            CONTACT // AVAILABILITY
          </div>
          <div className="text-[10px] text-[#D0D0D0] truncate" style={{ userSelect: "text" }}>
            {settings.contact_email}
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenContact?.();
            }}
            className="w-full py-2 px-3 bg-[#111111] border border-[#777777] hover:border-[#FFFFFF] hover:bg-[#181818] text-[#FFFFFF] text-[10px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
          >
            OPEN CONTACT MODULE →
          </button>
          <div className="flex items-center gap-3 pt-1">
            {links.map(({ label, href }) =>
              href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] text-[#858585] hover:text-[#FFFFFF] tracking-[0.14em] transition-colors"
                >
                  {label} ↗
                </a>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
