// Types shared across components
export interface AminoAcid {
  "1_letter_code": string;
  "3_letter_code": string;
  name_english: string;
  name_spanish: string;
  category: "Basic" | "Non-polar (hydrophobic)" | "Polar, uncharged" | "Acidic";
  image: string;
}

export type QuizMode =
  | "structure-to-name"
  | "name-to-structure"
  | "code-to-name"
  | "name-to-code";

export interface QuizQuestion {
  aminoAcid: AminoAcid;
  mode: QuizMode;
  options: AminoAcid[];
  correctAnswer: AminoAcid;
}

export interface QuizResult {
  id: string;
  date: string;
  modes: QuizMode[];
  totalQuestions: number;
  correctAnswers: number;
  timeSeconds: number;
  aminoAcidsUsed: string[];
  wrongAnswers: { question: AminoAcid; mode: QuizMode; selectedAnswer: AminoAcid }[];
}

export function getCategoryKey(
  category: string
): "basic" | "nonpolar" | "polar" | "acidic" {
  if (category === "Basic") return "basic";
  if (category === "Non-polar (hydrophobic)") return "nonpolar";
  if (category === "Polar, uncharged") return "polar";
  return "acidic";
}

export function getCategoryLabel(category: string): string {
  if (category === "Basic") return "Básico";
  if (category === "Non-polar (hydrophobic)") return "No polar (hidrofóbico)";
  if (category === "Polar, uncharged") return "Polar, sin carga";
  return "Ácido";
}

export function getCategoryColor(category: string): string {
  const key = getCategoryKey(category);
  if (key === "basic") return "var(--color-basic)";
  if (key === "nonpolar") return "var(--color-nonpolar)";
  if (key === "polar") return "var(--color-polar)";
  return "var(--color-acidic)";
}

export const QUIZ_MODE_LABELS: Record<QuizMode, { title: string; description: string; icon: string }> = {
  "structure-to-name": {
    title: "Estructura → Nombre",
    description: "Ve la estructura química e identifica el nombre del aminoácido",
    icon: "🔬",
  },
  "name-to-structure": {
    title: "Nombre → Estructura",
    description: "Ve el nombre e identifica la estructura química correcta",
    icon: "🏷️",
  },
  "code-to-name": {
    title: "Código → Nombre",
    description: "Ve el código de 1 letra e identifica el nombre completo",
    icon: "🔤",
  },
  "name-to-code": {
    title: "Nombre → Código",
    description: "Ve el nombre e identifica los códigos de 1 y 3 letras",
    icon: "💬",
  },
};
