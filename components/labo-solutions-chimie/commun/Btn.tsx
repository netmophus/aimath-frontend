"use client";

import type { ReactNode } from "react";

/** Bouton du laboratoire : 44 px de haut au moins, contour ou plein. */
export function Btn({
  onClick,
  children,
  disabled,
  plein,
  pressed,
  label,
  describedBy,
}: {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  plein?: boolean;
  pressed?: boolean;
  label?: string;
  describedBy?: string;
}) {
  const style = plein
    ? "border-[#2563EB] bg-[#2563EB] text-white hover:bg-[#1d4ed8]"
    : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={label}
      aria-describedby={describedBy}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}
