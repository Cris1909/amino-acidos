"use client";

import Image from "next/image";
import { AminoAcid, QuizMode, QuizResult, QUIZ_MODE_LABELS, getCategoryKey } from "./types";

interface QuizResultsProps {
  result: Omit<QuizResult, "id" | "date">;
  modes: QuizMode[];
  onRetryWrong: () => void;
  onNewQuiz: () => void;
  onHome: () => void;
}

function ScoreCircle({ correct, total }: { correct: number; total: number }) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (pct / 100) * circumference;

  const color =
    pct >= 80 ? "var(--color-success)" : pct >= 50 ? "var(--color-warning)" : "var(--color-error)";

  const emoji = pct >= 90 ? "🏆" : pct >= 70 ? "⭐" : pct >= 50 ? "💪" : "📚";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ position: "relative", width: 130, height: 130 }}>
        <svg
          width="130"
          height="130"
          viewBox="0 0 130 130"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="var(--bg-card)"
            strokeWidth="10"
          />
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeDasharray={`${strokeDash} ${circumference - strokeDash}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 26, lineHeight: 1 }}>{emoji}</span>
          <span style={{ fontSize: 22, fontWeight: 900, color, lineHeight: 1.2 }}>
            {pct}%
          </span>
        </div>
      </div>
      <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
        <strong style={{ color: "var(--text-primary)" }}>{correct}</strong> / {total} correctas
      </p>
    </div>
  );
}

export default function QuizResults({
  result,
  modes,
  onRetryWrong,
  onNewQuiz,
  onHome,
}: QuizResultsProps) {
  const pct =
    result.totalQuestions > 0
      ? Math.round((result.correctAnswers / result.totalQuestions) * 100)
      : 0;

  const minutes = Math.floor(result.timeSeconds / 60);
  const seconds = result.timeSeconds % 60;

  const message =
    pct >= 90
      ? "¡Excelente! Dominas los aminoácidos. 🎉"
      : pct >= 70
      ? "¡Muy bien! Sigue practicando para perfeccionar."
      : pct >= 50
      ? "Buen intento. Repasa los que fallaste."
      : "¡No te rindas! La práctica hace al maestro.";

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Score */}
      <div
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border-color)",
          borderRadius: 20,
          padding: "28px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          textAlign: "center",
        }}
      >
        <ScoreCircle correct={result.correctAnswers} total={result.totalQuestions} />
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", marginBottom: 6 }}>
            Quiz Completado
          </h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>{message}</p>
        </div>

        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 10,
            width: "100%",
            marginTop: 4,
          }}
        >
          {[
            { label: "Correctas", value: result.correctAnswers, color: "var(--color-success)" },
            { label: "Errores", value: result.wrongAnswers.length, color: "var(--color-error)" },
            {
              label: "Tiempo",
              value: `${minutes > 0 ? `${minutes}m ` : ""}${seconds}s`,
              color: "var(--color-warning)",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "12px 8px",
              }}
            >
              <p style={{ fontSize: 18, fontWeight: 800, color: stat.color }}>
                {stat.value}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Modes used */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          {modes.map((m) => (
            <span
              key={m}
              style={{
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.25)",
                borderRadius: 100,
                padding: "3px 10px",
                fontSize: 11,
                color: "#818cf8",
                fontWeight: 600,
              }}
            >
              {QUIZ_MODE_LABELS[m].icon} {QUIZ_MODE_LABELS[m].title}
            </span>
          ))}
        </div>
      </div>

      {/* Wrong answers review */}
      {result.wrongAnswers.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "var(--text-primary)",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ color: "var(--color-error)" }}>❌</span>
            Respuestas incorrectas ({result.wrongAnswers.length})
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {result.wrongAnswers.map((wa, i) => {
              const catKey = getCategoryKey(wa.question.category);
              return (
                <div
                  key={i}
                  style={{
                    background: "rgba(239,68,68,0.06)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: 14,
                    padding: "14px 16px",
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto",
                    gap: 14,
                    alignItems: "center",
                  }}
                >
                  <Image
                    src={wa.question.image}
                    alt={wa.question.name_spanish}
                    width={56}
                    height={44}
                    style={{ objectFit: "contain" }}
                  />
                  <div>
                    <p
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "var(--text-primary)",
                        marginBottom: 2,
                      }}
                    >
                      {wa.question.name_spanish}
                    </p>
                    <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {wa.question["1_letter_code"]} · {wa.question["3_letter_code"]}
                    </p>
                    <p style={{ fontSize: 11, color: "var(--color-error)", marginTop: 4 }}>
                      Tu respuesta: {wa.selectedAnswer.name_spanish}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: `var(--color-${catKey})`,
                      background: `var(--color-${catKey}-bg)`,
                      border: `1px solid var(--color-${catKey}-border)`,
                      borderRadius: 100,
                      padding: "3px 8px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {QUIZ_MODE_LABELS[wa.mode].icon}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {result.wrongAnswers.length > 0 && (
          <button className="btn btn-primary" onClick={onRetryWrong} style={{ width: "100%", padding: "13px" }}>
            🔁 Repasar errores ({result.wrongAnswers.length})
          </button>
        )}
        <button className="btn btn-secondary" onClick={onNewQuiz} style={{ width: "100%", padding: "13px" }}>
          🎯 Nuevo Quiz
        </button>
        <button className="btn btn-secondary" onClick={onHome} style={{ width: "100%", padding: "13px" }}>
          🏠 Volver al inicio
        </button>
      </div>
    </div>
  );
}
