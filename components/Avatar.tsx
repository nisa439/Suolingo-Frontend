
import React from 'react';
import { AppStatus } from '../types';

interface AvatarProps {
  status: AppStatus;
}

export const Avatar: React.FC<AvatarProps> = ({ status }) => {
  const isSpeaking = status === AppStatus.AI_SPEAKING;
  const isListening = status === AppStatus.USER_RECORDING;

  return (
    <div className="relative flex flex-col items-center justify-center p-8">
      <div className={`w-48 h-48 rounded-full border-4 overflow-hidden transition-all duration-500 shadow-xl 
        ${isSpeaking ? 'border-indigo-500 scale-105 shadow-indigo-200' : 
          isListening ? 'border-rose-500 scale-105 shadow-rose-200' : 'border-gray-200'}`}>
        <img 
          src="https://picsum.photos/seed/linguist/400/400" 
          alt="AI Tutor" 
          className={`w-full h-full object-cover transition-transform duration-700 ${isSpeaking ? 'animate-pulse' : ''}`}
        />
      </div>
      
      {/* Speech Visualizers */}
      <div className="flex gap-1 mt-6 h-8 items-center">
        {[...Array(5)].map((_, i) => (
          <div 
            key={i} 
            className={`w-1 bg-indigo-400 rounded-full transition-all duration-300 ${isSpeaking ? 'animate-bounce' : 'h-1 opacity-20'}`}
            style={{ animationDelay: `${i * 0.1}s`, height: isSpeaking ? '100%' : '4px' }}
          />
        ))}
      </div>

      <div className="absolute -bottom-2 px-4 py-1 bg-white rounded-full border border-gray-100 shadow-sm font-medium text-xs text-gray-500 uppercase tracking-widest">
        {status.replace('_', ' ')}
      </div>
    </div>
  );
};
