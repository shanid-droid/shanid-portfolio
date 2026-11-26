"use client";

interface CinematicHeroProps {
  videoUrl: string;
  tag: string;
  name: string;
  subtitle: string;
  photoUrl?: string;
}

export function CinematicHero({
  videoUrl,
  tag,
  name,
  subtitle,
  photoUrl,
}: CinematicHeroProps) {
  return (
    <div className="bg-[--edex-bg-panel] border border-[--edex-cyan-border] overflow-hidden">
      {/* Compact Media / Video Telemetry Preview */}
      {videoUrl && (
        <div className="relative aspect-[16/7] w-full bg-[#050505] border-b border-[--edex-cyan-border] overflow-hidden">
          <video
            src={videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover opacity-55 grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent" />
          <div className="absolute top-2 left-2.5 font-mono text-[9px] px-2 py-0.5 bg-[#050505]/85 border border-[--edex-cyan-border] text-[--edex-cyan]">
            STREAM // ACTIVE
          </div>
        </div>
      )}

      {/* Identity Block */}
      <div className="p-3.5 flex items-start gap-3">
        {photoUrl && (
          <img
            src={photoUrl}
            alt={name}
            className="w-12 h-12 object-cover border border-[--edex-cyan-border] shrink-0 grayscale"
          />
        )}
        <div className="space-y-0.5 min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-widest text-[--edex-cyan-dim]">
            {tag}
          </div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-[--edex-fg] truncate">
            {name}
          </h1>
          <p className="text-[11px] font-mono text-[--edex-cyan]">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}
