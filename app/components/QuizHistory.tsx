"use client";

import { QuizResult, QUIZ_MODE_LABELS, QuizMode } from "./types";

interface QuizHistoryProps {
  onClose: () => void;
}

export default function QuizHistory({ onClose }: QuizHistoryProps) {
  const history: QuizResult[] = (() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("aminoacid_quiz_history") || "[]");
    } catch {
      return [];
    }
  })();

  const clearHistory = () => {
    localStorage.removeItem("aminoacid_quiz_history");
    window.location.reload();
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          className="btn btn-secondary"
          onClick={onClose}
          style={{ padding: "8px 14px" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver
        </button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)" }}>
            Historial de Quizes
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
            {history.length} {history.length === 1 ? "quiz realizado" : "quizes realizados"}
          </p>
        </div>
        {history.length > 0 && (
          <button className="btn btn-danger" onClick={clearHistory} style={{ fontSize: 12 }}>
            Borrar todo
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: 16,
            padding: "48px 24px",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 40, marginBottom: 12 }}>📭</p>
          <p style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>
            No hay historial aún
          </p>
          <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            Completa tu primer quiz para ver los resultados aquí.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...history].reverse().map((r) => {
            const pct =
              r.totalQuestions > 0
                ? Math.round((r.correctAnswers / r.totalQuestions) * 100)
                : 0;
            const color =
              pct >= 80
                ? "var(--color-success)"
                : pct >= 50
                ? "var(--color-warning)"
                : "var(--color-error)";
            const emoji = pct >= 90 ? "🏆" : pct >= 70 ? "⭐" : pct >= 50 ? "💪" : "📚";

            return (
              <div
                key={r.id}
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 14,
                  padding: "16px 18px",
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto",
                  gap: 14,
                  alignItems: "center",
                }}
              >
                {/* Score circle small */}
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    background: `${color}18`,
                    border: `2px solid ${color}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: 14 }}>{emoji}</span>
                  <span style={{ fontSize: 11, fontWeight: 800, color, lineHeight: 1 }}>
                    {pct}%
                  </span>
                </div>

                {/* Info */}
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
                    {r.correctAnswers}/{r.totalQuestions} correctas &nbsp;·&nbsp;{" "}
                    <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>
                      {formatTime(r.timeSeconds)}
                    </span>
                  </p>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {r.modes.map((m) => (
                      <span
                        key={m}
                        style={{
                          fontSize: 10,
                          background: "rgba(99,102,241,0.1)",
                          border: "1px solid rgba(99,102,241,0.2)",
                          borderRadius: 100,
                          padding: "2px 7px",
                          color: "#818cf8",
                          fontWeight: 600,
                        }}
                      >
                        {QUIZ_MODE_LABELS[m as QuizMode].icon} {QUIZ_MODE_LABELS[m as QuizMode].title}
                      </span>
                    ))}
                  </div>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 5 }}>
                    {formatDate(r.date)} · {r.aminoAcidsUsed.length} aminoácidos
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
