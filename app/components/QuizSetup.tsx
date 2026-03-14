"use client";

import { useState } from "react";
import { AminoAcid, QuizMode, QUIZ_MODE_LABELS, getCategoryKey } from "./types";
import AminoAcidTable from "./AminoAcidTable";

interface QuizSetupProps {
  aminoAcids: AminoAcid[];
  onStart: (selected: AminoAcid[], modes: QuizMode[]) => void;
  onBack: () => void;
}

const CATEGORIES = [
  "Basic",
  "Non-polar (hydrophobic)",
  "Polar, uncharged",
  "Acidic",
] as const;

const CATEGORY_LABELS: Record<string, string> = {
  Basic: "Básicos",
  "Non-polar (hydrophobic)": "No polares",
  "Polar, uncharged": "Polares sin carga",
  Acidic: "Ácidos",
};

export default function QuizSetup({ aminoAcids, onStart, onBack }: QuizSetupProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(aminoAcids.map((aa) => aa["1_letter_code"]))
  );
  const [selectedModes, setSelectedModes] = useState<Set<QuizMode>>(
    new Set(["structure-to-name"])
  );
  const [step, setStep] = useState<"select-aa" | "select-mode">("select-aa");

  const allModes = Object.keys(QUIZ_MODE_LABELS) as QuizMode[];

  const toggleAA = (aa: AminoAcid) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(aa["1_letter_code"])) {
        if (next.size > 4) next.delete(aa["1_letter_code"]);
      } else {
        next.add(aa["1_letter_code"]);
      }
      return next;
    });
  };

  const selectAll = () =>
    setSelectedIds(new Set(aminoAcids.map((aa) => aa["1_letter_code"])));

  const selectNone = () => {
    /* keep at least 4 */
    setSelectedIds(
      new Set(aminoAcids.slice(0, 4).map((aa) => aa["1_letter_code"]))
    );
  };

  const selectCategory = (cat: string) => {
    const catIds = aminoAcids
      .filter((aa) => aa.category === cat)
      .map((aa) => aa["1_letter_code"]);
    setSelectedIds(new Set(catIds));
  };

  const toggleMode = (mode: QuizMode) => {
    setSelectedModes((prev) => {
      const next = new Set(prev);
      if (next.has(mode) && next.size === 1) return prev; // al menos 1
      if (next.has(mode)) next.delete(mode);
      else next.add(mode);
      return next;
    });
  };

  const selectedAAs = aminoAcids.filter((aa) =>
    selectedIds.has(aa["1_letter_code"])
  );

  const handleStart = () => {
    onStart(selectedAAs, Array.from(selectedModes));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <button
          className="btn btn-secondary"
          onClick={onBack}
          style={{ padding: "8px 14px" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver
        </button>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)" }}>
            Configurar Quiz
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
            Elige qué aminoácidos incluir y el modo de estudio
          </p>
        </div>
      </div>

      {/* Step tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          background: "var(--bg-card)",
          borderRadius: 12,
          padding: 4,
          marginBottom: 24,
          border: "1px solid var(--border-color)",
        }}
      >
        {(["select-aa", "select-mode"] as const).map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(s)}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: 9,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 13,
              background: step === s ? "rgba(99,102,241,0.2)" : "transparent",
              color: step === s ? "#818cf8" : "var(--text-secondary)",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: step === s ? "#818cf8" : "var(--bg-secondary)",
                color: step === s ? "white" : "var(--text-muted)",
                fontSize: 11,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {i + 1}
            </span>
            {s === "select-aa" ? `Aminoácidos (${selectedIds.size})` : `Modos (${selectedModes.size})`}
          </button>
        ))}
      </div>

      {/* Step 1: Select amino acids */}
      {step === "select-aa" && (
        <div className="animate-fade-in">
          {/* Quick filters */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            <button
              className="btn btn-secondary"
              style={{ padding: "6px 14px", fontSize: 12 }}
              onClick={selectAll}
            >
              Todos ({aminoAcids.length})
            </button>
            <button
              className="btn btn-secondary"
              style={{ padding: "6px 14px", fontSize: 12 }}
              onClick={selectNone}
            >
              Mínimo (4)
            </button>
            {CATEGORIES.map((cat) => {
              const count = aminoAcids.filter((aa) => aa.category === cat).length;
              const catKey = getCategoryKey(cat);
              return (
                <button
                  key={cat}
                  onClick={() => selectCategory(cat)}
                  style={{
                    padding: "6px 14px",
                    fontSize: 12,
                    borderRadius: 8,
                    border: `1px solid var(--color-${catKey}-border)`,
                    background: `var(--color-${catKey}-bg)`,
                    color: `var(--color-${catKey})`,
                    cursor: "pointer",
                    fontWeight: 600,
                    transition: "all 0.15s ease",
                  }}
                >
                  Solo {CATEGORY_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>

          <div
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-color)",
              borderRadius: 16,
              padding: 20,
              overflowY: "auto",
            }}
          >
            <AminoAcidTable
              aminoAcids={aminoAcids}
              selectable
              selectedIds={selectedIds}
              onToggleSelect={toggleAA}
              compact
            />
          </div>

          <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
            <button
              className="btn btn-primary"
              onClick={() => setStep("select-mode")}
              disabled={selectedIds.size < 4}
            >
              Siguiente: Elegir Modos
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 3l5 5-5 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          {selectedIds.size < 4 && (
            <p style={{ textAlign: "right", fontSize: 12, color: "var(--color-warning)", marginTop: 8 }}>
              Selecciona al menos 4 aminoácidos
            </p>
          )}
        </div>
      )}

      {/* Step 2: Select modes */}
      {step === "select-mode" && (
        <div className="animate-fade-in">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            {allModes.map((mode) => {
              const info = QUIZ_MODE_LABELS[mode];
              const active = selectedModes.has(mode);
              return (
                <button
                  key={mode}
                  onClick={() => toggleMode(mode)}
                  style={{
                    background: active ? "rgba(99,102,241,0.12)" : "var(--bg-card)",
                    border: active
                      ? "2px solid rgba(99,102,241,0.5)"
                      : "2px solid var(--border-color)",
                    borderRadius: 14,
                    padding: "16px 20px",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span style={{ fontSize: 28 }}>{info.icon}</span>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: active ? "#818cf8" : "var(--text-primary)",
                        marginBottom: 4,
                      }}
                    >
                      {info.title}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.4 }}>
                      {info.description}
                    </p>
                  </div>
                  {/* Checkbox */}
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      border: active ? "2px solid #818cf8" : "2px solid var(--border-color)",
                      background: active ? "#818cf8" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transition: "all 0.15s ease",
                    }}
                  >
                    {active && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Summary */}
          <div
            style={{
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: 12,
              padding: "14px 18px",
              marginBottom: 20,
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
            }}
          >
            <span style={{ fontSize: 20 }}>📋</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#818cf8", marginBottom: 2 }}>
                Resumen del Quiz
              </p>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                <strong style={{ color: "var(--text-primary)" }}>{selectedIds.size}</strong> aminoácidos ×{" "}
                <strong style={{ color: "var(--text-primary)" }}>{selectedModes.size}</strong> modo(s) ={" "}
                <strong style={{ color: "#818cf8" }}>
                  {selectedIds.size * selectedModes.size} preguntas
                </strong>{" "}en total
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              className="btn btn-secondary"
              onClick={() => setStep("select-aa")}
            >
              Atrás
            </button>
            <button
              className="btn btn-success"
              onClick={handleStart}
              disabled={selectedModes.size === 0}
            >
              🚀 Iniciar Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
