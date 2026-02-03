
import React from 'react';

interface Props {
  prompt: string;
  setPrompt: (v: string) => void;
  onEnhance: () => void;
  isEnhancing: boolean;
  placeholder: string;
}

const PromptEditor: React.FC<Props> = ({ prompt, setPrompt, onEnhance, isEnhancing, placeholder }) => {
  const qualityTags = [
    'Photorealistic', 'Cinematic Lighting', '8K Resolution', 'Masterpiece', 
    'Detailed Texture', 'Unreal Engine 5', 'Concept Art', 'Digital Painting'
  ];

  const addTag = (tag: string) => {
    const suffix = prompt.trim().endsWith(',') ? ` ${tag}` : (prompt.trim() ? `, ${tag}` : tag);
    setPrompt(prompt + suffix);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Prompt</label>
        <div className="flex gap-2">
          <button 
            onClick={() => setPrompt('')}
            className="text-[10px] font-bold text-slate-500 hover:text-slate-300 transition-colors"
          >
            Clear
          </button>
          <button 
            onClick={onEnhance}
            disabled={isEnhancing || !prompt.trim()}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 disabled:opacity-50 flex items-center gap-1"
          >
            {isEnhancing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-sparkles"></i>}
            Enhance
          </button>
        </div>
      </div>
      
      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none placeholder-slate-500 text-slate-200 transition-all shadow-inner"
        />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2">
        <span className="text-[10px] text-slate-600 w-full mb-1 font-medium">Quick Quality Boosters:</span>
        {qualityTags.map(tag => (
          <button
            key={tag}
            onClick={() => addTag(tag)}
            className="text-[10px] px-2 py-1 bg-slate-800 border border-slate-700 rounded-md text-slate-400 hover:text-white hover:border-indigo-500 hover:bg-slate-700 transition-all"
          >
            + {tag}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PromptEditor;
