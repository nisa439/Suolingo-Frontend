
export enum CEFRLevel {
  A1 = 'A1',
  A2 = 'A2',
  B1 = 'B1'
}

export enum StageNumber {
  ONE = 1,
  TWO = 2,
  THREE = 3,
  FOUR = 4
}

export enum AppStatus {
  IDLE = 'IDLE',
  AI_SPEAKING = 'AI_SPEAKING',
  WAITING_FOR_USER = 'WAITING_FOR_USER',
  USER_RECORDING = 'USER_RECORDING',
  EVALUATING = 'EVALUATING',
  FEEDBACK = 'FEEDBACK'
}

export interface UserProgress {
  level: CEFRLevel;
  stage: StageNumber;
}

export interface EvaluationResult {
  passed: boolean;
  feedback: string;
  transcription: string;
  pronunciation_score: number;
  semantic_score: number;
  nextStage: StageNumber;
  nextLevel: CEFRLevel;
  levelUp: boolean;
}

export interface AppState {
  progress: UserProgress;
  status: AppStatus;
  currentSentence: string;
  lastEvaluation: EvaluationResult | null;
}
