"use client";

import { useState, useCallback } from "react";
import aminoAcids from "./data/data.json";
import { AminoAcid, QuizMode, QuizResult } from "./components/types";
import AminoAcidTable from "./components/AminoAcidTable";
import AminoAcidModal from "./components/AminoAcidModal";
import QuizSetup from "./components/QuizSetup";
import Quiz, { buildQuestions } from "./components/Quiz";
import QuizResults from "./components/QuizResults";
import QuizHistory from "./components/QuizHistory";

type View = "home" | "explore" | "quiz-setup" | "quiz" | "results" | "history";

const CATEGORY_LEGEND = [
  { label: "Básico", key: "basic", color: "var(--color-basic)" },
  { label: "No polar", key: "nonpolar", color: "var(--color-nonpolar)" },
  { label: "Polar sin carga", key: "polar", color: "var(--color-polar)" },
  { label: "Ácido", key: "acidic", color: "var(--color-acidic)" },
];

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [selectedModal, setSelectedModal] = useState<AminoAcid | null>(null);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<ReturnType<typeof buildQuestions>>([]);
  const [quizModes, setQuizModes] = useState<QuizMode[]>([]);
  const [quizAminoAcids, setQuizAminoAcids] = useState<AminoAcid[]>([]);
  const [quizResult, setQuizResult] = useState<Omit<QuizResult, "id" | "date"> | null>(null);

  const saveResult = useCallback(
    (result: Omit<QuizResult, "id" | "date">) => {
      const full: QuizResult = {
        ...result,
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
      };
      const prev: QuizResult[] = (() => {
        try {
          return JSON.parse(localStorage.getItem("aminoacid_quiz_history") || "[]");
        } catch {
          return [];
        }
      })();
      localStorage.setItem(
        "aminoacid_quiz_history",
        JSON.stringify([...prev, full].slice(-50))
      );
    },
    []
  );

  const navigate = (v: View) => {
    setSelectedModal(null);
    setView(v);
  };

  const handleStartQuiz = (selected: AminoAcid[], modes: QuizMode[]) => {
    const qs = buildQuestions(selected, modes);
    setQuizQuestions(qs);
    setQuizModes(modes);
    setQuizAminoAcids(selected);
    navigate("quiz");
  };

  const handleQuizFinish = (
    correct: number,
    wrong: { question: AminoAcid; mode: QuizMode; selectedAnswer: AminoAcid }[],
    timeSeconds: number
  ) => {
    const result: Omit<QuizResult, "id" | "date"> = {
      modes: quizModes,
      totalQuestions: quizQuestions.length,
      correctAnswers: correct,
      timeSeconds,
      aminoAcidsUsed: quizAminoAcids.map((aa) => aa["1_letter_code"]),
      wrongAnswers: wrong,
    };
    setQuizResult(result);
    saveResult(result);
    navigate("results");
  };

  const handleRetryWrong = () => {
    if (!quizResult) return;
    const wrongAAs = quizResult.wrongAnswers.map((w) => w.question);
    const qs = buildQuestions(wrongAAs, quizModes);
    setQuizQuestions(qs);
    setQuizAminoAcids(wrongAAs);
    navigate("quiz");
  };

  const historyCount = (() => {
    if (typeof window === "undefined") return 0;
    try {
      return (JSON.parse(localStorage.getItem("aminoacid_quiz_history") || "[]") as QuizResult[]).length;
    } catch {
      return 0;
    }
  })();

  return (
    <div
      className="bg-gradient-radial"
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* Topbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(15, 17, 23, 0.85)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid var(--border-color)",
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <button
          onClick={() => navigate("home")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: 0,
          }}
        >
          <span style={{ fontSize: 22 }}>⚗️</span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "var(--text-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            Amino<span style={{ color: "#818cf8" }}>Quiz</span>
          </span>
        </button>

        <div style={{ flex: 1 }} />

        {/* Nav links */}
        {(["home", "explore", "quiz-setup", "results", "history"] as const).filter(
          (v) => v === "explore" || v === "history"
        ).map((v) => (
          <button
            key={v}
            onClick={() => navigate(v)}
            style={{
              background: view === v ? "rgba(99,102,241,0.15)" : "none",
              border: "none",
              borderRadius: 8,
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              color: view === v ? "#818cf8" : "var(--text-secondary)",
              transition: "all 0.15s ease",
            }}
          >
            {v === "explore" ? "📊 Tabla" : `📋 Historial${historyCount > 0 ? ` (${historyCount})` : ""}`}
          </button>
        ))}
      </header>

      <main
        style={{
          flex: 1,
          maxWidth: 900,
          width: "100%",
          margin: "0 auto",
          padding: "32px 24px 64px",
        }}
      >
        {/* ─── HOME ─────────────────────────────────── */}
        {view === "home" && (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {/* Hero */}
            <div style={{ textAlign: "center", paddingTop: 24 }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>⚗️</div>
              <h1
                style={{
                  fontSize: "clamp(28px, 5vw, 48px)",
                  fontWeight: 900,
                  background: "linear-gradient(135deg, #f0f4ff 0%, #818cf8 60%, #ec4899 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  lineHeight: 1.1,
                  marginBottom: 16,
                }}
              >
                Tabla Periódica de<br />Aminoácidos
              </h1>
              <p
                style={{
                  fontSize: 16,
                  color: "var(--text-secondary)",
                  maxWidth: 480,
                  margin: "0 auto 28px",
                  lineHeight: 1.6,
                }}
              >
                Aprende los 20 aminoácidos estándar de forma interactiva con quizes adaptativos y múltiples modalidades de estudio.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate("explore")}
                  style={{ padding: "13px 28px", fontSize: 15 }}
                >
                  📊 Ver Tabla Periódica
                </button>
                <button
                  className="btn btn-success"
                  onClick={() => navigate("quiz-setup")}
                  style={{ padding: "13px 28px", fontSize: 15 }}
                >
                  🚀 Iniciar Quiz
                </button>
              </div>
            </div>

            {/* Features */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 14,
              }}
            >
              {[
                {
                  icon: "🔬",
                  title: "Tabla Interactiva",
                  desc: "Explora los 20 aminoácidos clasificados por categoría. Haz clic para ver la estructura en detalle.",
                },
                {
                  icon: "🎯",
                  title: "4 Modos de Quiz",
                  desc: "Estructura→Nombre, Nombre→Estructura, Código→Nombre y Nombre→Código.",
                },
                {
                  icon: "📈",
                  title: "Seguimiento",
                  desc: "Tu historial de quizes se guarda localmente para que puedas ver tu progreso.",
                },
                {
                  icon: "🔁",
                  title: "Repaso Inteligente",
                  desc: "Al terminar, repasa solo los que fallaste para optimizar tu aprendizaje.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  style={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-color)",
                    borderRadius: 14,
                    padding: "18px 16px",
                  }}
                >
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>
                    {f.title}
                  </h3>
                  <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Category legend */}
            <div
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
                borderRadius: 14,
                padding: "18px 20px",
              }}
            >
              <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
                Categorías de Aminoácidos
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {CATEGORY_LEGEND.map((c) => (
                  <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 3,
                        background: c.color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                marginTop: 32,
                paddingTop: 24,
                borderTop: "1px solid var(--border-color)",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                Hecho con amor para July 🩵💜
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12 }}>
                <a
                  href="https://github.com/Cris1909/amino-acid"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--text-secondary)", fontSize: 13 }}
                >
                  Repositorio
                </a>
                <span style={{ color: "var(--text-muted)" }}>•</span>
                <a
                  href="https://github.com/Cris1909"
                  target="_blnak"
                  rel="noopener noreferrer"
                  style={{ color: "var(--text-secondary)", fontSize: 13 }}
                >
                  Cris1909
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ─── EXPLORE ──────────────────────────────── */}
        {view === "explore" && (
          <div className="animate-fade-in">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 24,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: "var(--text-primary)",
                    marginBottom: 4,
                  }}
                >
                  Tabla Periódica
                </h1>
                <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  Haz clic en cualquier aminoácido para ver sus detalles
                </p>
              </div>
              <button
                className="btn btn-success"
                onClick={() => navigate("quiz-setup")}
              >
                🚀 Iniciar Quiz
              </button>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 20 }}>
              {CATEGORY_LEGEND.map((c) => (
                <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: c.color }} />
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{c.label}</span>
                </div>
              ))}
            </div>

            <AminoAcidTable
              aminoAcids={aminoAcids as AminoAcid[]}
              onSelect={(aa) => setSelectedModal(aa)}
            />
          </div>
        )}

        {/* ─── QUIZ SETUP ───────────────────────────── */}
        {view === "quiz-setup" && (
          <QuizSetup
            aminoAcids={aminoAcids as AminoAcid[]}
            onStart={handleStartQuiz}
            onBack={() => navigate("home")}
          />
        )}

        {/* ─── QUIZ ─────────────────────────────────── */}
        {view === "quiz" && quizQuestions.length > 0 && (
          <Quiz
            questions={quizQuestions}
            onFinish={handleQuizFinish}
            onBack={() => navigate("quiz-setup")}
          />
        )}

        {/* ─── RESULTS ──────────────────────────────── */}
        {view === "results" && quizResult && (
          <QuizResults
            result={quizResult}
            modes={quizModes}
            onRetryWrong={handleRetryWrong}
            onNewQuiz={() => navigate("quiz-setup")}
            onHome={() => navigate("home")}
          />
        )}

        {/* ─── HISTORY ──────────────────────────────── */}
        {view === "history" && (
          <QuizHistory onClose={() => navigate("home")} />
        )}
      </main>

      {/* Modal */}
      <AminoAcidModal
        aminoAcid={selectedModal}
        onClose={() => setSelectedModal(null)}
      />
    </div>
  );
}
