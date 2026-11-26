"use client";

import { useState, useTransition } from "react";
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
import { submitContactMessageAction } from "@/lib/actions";
import { CinematicHero } from "@/components/CinematicHero";
import { MusicCarousel } from "@/components/MusicCarousel";
import type { WorkspaceSection } from "@/components/edex/EdexTerminal";

interface SectionsArchitectureProps {
  settings: SiteSettings;
  projects: Project[];
  skills: Skill[];
  education: Education[];
  certificates: Certificate[];
  participations: Participation[];
  experiments: Experiment[];
  interests: Interest[];
  musicTracks: MusicTrack[];
  activeSection?: WorkspaceSection;
  selectedProjectSlug?: string;
  onSelectSection?: (section: WorkspaceSection, projectSlug?: string) => void;
}

export function SectionsArchitecture({
  settings,
  projects,
  skills,
  education,
  certificates,
  participations,
  experiments,
  interests,
  musicTracks,
  activeSection = "overview",
  selectedProjectSlug,
  onSelectSection,
}: SectionsArchitectureProps) {
  const [contactStatus, setContactStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedProject =
    projects.find((p) => p.slug === selectedProjectSlug) || projects[0];

  const groupedSkills = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactStatus(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await submitContactMessageAction(formData);
      if (res?.error) {
        setContactStatus({ type: "error", text: res.error });
      } else {
        setContactStatus({
          type: "success",
          text: res?.simulated
            ? "Message simulated (Supabase offline mode)."
            : "Transmission received. Message stored in CMS.",
        });
        form.reset();
      }
    });
  };

  return (
    <div className="p-3 sm:p-4 space-y-4 overflow-y-auto flex-1 font-mono">
      {activeSection === "overview" && (
        <div className="space-y-4">
          <CinematicHero
            videoUrl={settings.hero_video_url}
            tag={settings.hero_tag}
            name={settings.hero_title || settings.name}
            subtitle={settings.hero_subtitle}
            photoUrl={settings.photo_url}
          />

          <p className="text-xs text-[--edex-fg-dim] leading-relaxed">{settings.bio}</p>

          {/* Module Quick-Jump Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {settings.sections_visibility.projects && (
              <button
                type="button"
                onClick={() => onSelectSection?.("projects")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Projects</div>
                <div className="text-base font-bold text-[--edex-cyan]">{projects.length}</div>
              </button>
            )}
            {settings.sections_visibility.skills && (
              <button
                type="button"
                onClick={() => onSelectSection?.("skills")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Skills</div>
                <div className="text-base font-bold text-[--edex-cyan]">{skills.length}</div>
              </button>
            )}
            {settings.sections_visibility.experiments && (
              <button
                type="button"
                onClick={() => onSelectSection?.("experiments")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Labs</div>
                <div className="text-base font-bold text-[--edex-cyan]">{experiments.length}</div>
              </button>
            )}
            {(settings.sections_visibility.education || settings.sections_visibility.certificates) && (
              <button
                type="button"
                onClick={() => onSelectSection?.("education")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Education</div>
                <div className="text-base font-bold text-[--edex-cyan]">
                  {education.length + certificates.length}
                </div>
              </button>
            )}
            {settings.sections_visibility.participation && (
              <button
                type="button"
                onClick={() => onSelectSection?.("participations")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Events</div>
                <div className="text-base font-bold text-[--edex-cyan]">{participations.length}</div>
              </button>
            )}
            {settings.sections_visibility.spotify && (
              <button
                type="button"
                onClick={() => onSelectSection?.("music")}
                className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] hover:border-[--edex-cyan] hover:glow-cyan-box text-left transition-all cursor-pointer"
              >
                <div className="text-[--edex-fg-muted] text-[9px] uppercase tracking-wider">Audio</div>
                <div className="text-base font-bold text-[--edex-cyan]">{musicTracks.length}</div>
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-[--edex-cyan-border] text-[9px] text-[--edex-fg-muted]">
            {settings.footer_text}
          </div>
        </div>
      )}

      {activeSection === "projects" && (
        <div className="space-y-3">
          {/* Project Selector */}
          <div className="space-y-1">
            {projects.map((p) => {
              const active = selectedProject?.slug === p.slug;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectSection?.("projects", p.slug)}
                  className={`w-full px-2.5 py-2 border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? "bg-[--edex-cyan-glow] border-[--edex-cyan] text-[--edex-fg]"
                      : "bg-[--edex-bg-panel] border-[--edex-cyan-border] text-[--edex-fg-dim] hover:border-[--edex-cyan]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold truncate">{p.title}</div>
                    <div className="text-[9px] text-[--edex-fg-muted] truncate">
                      {p.category}
                    </div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 border border-[--edex-cyan-border] text-[--edex-cyan] shrink-0">
                    {p.status}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Project Inspector */}
          {selectedProject && (
            <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-2.5">
              {selectedProject.screenshot_url && (
                <img
                  src={selectedProject.screenshot_url}
                  alt={selectedProject.title}
                  className="w-full h-36 object-cover border border-[--edex-cyan-border]"
                />
              )}
              <div className="space-y-0.5">
                <div className="text-[9px] uppercase tracking-wider text-[--edex-cyan-dim]">
                  {selectedProject.category}
                </div>
                <h2 className="text-sm font-bold text-[--edex-fg]">{selectedProject.title}</h2>
              </div>
              <p className="text-[11px] text-[--edex-fg-dim] leading-relaxed">
                {selectedProject.long_description || selectedProject.description}
              </p>
              {selectedProject.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 text-[9px] bg-[--edex-cyan-glow] border border-[--edex-cyan-border] text-[--edex-cyan]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {(selectedProject.demo_url || selectedProject.repo_url) && (
                <div className="flex flex-wrap gap-2 pt-1.5 text-[10px]">
                  {selectedProject.demo_url && (
                    <a
                      href={selectedProject.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-[--edex-cyan] text-[#050505] font-bold uppercase hover:brightness-110 transition-all"
                    >
                      Live Demo ↗
                    </a>
                  )}
                  {selectedProject.repo_url && (
                    <a
                      href={selectedProject.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 border border-[--edex-cyan-border] text-[--edex-fg-dim] hover:border-[--edex-cyan] hover:text-[--edex-cyan] uppercase transition-colors"
                    >
                      Repository ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeSection === "about" && (
        <div className="space-y-3">
          <CinematicHero
            videoUrl={settings.hero_video_url}
            tag={settings.hero_tag}
            name={settings.hero_title || settings.name}
            subtitle={settings.hero_subtitle}
            photoUrl={settings.photo_url}
          />
          <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-2.5 text-xs text-[--edex-fg-dim] leading-relaxed">
            <p>{settings.bio}</p>
            <div className="pt-2 border-t border-[--edex-cyan-border] text-[10px] space-y-1 text-[--edex-fg-muted]">
              <div>IDENTITY: {settings.name} / Shanid Kurikkal</div>
              <div>LOCATION: {settings.location}</div>
              <div>EMAIL: {settings.contact_email}</div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1 text-[10px]">
              {settings.github_url && (
                <a
                  href={settings.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[--edex-cyan] hover:underline"
                >
                  GitHub ↗
                </a>
              )}
              {settings.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[--edex-cyan] hover:underline"
                >
                  LinkedIn ↗
                </a>
              )}
              {settings.twitter_url && (
                <a
                  href={settings.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[--edex-cyan] hover:underline"
                >
                  X / Twitter ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection === "skills" && (
        <div className="space-y-3">
          {Object.entries(groupedSkills).map(([category, items]) => (
            <div key={category} className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-2">
              <div className="text-[10px] uppercase tracking-wider text-[--edex-cyan]">
                {category}
              </div>
              <div className="space-y-1.5">
                {items.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between gap-2 text-[11px] border-b border-[--edex-cyan-border]/30 pb-1 last:border-0 last:pb-0"
                  >
                    <span className="text-[--edex-fg]">{skill.name}</span>
                    {skill.level && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-[--edex-cyan-glow] border border-[--edex-cyan-border] text-[--edex-cyan]">
                        {skill.level}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSection === "education" && (
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[--edex-cyan]">
              Academic History ({education.length})
            </div>
            {education.length === 0 ? (
              <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] text-[11px] text-[--edex-fg-muted]">
                No published education entries in CMS yet.
              </div>
            ) : (
              education.map((ed) => (
                <div key={ed.id} className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-1">
                  <div className="text-xs font-semibold text-[--edex-fg]">{ed.degree}</div>
                  <div className="text-[11px] text-[--edex-cyan]">{ed.institution}</div>
                  {(ed.start_date || ed.end_date) && (
                    <div className="text-[9px] text-[--edex-fg-muted]">
                      {ed.start_date} — {ed.end_date || "Present"}
                    </div>
                  )}
                  {ed.description && (
                    <p className="text-[11px] text-[--edex-fg-dim] pt-0.5">{ed.description}</p>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[--edex-cyan]">
              Certificates ({certificates.length})
            </div>
            {certificates.length === 0 ? (
              <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] text-[11px] text-[--edex-fg-muted]">
                No published certificates in CMS yet.
              </div>
            ) : (
              certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-2.5 bg-[--edex-bg-panel] border border-[--edex-cyan-border] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[--edex-fg] truncate">{cert.title}</div>
                    <div className="text-[10px] text-[--edex-fg-muted] truncate">
                      {cert.issuer} {cert.issue_date ? `• ${cert.issue_date}` : ""}
                    </div>
                  </div>
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-[--edex-cyan] hover:underline shrink-0"
                    >
                      Verify ↗
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeSection === "participations" && (
        <div className="space-y-2.5">
          {participations.length === 0 ? (
            <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] text-[11px] text-[--edex-fg-muted]">
              No published participations or events in CMS yet.
            </div>
          ) : (
            participations.map((item) => (
              <div key={item.id} className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[--edex-fg]">{item.title}</span>
                  {item.date && (
                    <span className="text-[9px] text-[--edex-fg-muted]">{item.date}</span>
                  )}
                </div>
                <div className="text-[11px] text-[--edex-cyan]">
                  {item.organization_or_event}
                  {item.role_or_type ? ` — ${item.role_or_type}` : ""}
                </div>
                {item.description && (
                  <p className="text-[11px] text-[--edex-fg-dim] leading-relaxed">{item.description}</p>
                )}
                {item.link_url && (
                  <a
                    href={item.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[10px] text-[--edex-cyan] hover:underline"
                  >
                    Reference ↗
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeSection === "experiments" && (
        <div className="space-y-2.5">
          {experiments.length === 0 ? (
            <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] text-[11px] text-[--edex-fg-muted]">
              No published experiments in CMS yet.
            </div>
          ) : (
            experiments.map((exp) => (
              <div key={exp.id} className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-1.5">
                {exp.media_url && (
                  <img
                    src={exp.media_url}
                    alt={exp.title}
                    className="w-full h-32 object-cover border border-[--edex-cyan-border]"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[--edex-fg]">{exp.title}</span>
                  <span className="text-[9px] px-1.5 py-0.5 border border-[--edex-cyan-border] text-[--edex-cyan]">
                    {exp.status}
                  </span>
                </div>
                <p className="text-[11px] text-[--edex-fg-dim] leading-relaxed">{exp.description}</p>
                {exp.link_url && (
                  <a
                    href={exp.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[10px] text-[--edex-cyan] hover:underline"
                  >
                    Open Prototype ↗
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeSection === "interests" && (
        <div className="space-y-2.5">
          {interests.length === 0 ? (
            <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] text-[11px] text-[--edex-fg-muted]">
              No published interests or memories in CMS yet.
            </div>
          ) : (
            interests.map((item) => (
              <div key={item.id} className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-1.5">
                {item.media_url && (
                  <img
                    src={item.media_url}
                    alt={item.title}
                    className="w-full h-32 object-cover border border-[--edex-cyan-border]"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[--edex-fg]">{item.title}</span>
                  <span className="text-[9px] uppercase text-[--edex-cyan]">
                    {item.category}
                  </span>
                </div>
                {item.description && (
                  <p className="text-[11px] text-[--edex-fg-dim] leading-relaxed">{item.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeSection === "music" && (
        <MusicCarousel tracks={musicTracks} playlistUrl={settings.spotify_playlist_url} />
      )}

      {activeSection === "contact" && (
        <div className="space-y-3">
          <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-1 text-xs">
            <div className="text-[10px] text-[--edex-cyan] uppercase tracking-wider">Direct Channel</div>
            <div className="text-[--edex-fg-dim]">{settings.contact_email}</div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] space-y-2.5 text-xs"
          >
            <div className="text-[10px] text-[--edex-cyan-dim] uppercase tracking-wider">
              Transmit Inquiry → Supabase CMS
            </div>

            {contactStatus && (
              <div
                className={`p-2 border text-[10px] ${
                  contactStatus.type === "success"
                    ? "bg-[--edex-cyan-glow] border-[--edex-cyan] text-[--edex-cyan]"
                    : "bg-rose-950/40 border-rose-500/40 text-rose-300"
                }`}
              >
                {contactStatus.text}
              </div>
            )}

            <input
              type="text"
              name="name"
              required
              placeholder="Your Name"
              className="w-full px-2.5 py-1.5 bg-[#050505] border border-[--edex-cyan-border] focus:border-[--edex-cyan] text-[--edex-fg] placeholder:text-[--edex-fg-muted] outline-none"
            />
            <input
              type="email"
              name="email"
              required
              placeholder="you@domain.com"
              className="w-full px-2.5 py-1.5 bg-[#050505] border border-[--edex-cyan-border] focus:border-[--edex-cyan] text-[--edex-fg] placeholder:text-[--edex-fg-muted] outline-none"
            />
            <input
              type="text"
              name="subject"
              placeholder="Subject (optional)"
              className="w-full px-2.5 py-1.5 bg-[#050505] border border-[--edex-cyan-border] focus:border-[--edex-cyan] text-[--edex-fg] placeholder:text-[--edex-fg-muted] outline-none"
            />
            <textarea
              name="message"
              required
              rows={3}
              placeholder="Message..."
              className="w-full px-2.5 py-1.5 bg-[#050505] border border-[--edex-cyan-border] focus:border-[--edex-cyan] text-[--edex-fg] placeholder:text-[--edex-fg-muted] outline-none resize-none"
            />
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-2 bg-[--edex-cyan] text-[#050505] font-bold uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "TRANSMITTING..." : "SEND MESSAGE"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
