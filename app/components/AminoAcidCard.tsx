"use client";

import Image from "next/image";
import { AminoAcid, getCategoryKey, getCategoryLabel } from "./types";

interface AminoAcidCardProps {
  aminoAcid: AminoAcid;
  onClick?: (aminoAcid: AminoAcid) => void;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (aminoAcid: AminoAcid) => void;
  compact?: boolean;
  highlight?: "correct" | "incorrect" | "selected" | null;
}

export default function AminoAcidCard({
  aminoAcid,
  onClick,
  selectable,
  selected,
  onToggleSelect,
  compact = false,
  highlight,
}: AminoAcidCardProps) {
  const catKey = getCategoryKey(aminoAcid.category);
  const catLabel = getCategoryLabel(aminoAcid.category);

  const handleClick = () => {
    if (selectable && onToggleSelect) {
      onToggleSelect(aminoAcid);
    } else if (onClick) {
      onClick(aminoAcid);
    }
  };

  let borderOverride = "";
  if (highlight === "correct")
    borderOverride =
      "border-2 border-green-400 shadow-[0_0_18px_rgba(34,197,94,0.5)]";
  else if (highlight === "incorrect")
    borderOverride =
      "border-2 border-red-400 shadow-[0_0_18px_rgba(239,68,68,0.4)]";
  else if (highlight === "selected")
    borderOverride =
      "border-2 border-blue-400 shadow-[0_0_18px_rgba(59,130,246,0.4)]";

  return (
    <div
      onClick={handleClick}
      className={`
        card-${catKey}
        relative rounded-2xl cursor-pointer
        transition-all duration-300 ease-out
        hover:scale-[1.06] hover:z-10
        ${compact ? "p-2" : "p-0"}
        ${borderOverride || "border"}
        ${selected ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-transparent scale-[1.03]" : ""}
        animate-fade-in
      `}
      style={{
        minWidth: compact ? 80 : 120,
        width: compact ? 80 : 130,
        cursor: "pointer",
        transitionProperty: "all",
        transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        transitionDuration: "0.3s",
        filter: selected ? "brightness(1.12)" : "brightness(1)",
        boxShadow: selected
          ? "0 0 24px rgba(59,130,246,0.5), 0 4px 20px rgba(0,0,0,0.3)"
          : highlight
          ? undefined
          : "0 4px 16px rgba(0,0,0,0.25)",
        borderColor: selected ? "rgba(59,130,246,0.6)" : undefined,
        borderWidth: selected ? 2 : undefined,
        overflow: "hidden",
      }}
      title={aminoAcid.name_spanish}
    >
      {/* Header: codes */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          padding: compact ? "6px 8px 4px" : "10px 12px 6px",
        }}
      >
        <span
          style={{
            color: `var(--color-${catKey})`,
            fontSize: compact ? 11 : 13,
            fontWeight: 700,
            letterSpacing: "0.03em",
            opacity: 0.9,
          }}
        >
          {aminoAcid["1_letter_code"]}
        </span>
        <span
          style={{
            fontSize: compact ? 17 : 24,
            fontWeight: 900,
            color: `var(--color-${catKey})`,
            lineHeight: 1,
            letterSpacing: "-0.01em",
            textShadow: `0 0 20px color-mix(in srgb, var(--color-${catKey}) 40%, transparent)`,
          }}
        >
          {aminoAcid["3_letter_code"]}
        </span>
      </div>

      {/* Structure image — white zone */}
      <div
        style={{
          background: "white",
          margin: compact ? "0 6px" : "0 10px",
          borderRadius: 10,
          display: "grid",
          placeItems: "center",
          height: compact ? 58 : 96,
          overflow: "hidden",
          boxShadow: "inset 0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <Image
          src={aminoAcid.image}
          alt={aminoAcid.name_english}
          width={compact ? 70 : 110}
          height={compact ? 58 : 90}
          style={{
            objectFit: "contain",
            filter: "brightness(0.96) contrast(1.08)",
          }}
        />
      </div>

      {/* Name */}
      <p
        style={{
          fontSize: compact ? 9 : 11,
          color: "var(--text-secondary)",
          textAlign: "center",
          lineHeight: 1.3,
          margin: compact ? "5px 4px 10px" : "7px 8px 14px",
          fontWeight: 600,
          letterSpacing: "0.01em",
        }}
      >
        {aminoAcid.name_spanish}
      </p>

      {/* Category color accent bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `var(--color-${catKey})`,
          borderRadius: "0 0 14px 14px",
          opacity: 0.85,
        }}
      />
    </div>
  );
}
