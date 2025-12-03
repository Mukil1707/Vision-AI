import React from 'react';
import { AnalysisType, PromptOption } from '../types';
import { 
  Eye, 
  List, 
  FileText, 
  MessageSquareQuote, 
  Hash, 
  Sparkles,
  Palette
} from 'lucide-react';

interface AnalysisOptionsProps {
  selectedType: AnalysisType;
  onSelect: (type: AnalysisType, prompt: string) => void;
  disabled: boolean;
}

export const OPTIONS: PromptOption[] = [
  {
    id: 'general',
    label: 'Describe',
    icon: <Eye className="w-4 h-4" />,
    prompt: AnalysisType.GENERAL,
    type: AnalysisType.GENERAL
  },
  {
    id: 'objects',
    label: 'Detect',
    icon: <List className="w-4 h-4" />,
    prompt: AnalysisType.OBJECTS,
    type: AnalysisType.OBJECTS
  },
  {
    id: 'text',
    label: 'Read Text',
    icon: <FileText className="w-4 h-4" />,
    prompt: AnalysisType.TEXT,
    type: AnalysisType.TEXT
  },
  {
    id: 'caption',
    label: 'Caption',
    icon: <MessageSquareQuote className="w-4 h-4" />,
    prompt: AnalysisType.CAPTION,
    type: AnalysisType.CAPTION
  },
  {
    id: 'hashtags',
    label: 'Tags',
    icon: <Hash className="w-4 h-4" />,
    prompt: AnalysisType.HASHTAGS,
    type: AnalysisType.HASHTAGS
  },
  {
    id: 'style',
    label: 'Restyle',
    icon: <Palette className="w-4 h-4" />,
    prompt: AnalysisType.STYLE_TRANSFER,
    type: AnalysisType.STYLE_TRANSFER
  },
  {
    id: 'custom',
    label: 'Custom',
    icon: <Sparkles className="w-4 h-4" />,
    prompt: '',
    type: AnalysisType.CUSTOM
  }
];

export const AnalysisOptions: React.FC<AnalysisOptionsProps> = ({ selectedType, onSelect, disabled }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6">
      {OPTIONS.map((option) => {
        const isSelected = selectedType === option.type;
        return (
          <button
            key={option.id}
            onClick={() => onSelect(option.type, option.prompt)}
            disabled={disabled}
            className={`
              relative group flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300 overflow-hidden
              ${isSelected
                ? 'bg-brand-500/10 border-brand-500/50 text-brand-100 shadow-[0_0_20px_rgba(20,184,166,0.15)]'
                : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800/60 hover:border-slate-600 hover:text-slate-200'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
            `}
          >
            {/* Background glow for selected state */}
            {isSelected && (
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/10 to-transparent opacity-100 transition-opacity"></div>
            )}
            
            <div className={`
              p-2 rounded-lg transition-colors duration-300 relative z-10
              ${isSelected ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30' : 'bg-slate-900/50 group-hover:bg-slate-700'}
            `}>
              {option.icon}
            </div>
            <span className="text-xs font-medium relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};