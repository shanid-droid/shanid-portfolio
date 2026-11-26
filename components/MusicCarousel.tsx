"use client";

import { useState } from "react";
import type { MusicTrack } from "@/lib/types";

interface MusicCarouselProps {
  tracks: MusicTrack[];
  playlistUrl?: string;
}

export function MusicCarousel({ tracks, playlistUrl }: MusicCarouselProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!tracks || tracks.length === 0) {
    return (
      <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] font-mono text-[11px] text-[--edex-fg-muted]">
        No published audio tracks in CMS.
      </div>
    );
  }

  const currentTrack = tracks[selectedIndex] || tracks[0];

  return (
    <div className="space-y-3">
      {/* Now Inspecting Track Card */}
      <div className="p-3 bg-[--edex-bg-panel] border border-[--edex-cyan-border] flex items-center gap-3">
        {currentTrack.artwork_url ? (
          <img
            src={currentTrack.artwork_url}
            alt={currentTrack.title}
            className="w-12 h-12 object-cover border border-[--edex-cyan-border] shrink-0"
          />
        ) : (
          <div className="w-12 h-12 bg-[--edex-bg-raised] border border-[--edex-cyan-border] flex items-center justify-center font-mono text-[10px] text-[--edex-cyan] shrink-0">
            AUDIO
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[--edex-cyan-dim]">
            TRACK {String(selectedIndex + 1).padStart(2, "0")} / {tracks.length}
          </div>
          <div className="text-xs font-semibold text-[--edex-fg] truncate">{currentTrack.title}</div>
          <div className="text-[11px] text-[--edex-fg-dim] truncate">{currentTrack.artist}</div>
        </div>

        {currentTrack.youtube_url && (
          <a
            href={currentTrack.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 bg-[--edex-cyan] text-[#050505] font-mono text-[10px] font-bold uppercase hover:brightness-110 transition-all shrink-0"
          >
            Play ↗
          </a>
        )}
      </div>

      {/* Track List */}
      <div className="max-h-64 overflow-y-auto border border-[--edex-cyan-border] divide-y divide-[--edex-cyan-border]/40 bg-[--edex-bg-panel]">
        {tracks.map((track, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[--edex-cyan-glow] text-[--edex-cyan]"
                  : "hover:bg-[--edex-bg-raised] text-[--edex-fg-dim]"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[10px] text-[--edex-fg-muted] w-5 shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium truncate">{track.title}</div>
                  <div className="text-[10px] text-[--edex-fg-muted] truncate">{track.artist}</div>
                </div>
              </div>
              {track.youtube_url && (
                <span className="font-mono text-[10px] text-[--edex-cyan] shrink-0">↗</span>
              )}
            </button>
          );
        })}
      </div>

      {playlistUrl && (
        <a
          href={playlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block font-mono text-[11px] text-[--edex-cyan] hover:underline"
        >
          Open Full External Playlist ↗
        </a>
      )}
    </div>
  );
}
