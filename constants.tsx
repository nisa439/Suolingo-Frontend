
import { CEFRLevel, StageNumber } from './types';

export const LEVEL_HIERARCHY = [CEFRLevel.A1, CEFRLevel.A2, CEFRLevel.B1];

export const STAGE_DESCRIPTIONS = {
  [StageNumber.ONE]: {
    title: "Listen & Read",
    task: "Listen to the avatar and read the text aloud.",
    success: "Pronunciation verified. Unlocking Stage 2.",
    failure: "Let's try that again. Focus on clarity."
  },
  [StageNumber.TWO]: {
    title: "Listen & Recall",
    task: "Listen carefully. Repeat the sentence from memory.",
    success: "Memory verified. Moving to Contextual Response.",
    failure: "Returning to Stage 1 to reinforce the pattern."
  },
  [StageNumber.THREE]: {
    title: "Contextual Response",
    task: "Listen and respond with a meaningful, related sentence.",
    success: "Semantic match confirmed. Final stage unlocked.",
    failure: "Returning to Stage 2 to practice the prompt again."
  },
  [StageNumber.FOUR]: {
    title: "Free Dialogue",
    task: "Engage in an open conversation about the topic.",
    success: "Fluency verified! Leveling up.",
    failure: "Returning to Stage 3 for contextual practice."
  }
};

export const CONTENT_DATA = {
  [CEFRLevel.A1]: {
    topic: "Introductions & Greetings",
    sentences: [
      "Hello, my name is John and I live in London.",
      "How are you doing today? I am fine, thank you.",
      "What do you like to do in your free time?",
      "Can you tell me where the nearest train station is?"
    ]
  },
  [CEFRLevel.A2]: {
    topic: "Work & Daily Routines",
    sentences: [
      "I usually start work at nine and finish at five.",
      "Would you like to join me for a coffee after the meeting?",
      "It was a busy day, but we managed to finish the project.",
      "I am looking for a job in the technology sector."
    ]
  },
  [CEFRLevel.B1]: {
    topic: "Opinions & Experiences",
    sentences: [
      "In my opinion, learning a new language opens many doors.",
      "I have been traveling around Europe for the last three weeks.",
      "What would you do if you won the lottery tomorrow?",
      "The movie was fascinating, although the ending was quite predictable."
    ]
  }
};
