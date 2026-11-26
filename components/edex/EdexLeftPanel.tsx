"use client";

import { useState, useEffect, useRef } from "react";

interface CoreStat {
  value: number;
  target: number;
}

function useCpuSimulation(cores = 4, intervalMs = 1500) {
  const [stats, setStats] = useState<CoreStat[]>(() =>
    Array.from({ length: cores }, (_, i) => ({ value: 22 + i * 11, target: 28 + i * 9 }))
  );

  useEffect(() => {
    const id = setInterval(() => {
      setStats((prev) =>
        prev.map((s) => {
          const newTarget = Math.max(8, Math.min(92, s.target + (Math.random() - 0.5) * 26));
          const newValue = s.value + (newTarget - s.value) * 0.42;
          return { value: Math.round(newValue), target: newTarget };
        })
      );
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return stats;
}

export function EdexLeftPanel({
  name = "ISOMER.OS",
  location = "",
}: {
  name?: string;
  location?: string;
}) {
  const [now, setNow] = useState<Date | null>(null);
  const [uptime, setUptime] = useState(0);
  const [platform, setPlatform] = useState("BROWSER");
  const [memInfo, setMemInfo] = useState<{ usedJSHeapSize: number; totalJSHeapSize: number } | null>(
    null
  );
  const bootTime = useRef<number | null>(null);

  useEffect(() => {
    bootTime.current = Date.now();
    setNow(new Date());
    setPlatform(navigator.platform || "BROWSER");
    const perf = performance as unknown as {
      memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
    };
    setMemInfo(perf.memory ?? null);

    const id = setInterval(() => {
      setNow(new Date());
      if (bootTime.current !== null) {
        setUptime(Math.floor((Date.now() - bootTime.current) / 1000));
      }
      setMemInfo(perf.memory ?? null);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const cpuStats = useCpuSimulation(4, 1500);
  const avgCpu = Math.round(cpuStats.reduce((sum, c) => sum + c.value, 0) / cpuStats.length);

  const fmtMB = (bytes: number) => (bytes / 1024 / 1024).toFixed(1) + " MB";
  const memRatio = memInfo
    ? Math.min(100, Math.round((memInfo.usedJSHeapSize / Math.max(1, memInfo.totalJSHeapSize)) * 100))
    : 0;

  const pad = (n: number) => String(n).padStart(2, "0");
  const timeStr = now
    ? `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    : "--:--:--";
  const dateStr = now
    ? now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "";

  return (
    <div className="bg-[#0B0B0B] border border-[#292929] flex flex-col h-full overflow-hidden text-[11px] font-mono">
      {/* Header */}
      <div className="px-3.5 py-2 border-b border-[#292929] bg-[#111111] text-[9px] text-[#858585] uppercase tracking-[0.22em] shrink-0 flex items-center justify-between">
        <span className="text-[#F5F5F5]">SYS MONITOR</span>
        <span className="flex items-center gap-1.5 text-[#D0D0D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] animate-pulse" />
          LIVE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide divide-y divide-[#292929]">
        {/* Clock Block — elevated focal area */}
        <div className="px-4 py-4 bg-[#0E0E0E]">
          <div className="text-[#FFFFFF] text-[28px] font-light tracking-[0.14em] tabular-nums leading-none">
            {timeStr}
          </div>
          <div className="text-[#858585] text-[9px] mt-2 tracking-[0.22em] uppercase">
            {dateStr || "SYNCING CLOCK..."}
          </div>
        </div>

        {/* System Identity */}
        <div className="px-3.5 py-3 space-y-1.5">
          <div className="text-[9px] text-[#858585] uppercase tracking-[0.18em] mb-2">
            SYSTEM // IDENTITY
          </div>
          {[
            ["HOST", "ISOMER.OS v2.6"],
            ["USER", "shanid@isomer.os"],
            ["SHELL", "/bin/isomer-shell"],
            ["UPTIME", `${uptime}s`],
            ["PLATFORM", platform.slice(0, 14)],
            ["LOCATION", location || "N/A"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-2 text-[10px]">
              <span className="text-[#858585] shrink-0">{k}</span>
              <span className="text-[#F5F5F5] truncate text-right tabular-nums">{v}</span>
            </div>
          ))}
        </div>

        {/* CPU Bars — clearly labelled SIMULATED */}
        <div className="px-3.5 py-3 space-y-2.5 bg-[#090909]">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em]">
            <span className="text-[#858585]">CPU LOAD</span>
            <span className="text-[#858585] text-[8px] px-1.5 py-0.5 bg-[#111111] border border-[#292929]">
              SIMULATED · {avgCpu}%
            </span>
          </div>
          <div className="space-y-2">
            {cpuStats.map((s, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-[#858585]">CORE 0{i}</span>
                  <span className="text-[#F5F5F5] tabular-nums">{s.value}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#111111] overflow-hidden relative">
                  <div
                    className="h-full bg-[#F5F5F5] transition-all duration-700 ease-out"
                    style={{ width: `${s.value}%` }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "repeating-linear-gradient(90deg, transparent, transparent 6px, #090909 6px, #090909 8px)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Memory */}
        <div className="px-3.5 py-3 space-y-2">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em]">
            <span className="text-[#858585]">JS HEAP MEMORY</span>
            {!memInfo && (
              <span className="text-[#858585] text-[8px] px-1.5 py-0.5 bg-[#111111] border border-[#292929]">
                UNAVAILABLE
              </span>
            )}
          </div>
          {memInfo ? (
            <>
              <div className="h-1 w-full bg-[#111111] overflow-hidden">
                <div
                  className="h-full bg-[#D0D0D0] transition-all duration-700"
                  style={{ width: `${memRatio}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] tabular-nums">
                <span className="text-[#858585]">USED {fmtMB(memInfo.usedJSHeapSize)}</span>
                <span className="text-[#F5F5F5]">{fmtMB(memInfo.totalJSHeapSize)}</span>
              </div>
            </>
          ) : (
            <div className="text-[#858585] text-[10px]">
              Performance memory API not exposed by browser
            </div>
          )}
        </div>

        {/* Kernel / Runtime */}
        <div className="px-3.5 py-3 space-y-1.5">
          <div className="text-[9px] text-[#858585] uppercase tracking-[0.18em] mb-2">
            KERNEL // RUNTIME
          </div>
          {[
            ["OWNER", name],
            ["ENGINE", "Next.js 16.4.6"],
            ["DATA", "Supabase SSR"],
            ["LANG", "TypeScript 5"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-2 text-[10px]">
              <span className="text-[#858585] shrink-0">{k}</span>
              <span className="text-[#F5F5F5] truncate text-right">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
