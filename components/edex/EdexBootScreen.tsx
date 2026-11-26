"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  resumeAudio,
  setMuted,
  isMuted,
  setVolume,
  getVolume,
  subscribeAudioState,
  stopBootAudio,
  playPowerOn,
  playBatchTick,
  playConstruct,
  playSettle,
  playSystemReady,
  playTransition,
} from "@/lib/audioEngine";

interface Props {
  identity: string;
  location: string;
  statusBadge: string;
  projectCount: number;
  onRevealStart: () => void;
  onComplete: () => void;
}

const DIAG_LINES = [
  "[0.001] BIOS E8X: ISOMER hardware revision detected — primary bus ok",
  "[0.023] CPU: 4 logical cores online — cache hierarchy initialized",
  "[0.044] MEM: 16.0 GB virtual address space allocated — ECC enabled",
  "[0.071] PCI: Enumerating peripheral devices — 6 adapters found",
  "[0.089] DISK: Primary volume mounted — read latency 0.4ms",
  "[0.112] NET: Interface eth0 UP — DHCP resolved — gateway reachable",
  "[0.138] DNS: Resolution verified — CMS host reachable 14ms",
  "[0.167] AUTH: Cryptographic context initialized — key store loaded",
  "[0.199] CMS: Supabase cluster uplink established — schema verified",
  "[0.234] FS: Portfolio filesystem mounted — modules indexed",
  "[0.271] GFX: WebGL 2.0 context allocated — hardware accelerated",
  "[0.312] UI: Panel architecture calculated — 4 regions mapped",
  "[0.358] AUDIO: Web Audio API — synthesis engine calibrated",
  "[0.407] ENV: System variables loaded — configuration valid",
  "[0.459] SHELL: isomer-shell v2.6 initialized — /bin/isomer ready",
  "[0.512] [ OK ] All subsystems nominal — BOOT COMPLETE",
];

export default function EdexBootScreen({
  identity,
  location,
  statusBadge,
  projectCount,
  onRevealStart,
  onComplete,
}: Props) {
  const [started, setStarted] = useState(false);
  const [vol, setVolState] = useState(0.65);
  const [mute, setMuteState] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const idleRef = useRef<HTMLDivElement>(null);
  const act1Ref = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const diagLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const gridOutlineRef = useRef<SVGRectElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelContentRefs = useRef<(HTMLElement | null)[]>([]);
  const readyLabelRef = useRef<HTMLDivElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const statusLabelRef = useRef<HTMLSpanElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const startedRef = useRef(false);
  const skippingRef = useRef(false);
  const launchedRef = useRef(false);
  const readyReachedRef = useRef(false);

  const onRevealStartRef = useRef(onRevealStart);
  onRevealStartRef.current = onRevealStart;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Sync persisted audio preferences on mount (client-only to avoid hydration mismatch)
  useEffect(() => {
    const sync = () => {
      setMuteState(isMuted());
      setVolState(getVolume());
    };
    sync();
    return subscribeAudioState(sync);
  }, []);

  // Build master GSAP timeline once on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const outline = gridOutlineRef.current;
      const perimeter = outline ? 2040 : 0;
      if (outline) {
        gsap.set(outline, {
          strokeDasharray: perimeter,
          strokeDashoffset: perimeter,
        });
      }

      gsap.set(act1Ref.current, { opacity: 0 });
      gsap.set(act2Ref.current, { opacity: 0 });
      gsap.set(diagLineRefs.current.filter(Boolean), { opacity: 0, y: 3 });
      gsap.set(progressFillRef.current, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(panelRefs.current.filter(Boolean), { opacity: 0 });
      gsap.set(panelContentRefs.current.filter(Boolean), { opacity: 0, y: 3 });
      gsap.set(readyLabelRef.current, { opacity: 0, scale: 0.985 });
      gsap.set(enterBtnRef.current, { opacity: 0, pointerEvents: "none" });

      const progressCounter = { val: 0 };

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          readyReachedRef.current = true;
          if (statusLabelRef.current) {
            statusLabelRef.current.textContent = "SYSTEM READY";
          }
        },
      });

      // ── ACT 1: WAKE (0.0s -> 1.0s) ──────────────────────────────────────
      tl.set(idleRef.current, { display: "none" }, 0)
        .set(act1Ref.current, { opacity: 1 }, 0)
        .call(() => {
          if (skippingRef.current) return;
          if (statusLabelRef.current) statusLabelRef.current.textContent = "POWER ON";
          playPowerOn();
        }, [], 0)
        .fromTo(
          scanLineRef.current,
          { xPercent: -100, opacity: 0.85 },
          { xPercent: 100, opacity: 0, duration: 0.7, ease: "power2.inOut" },
          0
        )
        .fromTo(
          wordmarkRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.25
        )
        .fromTo(
          taglineRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "none" },
          0.65
        );

      // ── ACT 2: DIAGNOSTICS (1.0s -> 4.6s) ───────────────────────────────
      const batchA = diagLineRefs.current.slice(0, 5).filter(Boolean);
      const batchB = diagLineRefs.current.slice(5, 11).filter(Boolean);
      const batchC = diagLineRefs.current.slice(11, 16).filter(Boolean);

      tl.to(act1Ref.current, { opacity: 0, duration: 0.35, ease: "power1.out" }, 1.0)
        .set(act1Ref.current, { display: "none" }, 1.35)
        .to(act2Ref.current, { opacity: 1, duration: 0.4, ease: "power2.out" }, 1.05)
        .call(() => {
          if (skippingRef.current) return;
          if (statusLabelRef.current) statusLabelRef.current.textContent = "DIAGNOSTICS";
          playBatchTick(0);
        }, [], 1.15)
        .to(batchA, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, ease: "power2.out" }, 1.15)
        .call(() => {
          if (skippingRef.current) return;
          playBatchTick(1);
        }, [], 2.15)
        .to(batchB, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, ease: "power2.out" }, 2.15)
        .call(() => {
          if (skippingRef.current) return;
          playBatchTick(2);
        }, [], 3.25)
        .to(batchC, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, ease: "power2.out" }, 3.25)
        .to(progressFillRef.current, { scaleX: 1, duration: 3.3, ease: "power1.inOut" }, 1.15)
        .to(
          progressCounter,
          {
            val: 100,
            duration: 3.3,
            ease: "power1.inOut",
            onUpdate: () => {
              if (progressTextRef.current) {
                progressTextRef.current.textContent = `${Math.round(progressCounter.val)}%`;
              }
            },
          },
          1.15
        );

      // ── ACT 3: INTERFACE CONSTRUCTION (4.6s -> 5.8s) ────────────────────
      tl.call(() => {
        if (skippingRef.current) return;
        if (statusLabelRef.current) statusLabelRef.current.textContent = "INTERFACE CONSTRUCTION";
        playConstruct();
      }, [], 4.6)
        .to(outline, { strokeDashoffset: 0, duration: 0.55, ease: "power2.inOut" }, 4.6)
        .to(
          panelRefs.current.filter(Boolean),
          { opacity: 1, duration: 0.45, stagger: 0.07, ease: "power2.out" },
          5.0
        )
        .call(() => {
          if (skippingRef.current) return;
          playSettle();
        }, [], 5.4)
        .to(
          panelContentRefs.current.filter(Boolean),
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.025, ease: "power2.out" },
          5.4
        );

      // ── ACT 4: SYSTEM READY (5.8s -> 6.8s) ──────────────────────────────
      tl.call(() => {
        if (skippingRef.current) return;
        playSystemReady();
      }, [], 5.8)
        .to(readyLabelRef.current, { opacity: 1, scale: 1, duration: 0.55, ease: "power2.out" }, 5.8)
        .to(
          enterBtnRef.current,
          { opacity: 1, pointerEvents: "auto", duration: 0.4, ease: "power1.out" },
          6.35
        );

      tlRef.current = tl;
    }, overlayRef);

    return () => {
      stopBootAudio();
      ctx.revert();
    };
  }, []);

  // Seamless launch transition coordinated with EdexWorkspace
  const handleLaunch = useCallback(() => {
    if (launchedRef.current) return;
    launchedRef.current = true;
    stopBootAudio();
    playTransition();
    onRevealStartRef.current();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.to(overlayRef.current, {
      opacity: 0,
      scale: prefersReduced ? 1 : 1.015,
      duration: prefersReduced ? 0.15 : 0.65,
      ease: "power2.inOut",
      onComplete: () => onCompleteRef.current(),
    });
  }, []);

  // Skip: suppress timeline events, stop boot audio, set final visual state, launch
  const handleSkip = useCallback(() => {
    if (launchedRef.current) return;
    skippingRef.current = true;
    stopBootAudio();

    if (tlRef.current) {
      tlRef.current.progress(1, true); // suppressEvents = true
      tlRef.current.pause();
    }
    if (progressTextRef.current) progressTextRef.current.textContent = "100%";
    if (statusLabelRef.current) statusLabelRef.current.textContent = "SKIPPED";
    readyReachedRef.current = true;

    handleLaunch();
  }, [handleLaunch]);

  // Start boot on first user gesture
  const startBoot = useCallback(async () => {
    if (startedRef.current || launchedRef.current) return;
    startedRef.current = true;
    setStarted(true);

    await resumeAudio();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      skippingRef.current = true;
      tlRef.current?.progress(1, true);
      if (progressTextRef.current) progressTextRef.current.textContent = "100%";
      if (statusLabelRef.current) statusLabelRef.current.textContent = "SYSTEM READY";
      readyReachedRef.current = true;
      return;
    }

    tlRef.current?.play(0);
  }, []);

  // Global keyboard & click listeners for idle -> start, ESC -> skip, Enter -> launch
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleSkip();
        return;
      }
      if (!startedRef.current) {
        startBoot();
        return;
      }
      if (e.key === "Enter" && readyReachedRef.current) {
        handleLaunch();
      }
    };

    const onPointerDown = () => {
      if (!startedRef.current) startBoot();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [startBoot, handleSkip, handleLaunch]);

  const handleVolume = (v: number) => {
    setVolState(v / 100);
    setVolume(v / 100);
  };

  const handleMute = () => {
    const next = !mute;
    setMuteState(next);
    setMuted(next);
  };

  const userHandle = (identity.split(" ")[0]?.toLowerCase() ?? "shanid") + "@isomer.os";

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 h-dvh w-screen select-none overflow-hidden"
      style={{
        background: "#050505",
        fontFamily: "var(--font-mono, 'Courier New', monospace)",
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      {/* Top controls — independent screen corners */}
      <div className="absolute top-4 left-5 right-5 sm:left-8 sm:right-8 lg:left-12 lg:right-12 z-30 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto text-[10px] tracking-[0.18em] text-[#858585] hover:text-[#F5F5F5] transition-colors cursor-pointer"
        >
          [ESC] SKIP
        </button>

        <div
          className="pointer-events-auto flex items-center gap-3 text-[11px] text-[#858585]"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleMute}
            className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            aria-label={mute ? "Unmute" : "Mute"}
            title={mute ? "Unmute" : "Mute"}
          >
            {mute ? "🔇" : "🔊"}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={mute ? 0 : Math.round(vol * 100)}
            onChange={(e) => handleVolume(Number(e.target.value))}
            className="w-20 accent-[#FFFFFF] cursor-pointer"
            aria-label="Volume"
          />
        </div>
      </div>

      {/* ── IDLE PROMPT (upper-middle composition, independent of act2Ref) ── */}
      <div
        ref={idleRef}
        className="absolute inset-x-0 top-12 bottom-6 z-10 flex flex-col justify-center px-5 sm:px-8 lg:px-12 pb-[min(10dvh,72px)]"
      >
        <div className="max-w-2xl space-y-3 border-l border-[#303030] pl-4 sm:pl-5">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] shrink-0" />
            <span className="text-xs sm:text-sm tracking-[0.34em] text-[#F5F5F5]">
              PRESS ANY KEY TO INITIALIZE
            </span>
            <span
              className="terminal-cursor shrink-0"
              style={{ width: 7, height: "1em", background: "#FFFFFF" }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] tracking-[0.2em] text-[#858585] pl-4">
            <span className="text-[#F5F5F5]">ISOMER.OS v2.6</span>
            <span>// {identity}</span>
            {location && <span className="hidden sm:inline">· {location}</span>}
          </div>
        </div>
      </div>

      {/* ── ACT 1: WAKE ── */}
      <div
        ref={act1Ref}
        className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-center px-6 md:px-10 lg:px-14"
      >
        <div
          ref={scanLineRef}
          className="absolute left-0 right-0 h-[1px]"
          style={{
            top: "24%",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)",
          }}
        />
        <div
          ref={wordmarkRef}
          className="font-light tracking-[0.34em] text-left text-[#FFFFFF]"
          style={{ fontSize: "clamp(30px, 5vw, 56px)" }}
        >
          ISOMER.OS
        </div>
        <div
          ref={taglineRef}
          className="mt-4 text-[11px] tracking-[0.26em] text-left text-[#858585]"
        >
          INITIALIZING SYSTEM ENVIRONMENT
        </div>
      </div>

      {/* ── ACT 2–4: DIAGNOSTICS + PROGRESS + 3-ZONE BOOT INTERFACE ── */}
      <div
        ref={act2Ref}
        className="absolute inset-x-0 top-0 bottom-6 z-10 flex flex-col justify-between w-full pt-11 pb-5 px-5 sm:px-8 lg:px-12 overflow-y-auto gap-4"
      >
        {/* Top Identity Bar */}
        <div className="flex items-center justify-between border-b border-[#303030] pb-2.5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] shrink-0" />
            <span className="text-base sm:text-xl font-light tracking-[0.32em] text-[#FFFFFF]">
              ISOMER.OS
            </span>
            <span className="hidden sm:inline text-[10px] tracking-[0.18em] text-[#858585]">
              // {identity}
            </span>
          </div>
          <span className="text-[10px] tracking-[0.18em] text-[#858585]">
            KERNEL v2.6.0 · BOOTSTRAP
          </span>
        </div>

        {/* 1. TOP DIAGNOSTIC AREA — Left: Boot Logs | Right: Compact System Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-3 shrink-0">
          {/* Left: Diagnostic Stream */}
          <div className="bg-[#0B0B0B] border border-[#303030] p-3.5 sm:p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#303030] pb-2 mb-2.5 text-[9px] tracking-[0.2em] uppercase">
              <span className="text-[#F5F5F5]">00 // DIAGNOSTIC STREAM</span>
              <span className="text-[#858585]">16 SUBSYSTEMS</span>
            </div>
            <div className="space-y-0.5">
              {DIAG_LINES.map((line, i) => {
                const isOk = line.includes("[ OK ]");
                const tsEnd = line.indexOf("]") + 1;
                const ts = tsEnd > 0 ? line.slice(0, tsEnd) : "";
                const body = tsEnd > 0 ? line.slice(tsEnd) : line;
                return (
                  <div
                    key={i}
                    ref={(el) => {
                      diagLineRefs.current[i] = el;
                    }}
                    className="text-[10px] sm:text-[11px] leading-[1.52] tracking-[0.02em] truncate"
                  >
                    {ts && (
                      <span className={isOk ? "text-[#FFFFFF]" : "text-[#858585]"}>
                        {ts}
                      </span>
                    )}
                    <span className={isOk ? "text-[#FFFFFF] font-medium" : "text-[#F5F5F5]/80"}>
                      {body}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Compact System Telemetry */}
          <div className="bg-[#111111] border border-[#303030] p-3.5 sm:p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#303030] pb-2 mb-3 text-[9px] tracking-[0.2em] uppercase">
                <span className="text-[#F5F5F5]">SYSTEM MANIFEST</span>
                <span className="text-[#858585]">PRE-FLIGHT</span>
              </div>
              <div className="space-y-2 text-[10px] tracking-[0.08em]">
                {[
                  ["ENVIRONMENT", "ISOMER.OS v2.6.0"],
                  ["OPERATOR", identity],
                  ["COORDINATES", location || "LOCAL"],
                  ["PORTFOLIO", `${projectCount} MODULES INDEXED`],
                  ["CMS UPLINK", "SUPABASE SSR"],
                  ["RENDERER", "NEXT.JS 16.4.6"],
                  ["STATUS", statusBadge || "NOMINAL"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-3 border-b border-[#1E1E1E] pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <span className="text-[#858585] shrink-0">{k}</span>
                    <span className="text-[#F5F5F5] truncate text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[#303030] flex items-center justify-between text-[9px] tracking-[0.16em] text-[#858585]">
              <span>AUDIO ENGINE</span>
              <span className="text-[#F5F5F5]">WEB AUDIO SYNTH</span>
            </div>
          </div>
        </div>

        {/* 2. PROGRESS INDICATOR */}
        <div className="shrink-0">
          <div className="flex justify-between text-[10px] tracking-[0.16em] mb-1.5 text-[#858585]">
            <span>SUBSYSTEM INITIALIZATION</span>
            <span ref={progressTextRef} className="text-[#FFFFFF] tabular-nums">
              0%
            </span>
          </div>
          <div className="h-[2px] w-full overflow-hidden bg-[#1A1A1A]">
            <div ref={progressFillRef} className="h-full w-full bg-[#FFFFFF]" />
          </div>
        </div>

        {/* 3. MAIN INTERFACE — Three Balanced Zones */}
        <div className="relative p-[1px] shrink-0">
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 1000 220"
            preserveAspectRatio="none"
          >
            <rect
              ref={gridOutlineRef}
              x="0.5"
              y="0.5"
              width="999"
              height="219"
              fill="none"
              stroke="#777777"
              strokeWidth="1"
            />
          </svg>

          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_270px] xl:grid-cols-[280px_1fr_300px] gap-[1px] bg-[#303030]">
            {/* LEFT — SYSTEM MONITOR */}
            <div
              ref={(el) => {
                panelRefs.current[0] = el;
              }}
              className="bg-[#0B0B0B] p-4 flex flex-col justify-between"
            >
              <div
                ref={(el) => {
                  panelContentRefs.current[0] = el;
                }}
                className="text-[9px] tracking-[0.2em] text-[#F5F5F5] border-b border-[#303030] pb-2 mb-3"
              >
                01 // SYSTEM MONITOR
              </div>
              <div className="space-y-2">
                {[
                  ["HOST", "ISOMER.OS v2.6"],
                  ["USER", userHandle],
                  ["SHELL", "/bin/isomer-shell"],
                  ["LOCATION", location || "N/A"],
                  ["STATE", statusBadge || "NOMINAL"],
                ].map(([k, v], idx) => (
                  <div
                    key={k}
                    ref={(el) => {
                      panelContentRefs.current[idx + 1] = el;
                    }}
                    className="flex justify-between gap-2 text-[10px]"
                  >
                    <span className="text-[#858585] shrink-0">{k}</span>
                    <span className="truncate text-right text-[#F5F5F5]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CENTRE — ISOMER CORE */}
            <div
              ref={(el) => {
                panelRefs.current[1] = el;
              }}
              className="bg-[#111111] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div
                ref={(el) => {
                  panelContentRefs.current[6] = el;
                }}
                className="flex items-center justify-between border-b border-[#303030] pb-2 text-[9px] tracking-[0.2em]"
              >
                <span className="text-[#F5F5F5]">02 // ISOMER CORE</span>
                <span className="text-[#858585]">v2.6.0</span>
              </div>

              <div className="space-y-2">
                <div className="text-xl sm:text-2xl font-light tracking-[0.28em] text-[#FFFFFF]">
                  ISOMER.OS
                </div>
                <div
                  ref={readyLabelRef}
                  className="text-sm sm:text-base font-normal tracking-[0.24em] text-[#F5F5F5]"
                >
                  SYSTEM READY
                  <span
                    className="terminal-cursor ml-2"
                    style={{ width: 2, height: "1em", background: "#FFFFFF" }}
                  />
                </div>
                <p
                  ref={(el) => {
                    panelContentRefs.current[7] = el;
                  }}
                  className="text-[11px] text-[#858585] tracking-[0.04em] pt-1"
                >
                  {identity} — Experimental Monochrome Operating Environment
                </p>
              </div>

              {/* 4. LAUNCH CONTROL */}
              <div className="pt-2 border-t border-[#303030] flex flex-wrap items-center justify-between gap-3">
                <span className="text-[9px] tracking-[0.14em] text-[#858585]">
                  NEXT.JS 16.4.6 · SUPABASE SSR · TYPESCRIPT 5
                </span>
                <button
                  ref={enterBtnRef}
                  type="button"
                  onClick={handleLaunch}
                  className="inline-flex items-center gap-3 px-5 py-2 border border-[#777777] bg-[#0B0B0B] text-[#F5F5F5] text-[11px] tracking-[0.22em] cursor-pointer transition-all hover:border-[#FFFFFF] hover:bg-[#1A1A1A] hover:text-[#FFFFFF] active:translate-y-[1px]"
                >
                  <span className="px-1.5 py-0.5 border border-[#303030] bg-[#111111] text-[9px] text-[#FFFFFF] tracking-[0.12em]">
                    ENTER
                  </span>
                  <span>LAUNCH ISOMER.OS</span>
                </button>
              </div>
            </div>

            {/* RIGHT — TELEMETRY */}
            <div
              ref={(el) => {
                panelRefs.current[2] = el;
              }}
              className="bg-[#0B0B0B] p-4 flex flex-col justify-between"
            >
              <div
                ref={(el) => {
                  panelContentRefs.current[8] = el;
                }}
                className="text-[9px] tracking-[0.2em] text-[#F5F5F5] border-b border-[#303030] pb-2 mb-3"
              >
                03 // TELEMETRY
              </div>
              <div className="space-y-2">
                {[
                  ["MODULES", `${projectCount} ACTIVE`],
                  ["CMS", "SUPABASE SYNCED"],
                  ["NETWORK", "ONLINE"],
                  ["GRAPHICS", "ACCELERATED"],
                  ["SHELL", "READY"],
                ].map(([k, v], idx) => (
                  <div
                    key={k}
                    ref={(el) => {
                      panelContentRefs.current[9 + idx] = el;
                    }}
                    className="flex justify-between gap-2 text-[10px]"
                  >
                    <span className="text-[#858585] shrink-0">{k}</span>
                    <span className="truncate text-right text-[#F5F5F5]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom status bar — aligned to screen edges */}
      <div className="absolute bottom-0 left-0 right-0 h-6 border-t border-[#292929] bg-[#0B0B0B] flex items-center px-6 md:px-10 lg:px-14 gap-5 text-[9px] tracking-[0.14em] text-[#858585]">
        <span className="text-[#F5F5F5]">ISOMER.OS</span>
        <span className="hidden sm:inline">// {identity}</span>
        <span ref={statusLabelRef} className="ml-auto">
          STANDBY
        </span>
      </div>
    </div>
  );
}
