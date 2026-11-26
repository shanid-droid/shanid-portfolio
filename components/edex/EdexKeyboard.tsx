"use client";

import { useEffect, useRef, useState } from "react";
import { playClick } from "@/lib/audioEngine";

interface EdexKeyboardProps {
  onKeyPress: (char: string) => void;
}

const ROWS: string[][] = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "BKSP"],
  ["TAB", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["CAPS", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "ENTER"],
  ["SHIFT", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "SHIFT"],
  ["SPACE"],
];

const SPECIAL = new Set(["BKSP", "TAB", "ENTER", "CAPS", "SHIFT", "SPACE"]);

function charToKey(key: string): string {
  if (key === " ") return "SPACE";
  if (key === "Backspace") return "BKSP";
  if (key === "Tab") return "TAB";
  if (key === "Enter") return "ENTER";
  if (key === "CapsLock") return "CAPS";
  if (key === "Shift") return "SHIFT";
  return key.toUpperCase();
}

export function EdexKeyboard({ onKeyPress }: EdexKeyboardProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = (k: string) => {
    setActiveKey(k);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setActiveKey(null), 130);
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      flash(charToKey(e.key));
    };
    window.addEventListener("keydown", onDown);
    return () => window.removeEventListener("keydown", onDown);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handlePress = (key: string) => {
    playClick();
    flash(key);
    if (key === "BKSP") { onKeyPress("BACKSPACE"); return; }
    if (key === "ENTER") { onKeyPress("ENTER"); return; }
    if (key === "SPACE") { onKeyPress(" "); return; }
    if (key === "TAB") { onKeyPress("\t"); return; }
    if (SPECIAL.has(key)) return;
    onKeyPress(key.toLowerCase());
  };

  return (
    <div className="bg-[#0B0B0B] border border-[#292929] flex flex-col overflow-hidden font-mono select-none">
      <div className="px-3.5 py-2 border-b border-[#292929] bg-[#111111] text-[9px] text-[#858585] uppercase tracking-[0.2em] shrink-0 flex items-center justify-between">
        <span className="text-[#F5F5F5]">INPUT MATRIX</span>
        <span className="text-[#5C5C5C]">QWERTY // HID</span>
      </div>
      <div className="flex-1 px-2.5 py-2 flex flex-col justify-center gap-1 overflow-hidden">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1 justify-center">
            {row.map((key, ki) => {
              const isActive = activeKey === key;
              const isSpecial = SPECIAL.has(key);
              const flexClass =
                key === "SPACE"
                  ? "flex-1 max-w-[220px]"
                  : key === "BKSP" || key === "ENTER"
                    ? "flex-[1.7]"
                    : key === "SHIFT" || key === "CAPS" || key === "TAB"
                      ? "flex-[1.4]"
                      : "flex-1";
              return (
                <button
                  key={`${ri}-${ki}-${key}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handlePress(key);
                  }}
                  className={`${flexClass} h-6 text-[8px] tracking-wider border transition-all duration-75 cursor-pointer overflow-hidden ${
                    isActive
                      ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#050505] translate-y-[0.5px]"
                      : isSpecial
                        ? "border-[#292929] bg-[#111111] text-[#858585] hover:border-[#777777] hover:text-[#F5F5F5]"
                        : "border-[#222222] bg-[#080808] text-[#D0D0D0] hover:border-[#777777] hover:bg-[#111111] hover:text-[#FFFFFF]"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
