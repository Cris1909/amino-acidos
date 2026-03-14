"use client";

import { AminoAcid, getCategoryKey, getCategoryLabel } from "./types";
import AminoAcidCard from "./AminoAcidCard";

interface AminoAcidTableProps {
  aminoAcids: AminoAcid[];
  onSelect?: (aminoAcid: AminoAcid) => void;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (aminoAcid: AminoAcid) => void;
  compact?: boolean;
  highlightMap?: Map<string, "correct" | "incorrect" | "selected">;
}

const CATEGORY_ORDER = [
  "Basic",
  "Non-polar (hydrophobic)",
  "Polar, uncharged",
  "Acidic",
];

export default function AminoAcidTable({
  aminoAcids,
  onSelect,
  selectable = false,
  selectedIds,
  onToggleSelect,
  compact = false,
  highlightMap,
}: AminoAcidTableProps) {
  const grouped = CATEGORY_ORDER.reduce<Record<string, AminoAcid[]>>(
    (acc, cat) => {
      acc[cat] = aminoAcids.filter((aa) => aa.category === cat);
      return acc;
    },
    {}
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 16 : 24 }}>
      {CATEGORY_ORDER.filter((cat) => grouped[cat].length > 0).map((category) => {
        const catKey = getCategoryKey(category);
        return (
          <div key={category}>
            {/* Category header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: compact ? 8 : 12,
              }}
            >
              <div
                style={{
                  width: 4,
                  height: 18,
                  borderRadius: 2,
                  background: `var(--color-${catKey})`,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: `var(--color-${catKey})`,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {getCategoryLabel(category)}
              </span>
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: `var(--color-${catKey})`,
                  opacity: 0.2,
                  borderRadius: 4,
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  fontWeight: 500,
                }}
              >
                {grouped[category].length} aminoácidos
              </span>
            </div>

            {/* Cards grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(auto-fill, minmax(${compact ? 76 : 112}px, 1fr))`,
                gap: compact ? 8 : 12,
              }}
            >
              {grouped[category].map((aa) => (
                <AminoAcidCard
                  key={aa["1_letter_code"]}
                  aminoAcid={aa}
                  onClick={onSelect}
                  selectable={selectable}
                  selected={selectedIds?.has(aa["1_letter_code"])}
                  onToggleSelect={onToggleSelect}
                  compact={compact}
                  highlight={highlightMap?.get(aa["1_letter_code"]) ?? null}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
