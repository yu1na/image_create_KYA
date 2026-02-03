
import React, { useRef } from 'react';
import { FileData } from '../../types';

interface Props {
  label: string;
  file: FileData | null;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon: string;
  aspect?: string;
}

const ImageUploader: React.FC<Props> = ({ label, file, onUpload, icon, aspect = "aspect-square" }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <label className="text-[10px] font-semibold uppercase text-slate-500 tracking-wider">{label}</label>
      <div 
        onClick={() => inputRef.current?.click()}
        className={`group relative ${aspect} border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-slate-800/50 transition-all overflow-hidden`}
      >
        {file ? (
          <img src={file.base64} className="w-full h-full object-cover" alt={label} />
        ) : (
          <>
            <i className={`fas ${icon} text-xl text-slate-600 mb-1 group-hover:text-indigo-400`}></i>
            <span className="text-[10px] text-slate-400">{label}</span>
          </>
        )}
        <input type="file" ref={inputRef} className="hidden" accept="image/*" onChange={onUpload} />
      </div>
    </div>
  );
};

export default ImageUploader;
