
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { CEFRLevel, StageNumber, EvaluationResult } from "../types";

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const playTTSSentence = async (text: string, voiceName: string = 'Kore'): Promise<void> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      const audioBuffer = await decodeAudioData(decode(base64Audio), audioCtx, 24000, 1);
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.start();
      return new Promise((resolve) => {
        source.onended = () => {
          setTimeout(() => audioCtx.close(), 100);
          resolve();
        };
      });
    }
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};

export const evaluateAudioResponse = async (
  stage: StageNumber,
  targetText: string,
  audioBase64: string,
  level: CEFRLevel,
  mimeType: string
): Promise<EvaluationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `You are a strict CEFR English Examiner. Your primary goal is PRONUNCIATION GATING.
  Current Level: ${level}, Stage: ${stage}.
  Target Phrase/Context: "${targetText}"

  SCORING RULES:
  1. Pronunciation Score (0-100): Evaluate the user's audio for phonetic accuracy, clarity, and word stress.
  2. Semantic Score (0-100): Evaluate if the answer is meaningful and contextually correct.
  
  PRONUNCIATION GATE (STRICT):
  - In ALL stages, if pronunciation_score < 75, the user MUST fail (passed: false).
  - Stage 1: Must repeat phrase exactly.
  - Stage 2: Must repeat from memory.
  - Stage 3: AI asks a question. User must answer naturally.
  - Stage 4: Free conversation.
  
  PROGRESSION LOGIC:
  - Stage 1 -> Pass: nextStage 2, Fail: nextStage 1.
  - Stage 2 -> Pass: nextStage 3, Fail: nextStage 1.
  - Stage 3 -> Pass: nextStage 4, Fail: nextStage 2.
  - Stage 4 -> Pass: nextStage 1, levelUp: true. Fail: nextStage 3.

  Return exact JSON: {
    "passed": boolean,
    "feedback": "Short mentor feedback. Mention pronunciation specifically.",
    "pronunciation_score": number,
    "semantic_score": number,
    "nextStage": number,
    "nextLevel": string,
    "levelUp": boolean,
    "transcription": "What you heard them say"
  }`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            { text: `Context: ${targetText}` },
            { inlineData: { data: audioBase64, mimeType } }
          ]
        }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
            pronunciation_score: { type: Type.INTEGER },
            semantic_score: { type: Type.INTEGER },
            nextStage: { type: Type.INTEGER },
            nextLevel: { type: Type.STRING },
            levelUp: { type: Type.BOOLEAN },
            transcription: { type: Type.STRING }
          },
          required: ["passed", "feedback", "pronunciation_score", "semantic_score", "nextStage", "nextLevel", "levelUp", "transcription"]
        },
      },
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Evaluation Error:", error);
    throw error;
  }
};
