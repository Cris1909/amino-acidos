"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AminoAcid, getCategoryKey, getCategoryLabel, getCategoryColor } from "./types";

interface AminoAcidModalProps {
  aminoAcid: AminoAcid | null;
  onClose: () => void;
}

export default function AminoAcidModal({ aminoAcid, onClose }: AminoAcidModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    if (aminoAcid) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [aminoAcid]);

  if (!aminoAcid) return null;

  const catKey = getCategoryKey(aminoAcid.category);
  const catLabel = getCategoryLabel(aminoAcid.category);
  const catColor = getCategoryColor(aminoAcid.category);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content" ref={modalRef}>
        {/* Header */}
        <div
          style={{
            padding: "24px 28px 20px",
            borderBottom: "1px solid var(--border-color)",
            background: `linear-gradient(135deg, var(--color-${catKey}-bg, rgba(59,130,246,0.1)), transparent)`,
            borderRadius: "24px 24px 0 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              {/* Category badge */}
              <span className={`badge badge-${catKey}`} style={{ marginBottom: 10, display: "inline-flex" }}>
                {catLabel}
              </span>

              {/* Names */}
              <h2
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  lineHeight: 1.1,
                  marginBottom: 4,
                }}
              >
                {aminoAcid.name_spanish}
              </h2>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", fontWeight: 400 }}>
                {aminoAcid.name_english}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 10,
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "var(--text-secondary)",
                flexShrink: 0,
                marginLeft: 16,
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.1)";
                (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "var(--bg-card)";
                (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 28px" }}>
          {/* Codes section */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "14px 18px",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                Código 1 Letra
              </p>
              <span
                style={{
                  fontSize: 42,
                  fontWeight: 900,
                  color: catColor,
                  lineHeight: 1,
                  fontFamily: "monospace",
                }}
              >
                {aminoAcid["1_letter_code"]}
              </span>
            </div>
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "14px 18px",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                Código 3 Letras
              </p>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: catColor,
                  lineHeight: 1,
                  fontFamily: "monospace",
                }}
              >
                {aminoAcid["3_letter_code"]}
              </span>
            </div>
          </div>

          {/* Large structure image */}
          <div
            style={{
              background: "white",
              border: "1px solid var(--border-color)",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              marginBottom: 20,
              minHeight: 220,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Glow backdrop */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(ellipse at center, ${catColor}18 0%, transparent 0%)`,
              }}
            />
            <Image
              src={aminoAcid.image}
              alt={`Estructura química de ${aminoAcid.name_spanish}`}
              width={340}
              height={240}
              style={{
                objectFit: "contain",
                position: "relative",
                zIndex: 1,
                filter: "brightness(1) contrast(1.05) saturate(0.9)",
                maxHeight: 220,
                width: "auto",
              }}
              priority
            />
          </div>

          {/* Stats */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 14px",
              background: `var(--color-${catKey}-bg, var(--bg-card))`,
              border: `1px solid var(--color-${catKey}-border, var(--border-color))`,
              borderRadius: 10,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ color: catColor, flexShrink: 0 }}>
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 5v3.5l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Clasificado como <strong style={{ color: catColor }}>{catLabel}</strong>
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 28px",
            borderTop: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: 13 }}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
