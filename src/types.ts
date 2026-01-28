// Question types for the game
export interface QuestionOption {
  letter: string;       // A, B, C, D
  text: string;         // Option content (may contain LaTeX)
  isCorrect?: boolean;  // Is this the correct answer
}

// Image data stored as base64
export interface ImageData {
  id: string;           // Unique ID
  filename: string;     // Original filename
  base64: string;       // Base64 data
  contentType: string;  // MIME type (image/png, image/jpeg, etc.)
  rId?: string;         // Relationship ID in Word
}

export interface Question {
  number: number;                    // Question number
  text: string;                      // Question content (may contain LaTeX)
  options: QuestionOption[];         // Answer options
  correctAnswer: string | null;      // Correct answer (A/B/C/D)
  images?: ImageData[];              // Images in question
}

export interface ExamData {
  title: string;
  questions: Question[];
  images?: ImageData[];              // All images in exam
}

export type GameMode = 'millionaire' | 'luckybag';

export interface GameState {
  currentQuestionIndex: number;
  score: number;
  correctCount: number;
  totalAnswered: number;
  answeredQuestions: Set<number>;
  isGameOver: boolean;
}
