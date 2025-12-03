import React from 'react';
import { Sparkles } from 'lucide-react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-6 w-full h-full min-h-[300px]">
      <div className="relative w-20 h-20">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-500 to-purple-600 blur-xl opacity-40 animate-pulse-slow"></div>
        
        {/* Spinning gradients */}
        <div className="absolute inset-0 rounded-full border-t-2 border-l-2 border-brand-400 animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-r-2 border-b-2 border-purple-400 animate-spin-slow"></div>
        
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>
      
      <div className="flex flex-col items-center space-y-2">
        <h3 className="text-xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-brand-200 to-purple-200">
          Generating
        </h3>
        <p className="text-sm text-slate-400 max-w-xs text-center">
          Gemini is analyzing pixels and crafting your response...
        </p>
      </div>
    </div>
  );
};