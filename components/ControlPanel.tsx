
import React from 'react';
import { AppStatus, StageNumber } from '../types';

interface ControlPanelProps {
  status: AppStatus;
  stage: StageNumber;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onNext: () => void;
  onRetry: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  status, 
  stage,
  onStartRecording, 
  onStopRecording,
  onNext,
  onRetry 
}) => {
  
  const renderAction = () => {
    switch (status) {
      case AppStatus.WAITING_FOR_USER:
        return (
          <button 
            onClick={onStartRecording}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-200 transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            Hold space or tap to speak
          </button>
        );
      case AppStatus.USER_RECORDING:
        return (
          <button 
            onClick={onStopRecording}
            className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-semibold shadow-lg shadow-rose-200 transition-all animate-pulse flex items-center justify-center gap-2"
          >
            <div className="w-3 h-3 bg-white rounded-full"></div>
            Stop Speaking
          </button>
        );
      case AppStatus.AI_SPEAKING:
        return (
          <div className="w-full py-4 bg-gray-100 text-gray-400 rounded-2xl font-semibold text-center cursor-not-allowed">
            Listening to Tutor...
          </div>
        );
      case AppStatus.EVALUATING:
        return (
          <div className="w-full py-4 bg-gray-50 text-gray-500 rounded-2xl font-semibold flex items-center justify-center gap-3">
             <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
             Analyzing Pronunciation...
          </div>
        );
      case AppStatus.FEEDBACK:
        return (
            <div className="flex gap-3 w-full">
                 <button 
                    onClick={onRetry}
                    className="flex-1 py-4 border-2 border-gray-200 hover:bg-gray-50 text-gray-600 rounded-2xl font-semibold transition-all"
                >
                    Retry
                </button>
                <button 
                    onClick={onNext}
                    className="flex-[2] py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-100 transition-all"
                >
                    Continue
                </button>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-8 px-4">
      {renderAction()}
    </div>
  );
};
