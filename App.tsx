
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  CEFRLevel, 
  StageNumber, 
  AppStatus, 
  AppState, 
} from './types';
import { 
  STAGE_DESCRIPTIONS, 
  CONTENT_DATA, 
} from './constants';
import { Avatar } from './components/Avatar';
import { ControlPanel } from './components/ControlPanel';
import { playTTSSentence, evaluateAudioResponse } from './services/geminiService';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [appState, setAppState] = useState<AppState>({
    progress: { level: CEFRLevel.A1, stage: StageNumber.ONE },
    status: AppStatus.IDLE,
    currentSentence: CONTENT_DATA[CEFRLevel.A1].sentences[0],
    lastEvaluation: null
  });

  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const speakCurrentStage = useCallback(async () => {
    setError(null);
    setAppState(prev => ({ ...prev, status: AppStatus.AI_SPEAKING }));
    try {
        await playTTSSentence(appState.currentSentence);
        setAppState(prev => ({ ...prev, status: AppStatus.WAITING_FOR_USER }));
    } catch (err) {
        setError("Audio connection issue. Please check your network.");
        setAppState(prev => ({ ...prev, status: AppStatus.WAITING_FOR_USER }));
    }
  }, [appState.currentSentence]);

  useEffect(() => {
    if (hasStarted && appState.status === AppStatus.IDLE) {
      speakCurrentStage();
    }
  }, [hasStarted, appState.status, speakCurrentStage]);

  const handleStart = () => setHasStarted(true);

  const startRecording = async () => {
    setError(null);
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setAppState(prev => ({ ...prev, status: AppStatus.EVALUATING }));
          
          try {
            const result = await evaluateAudioResponse(
              appState.progress.stage,
              appState.currentSentence,
              base64Audio,
              appState.progress.level,
              'audio/webm'
            );

            setAppState(prev => ({ 
              ...prev, 
              status: AppStatus.FEEDBACK,
              lastEvaluation: result
            }));
          } catch (e) {
            setError("Evaluation service unavailable. Please try again.");
            setAppState(prev => ({ ...prev, status: AppStatus.WAITING_FOR_USER }));
          }
          
          stream.getTracks().forEach(track => track.stop());
        };
      };

      mediaRecorder.start();
      setAppState(prev => ({ ...prev, status: AppStatus.USER_RECORDING }));
    } catch (err) {
      setError("Microphone permission required for this experience.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleNext = () => {
    if (!appState.lastEvaluation) return;
    const { nextStage, nextLevel } = appState.lastEvaluation;
    const sentences = CONTENT_DATA[nextLevel].sentences;
    const nextSentence = sentences[Math.floor(Math.random() * sentences.length)];

    setAppState({
      progress: { level: nextLevel, stage: nextStage },
      status: AppStatus.IDLE,
      currentSentence: nextSentence,
      lastEvaluation: null
    });
  };

  const handleRetry = () => {
    setAppState(prev => ({ ...prev, status: AppStatus.IDLE, lastEvaluation: null }));
  };

  const showText = appState.progress.stage === StageNumber.ONE || appState.progress.stage === StageNumber.THREE;

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full glass-card rounded-3xl p-10 text-center animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-indigo-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-200 transform -rotate-3 hover:rotate-0 transition-transform">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">LinguistAI</h1>
          <p className="text-slate-500 mb-10 text-lg leading-relaxed">
            Professional CEFR path with <strong>Real-Voice Pronunciation Gating</strong>.
          </p>
          <button 
            onClick={handleStart}
            className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-indigo-100 transition-all active:scale-[0.98]"
          >
            Start Mastery Path
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-2xl glass-card rounded-[2.5rem] p-10 flex flex-col items-center relative overflow-hidden">
        
        {/* Level Tag */}
        <div className="absolute top-8 left-10">
          <span className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase shadow-lg shadow-indigo-100">
            {appState.progress.level} Level
          </span>
        </div>

        {/* Progress Dots */}
        <div className="w-full flex justify-end gap-2 mb-12">
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              className={`w-12 h-2 rounded-full transition-all duration-700 ${
                s <= appState.progress.stage ? 'bg-indigo-600' : 'bg-slate-200'
              } ${s === appState.progress.stage ? 'ring-4 ring-indigo-50' : ''}`}
            />
          ))}
        </div>

        {error && (
          <div className="w-full mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-800 text-sm font-semibold flex items-center gap-3 animate-in slide-in-from-top-4">
            <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            {error}
          </div>
        )}

        <div className="text-center mb-6 max-w-sm">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">
            {STAGE_DESCRIPTIONS[appState.progress.stage].title}
          </h3>
          <p className="text-slate-400 text-sm font-medium leading-relaxed">
            {STAGE_DESCRIPTIONS[appState.progress.stage].task}
          </p>
        </div>

        <Avatar status={appState.status} />

        {/* Display Area */}
        <div className="mt-10 min-h-[140px] w-full flex flex-col items-center justify-center px-4">
          {showText ? (
            <div className="p-8 bg-white rounded-[2rem] border border-slate-100 text-slate-800 text-2xl font-bold text-center shadow-xl shadow-slate-100/50 animate-in zoom-in w-full leading-relaxed">
               "{appState.currentSentence}"
            </div>
          ) : (
            <div className="p-8 bg-indigo-50/30 rounded-[2rem] border-2 border-indigo-100 border-dashed text-indigo-400 text-center w-full group">
                <div className="mb-2 opacity-30 group-hover:opacity-100 transition-opacity">
                   <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 111.06 1.06L9.125 9h2.125a.75.75 0 110 1.5h-2.125l.875.875a.75.75 0 11-1.06 1.06l-2-2a.75.75 0 010-1.06l2-2z"/></svg>
                </div>
                <span className="text-xs uppercase font-black tracking-[0.2em] block mb-2">Listen & Recall</span>
                <p className="text-sm font-semibold opacity-70">Focus solely on the audio stream.</p>
            </div>
          )}
        </div>

        {/* Evaluation Dashboard */}
        {appState.status === AppStatus.FEEDBACK && appState.lastEvaluation && (
          <div className={`mt-8 p-8 rounded-[2rem] border-2 w-full animate-in slide-in-from-bottom-8 duration-500 ${
            appState.lastEvaluation.passed 
            ? 'bg-emerald-50/50 border-emerald-100 text-emerald-900' 
            : 'bg-rose-50/50 border-rose-100 text-rose-900'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Pronunciation Accuracy</span>
                <div className="flex items-center gap-3">
                  <div className="text-3xl font-black">{appState.lastEvaluation.pronunciation_score}%</div>
                  {appState.lastEvaluation.pronunciation_score < 75 && (
                    <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase">Low</span>
                  )}
                </div>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${appState.lastEvaluation.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                {appState.lastEvaluation.passed ? (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                ) : (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                )}
              </div>
            </div>

            <p className="text-md font-bold mb-4 leading-relaxed italic">"{appState.lastEvaluation.feedback}"</p>
            
            <div className="pt-6 border-t border-current/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-40 block mb-2">Heard by AI:</span>
              <p className="text-sm font-medium opacity-80 leading-relaxed">"{appState.lastEvaluation.transcription}"</p>
            </div>
          </div>
        )}

        <ControlPanel 
          status={appState.status}
          stage={appState.progress.stage}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          onNext={handleNext}
          onRetry={handleRetry}
        />

        <div className="mt-14 text-[10px] text-slate-300 font-black tracking-[0.4em] uppercase">
          {CONTENT_DATA[appState.progress.level].topic} Module
        </div>
      </div>
    </div>
  );
};

export default App;
