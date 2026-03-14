"use client";

import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import {
  AminoAcid,
  QuizMode,
  QuizQuestion,
  QUIZ_MODE_LABELS,
  getCategoryKey,
} from "./types";

interface QuizProps {
  questions: QuizQuestion[];
  onFinish: (
    correct: number,
    wrong: { question: AminoAcid; mode: QuizMode; selectedAnswer: AminoAcid }[],
    timeSeconds: number
  ) => void;
  onBack: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildQuestions(
  aminoAcids: AminoAcid[],
  modes: QuizMode[]
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  for (const mode of modes) {
    for (const aa of aminoAcids) {
      const wrongPool = aminoAcids.filter(
        (a) => a["1_letter_code"] !== aa["1_letter_code"]
      );
      const wrongOptions = shuffleArray(wrongPool).slice(0, 3);
      const options = shuffleArray([aa, ...wrongOptions]);
      questions.push({
        aminoAcid: aa,
        mode,
        options,
        correctAnswer: aa,
      });
    }
  }
  return shuffleArray(questions);
}

function QuestionCard({
  question,
  index,
  total,
  onAnswer,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  onAnswer: (selected: AminoAcid) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const catKey = getCategoryKey(question.aminoAcid.category);
  const modeInfo = QUIZ_MODE_LABELS[question.mode];

  const handleSelect = (option: AminoAcid) => {
    if (revealed) return;
    setSelected(option["1_letter_code"]);
    setRevealed(true);
    setTimeout(() => onAnswer(option), 1100);
  };

  const isNameMode =
    question.mode === "code-to-name" || question.mode === "name-to-code";

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Mode badge */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>{modeInfo.icon}</span>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {modeInfo.title}
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 12,
            color: "var(--text-muted)",
            fontWeight: 500,
          }}
        >
          {index + 1} / {total}
        </span>
      </div>

      {/* Stimulus (what we show the user) */}
      <div
        style={{
          background: "var(--bg-secondary)",
          border: `1px solid var(--color-${catKey}-border, var(--border-color))`,
          borderRadius: 18,
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          position: "relative",
          minHeight: 180,
          backgroundColor:
            question.mode === "structure-to-name" ? "white" :
              ``
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              `radial-gradient(ellipse at center, var(--color-${catKey}-bg, rgba(99,102,241,0.06)) 0%, transparent 70%)`,
          }}
        />

        {(question.mode === "structure-to-name" ||
          question.mode === "name-to-structure") && (
            <>
              {question.mode === "structure-to-name" ? (
                /* Show structure */
                <div style={{ position: "relative", zIndex: 1, }}>
                  <Image
                    src={question.aminoAcid.image}
                    alt="Estructura"
                    width={260}
                    height={180}
                    style={{ objectFit: "contain", maxHeight: 160, width: "auto" }}
                    priority
                  />
                </div>
              ) : (
                /* Show name */
                <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>
                    ¿Cuál es la estructura de...?
                  </p>
                  <h2
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "var(--text-primary)",
                    }}
                  >
                    {question.aminoAcid.name_spanish}
                  </h2>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
                    {question.aminoAcid.name_english}
                  </p>
                </div>
              )}
            </>
          )}

        {question.mode === "code-to-name" && (
          <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>
              ¿Qué aminoácido tiene este código?
            </p>
            <span
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: `var(--color-${catKey})`,
                fontFamily: "monospace",
                lineHeight: 1,
                filter: "drop-shadow(0 0 20px currentColor)",
              }}
            >
              {question.aminoAcid["1_letter_code"]}
            </span>
          </div>
        )}

        {question.mode === "name-to-code" && (
          <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>
              ¿Cuál es el código de 1 letra de...?
            </p>
            <h2
              style={{
                fontSize: 30,
                fontWeight: 900,
                color: "var(--text-primary)",
              }}
            >
              {question.aminoAcid.name_spanish}
            </h2>
          </div>
        )}
      </div>

      {/* Answer options */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: question.mode === "name-to-structure" ? "1fr 1fr" : "1fr",
          gap: 10,
        }}
      >
        {question.options.map((option) => {
          const isCorrect = option["1_letter_code"] === question.correctAnswer["1_letter_code"];
          const isSelected = option["1_letter_code"] === selected;
          let optionClass = "answer-option";
          if (revealed && isCorrect) optionClass += " correct";
          else if (revealed && isSelected && !isCorrect) optionClass += " incorrect";

          if (question.mode === "name-to-structure") {
            /* Image options */
            return (
              <button
                key={option["1_letter_code"]}
                onClick={() => handleSelect(option)}
                disabled={revealed}
                className={`${revealed && isCorrect ? "animate-correct" : ""} ${revealed && isSelected && !isCorrect ? "animate-shake" : ""}`}
                style={{
                  background:
                    revealed && isCorrect
                      ? "rgba(34,197,94,0.12)"
                      : revealed && isSelected && !isCorrect
                        ? "rgba(239,68,68,0.12)"
                        :
                        question.mode === "name-to-structure" ? "white" :

                          "var(--bg-card)",
                  border:
                    revealed && isCorrect
                      ? "2px solid var(--color-success)"
                      : revealed && isSelected && !isCorrect
                        ? "2px solid var(--color-error)"
                        : "2px solid var(--border-color)",
                  borderRadius: 12,
                  padding: 12,
                  cursor: revealed ? "not-allowed" : "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  transition: "all 0.18s ease",

                }}
              >
                <Image
                  src={option.image}
                  alt={option.name_spanish}
                  width={110}
                  height={80}
                  style={{ objectFit: "contain" }}
                />
                {/* <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color:
                      revealed && isCorrect
                        ? "var(--color-success)"
                        : revealed && isSelected && !isCorrect
                          ? "var(--color-error)"
                          : "var(--text-secondary)",
                  }}
                >
                  {option.name_spanish}
                </span> */}
              </button>
            );
          }

          /* Text options */
          return (
            <button
              key={option["1_letter_code"]}
              onClick={() => handleSelect(option)}
              disabled={revealed}
              className={`${optionClass} ${revealed && isCorrect ? "animate-correct" : ""} ${revealed && isSelected && !isCorrect ? "animate-shake" : ""}`}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {/* In code-to-name mode, DON'T show the code prefix — it reveals the answer.
                    In name-to-code mode, DO show the code (it IS the answer being selected). */}
                {question.mode === "name-to-code" && (
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 900,
                      fontSize: 18,
                      width: 28,
                      flexShrink: 0,
                      color:
                        revealed && isCorrect
                          ? "var(--color-success)"
                          : revealed && isSelected && !isCorrect
                            ? "var(--color-error)"
                            : `var(--color-${getCategoryKey(option.category)})`,
                    }}
                  >
                    {option["1_letter_code"]}
                  </span>
                )}
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>
                    {question.mode === "name-to-code"
                      ? `${option["1_letter_code"]} / ${option["3_letter_code"]}`
                      : option.name_spanish}
                  </p>
                  {question.mode === "code-to-name" && (
                    <p style={{ fontSize: 11, color: "inherit", opacity: 0.7, marginTop: 1 }}>
                      {option.name_english}
                    </p>
                  )}
                </div>
                {/* After reveal in code-to-name, show the code so the user learns the association */}
                {revealed && isCorrect && question.mode === "code-to-name" && (
                  <span
                    style={{
                      marginLeft: "auto",
                      fontFamily: "monospace",
                      fontWeight: 900,
                      fontSize: 15,
                      color: "var(--color-success)",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {option["1_letter_code"]} ✅
                  </span>
                )}
                {revealed && isCorrect && question.mode !== "code-to-name" && (
                  <span style={{ marginLeft: "auto", fontSize: 16 }}>✅</span>
                )}
                {revealed && isSelected && !isCorrect && (
                  <span style={{ marginLeft: "auto", fontSize: 16 }}>❌</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}


export default function Quiz({ questions, onFinish, onBack }: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState<
    { question: AminoAcid; mode: QuizMode; selectedAnswer: AminoAcid }[]
  >([]);
  const [startTime] = useState(Date.now());
  const [key, setKey] = useState(0);

  const handleAnswer = useCallback(
    (selected: AminoAcid) => {
      const q = questions[currentIndex];
      const isCorrect =
        selected["1_letter_code"] === q.correctAnswer["1_letter_code"];
      if (isCorrect) {
        setCorrect((c) => c + 1);
      } else {
        setWrong((w) => [
          ...w,
          { question: q.aminoAcid, mode: q.mode, selectedAnswer: selected },
        ]);
      }

      if (currentIndex + 1 >= questions.length) {
        const timeSeconds = Math.round((Date.now() - startTime) / 1000);
        setTimeout(
          () => onFinish(isCorrect ? correct + 1 : correct, isCorrect ? wrong : [...wrong, { question: q.aminoAcid, mode: q.mode, selectedAnswer: selected }], timeSeconds),
          600
        );
      } else {
        setTimeout(() => {
          setCurrentIndex((i) => i + 1);
          setKey((k) => k + 1);
        }, 800);
      }
    },
    [currentIndex, correct, wrong, questions, startTime, onFinish]
  );

  const progress = ((currentIndex) / questions.length) * 100;
  const question = questions[currentIndex];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button
          className="btn btn-secondary"
          onClick={onBack}
          style={{ padding: "8px 14px", fontSize: 13 }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Salir
        </button>

        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>
              Progreso
            </span>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              ✅ {correct} &nbsp;·&nbsp; ❌ {wrong.length}
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Question */}
      <QuestionCard
        key={key}
        question={question}
        index={currentIndex}
        total={questions.length}
        onAnswer={handleAnswer}
      />
    </div>
  );
}
