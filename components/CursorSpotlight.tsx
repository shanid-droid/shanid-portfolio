"use client";

import { useEffect, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function CursorSpotlight() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isTouchDevice = isClient
    ? window.matchMedia("(pointer: coarse)").matches
    : true;

  useEffect(() => {
    if (!isClient || isTouchDevice) return;

    let rafId: number;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const updatePosition = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      document.documentElement.style.setProperty("--mouse-x", `${currentX.toFixed(1)}px`);
      document.documentElement.style.setProperty("--mouse-y", `${currentY.toFixed(1)}px`);

      rafId = requestAnimationFrame(updatePosition);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [isClient, isTouchDevice]);

  if (!isClient || isTouchDevice) return null;

  return (
    <div
      aria-hidden="true"
      className="cursor-ambient-light fixed inset-0 pointer-events-none z-30 transition-opacity duration-500"
    />
  );
}
