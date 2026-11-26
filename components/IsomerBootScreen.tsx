"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface IsomerBootScreenProps {
  identity: string;
  location: string;
  statusBadge: string;
  projectCount: number;
  onComplete: () => void;
}

const BOOT_SEQUENCE = [
  { id: "kernel", text: "ISOMER.OS v2.6.0-kernel initializing...", delay: 80 },
  { id: "identity", text: "Mounting user space: Muhammed Shanid / Shanid Kurikkal", delay: 220 },
  { id: "cms", text: "Linking Supabase CMS telemetry & portfolio modules...", delay: 380 },
  { id: "shell", text: "Starting interactive terminal & IDE workspace...", delay: 540 },
  { id: "ready", text: "SYSTEM READY // Press [ENTER] to launch or [ESC] to skip.", delay: 720 },
];

export function IsomerBootScreen({
  identity,
  location,
  statusBadge,
  projectCount,
  onComplete,
}: IsomerBootScreenProps) {
  const [visibleLines, setVisibleLines] = useState<number>(1);
  const [exiting, setExiting] = useState(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timers = BOOT_SEQUENCE.map((step, index) =>
      setTimeout(() => {
        setVisibleLines((prev) => Math.max(prev, index + 1));
      }, step.delay)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  const triggerExit = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    exitTimerRef.current = setTimeout(onComplete, 260);
  }, [exiting, onComplete]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerExit]);

  const bootReady = visibleLines >= BOOT_SEQUENCE.length;

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
          className="fixed inset-0 z-50 bg-[#050505] text-[#E6ECE9] flex items-center justify-center p-4 sm:p-8 font-mono"
        >
          <div className="fixed inset-0 tech-grid opacity-50 pointer-events-none" />
          <div className="fixed inset-0 scanlines opacity-30 pointer-events-none" />

          <div className="relative z-10 w-full max-w-2xl bg-[#0A0D0C] border border-[#10B981]/25 box-glow-emerald">
            {/* Top Window Chrome */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#070908] text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                <span className="text-[#10B981] font-semibold tracking-widest">
                  ISOMER.OS // BOOTLOADER
                </span>
              </div>
              <div className="flex items-center gap-3 text-white/45">
                <span className="hidden sm:inline">{location}</span>
                <button
                  type="button"
                  onClick={triggerExit}
                  className="px-2 py-0.5 text-[10px] uppercase tracking-wider border border-white/15 hover:border-[#10B981] hover:text-[#10B981] transition-colors cursor-pointer"
                >
                  Skip [ESC]
                </button>
              </div>
            </div>

            {/* Boot Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#10B981]/80">
                  {statusBadge} • {projectCount} MODULES INDEXED
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {identity}
                </h1>
                <p className="text-xs text-white/50">
                  Shanid Kurikkal — Experimental Terminal &amp; Spatial Systems Portfolio
                </p>
              </div>

              {/* Console Output */}
              <div className="bg-[#050505] border border-white/10 p-4 space-y-2 text-xs min-h-[140px]">
                {BOOT_SEQUENCE.slice(0, visibleLines).map((line, i) => (
                  <div
                    key={line.id}
                    className={`flex items-start gap-2.5 ${
                      i === BOOT_SEQUENCE.length - 1
                        ? "text-[#34D399] font-medium"
                        : "text-white/70"
                    }`}
                  >
                    <span className="text-[#10B981] select-none">&gt;</span>
                    <span>{line.text}</span>
                  </div>
                ))}
                {!bootReady && (
                  <div className="flex items-center gap-2 text-[#10B981]/70">
                    <span>&gt;</span>
                    <span className="inline-block w-2 h-3.5 bg-[#10B981] animate-pulse" />
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={triggerExit}
                  className="px-6 py-3 bg-[#10B981] text-[#050505] font-bold text-xs uppercase tracking-widest hover:bg-[#34D399] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Enter ISOMER.OS</span>
                  <span className="text-[10px] opacity-80">[ENTER]</span>
                </button>

                <button
                  type="button"
                  onClick={triggerExit}
                  className="px-4 py-3 border border-white/15 text-white/60 hover:text-white hover:border-white/30 text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Skip Initialization
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
