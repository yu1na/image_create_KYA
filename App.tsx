
import React, { useState, useMemo } from 'react';
import { TabType, GeneratedImage, AspectRatio, FileData } from './types';
import { enhancePrompt, generateImage, tryOnClothing, processFoodImage } from './services/geminiService';
import TabSwitcher from './components/ui/TabSwitcher';
import PromptEditor from './components/ui/PromptEditor';
import ImageUploader from './components/ui/ImageUploader';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('create');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  // Clothing Files
  const [modelFile, setModelFile] = useState<FileData | null>(null);
  const [garmentFile, setGarmentFile] = useState<FileData | null>(null);

  // Food Files
  const [foodFile, setFoodFile] = useState<FileData | null>(null);
  const [foodBgFile, setFoodBgFile] = useState<FileData | null>(null);

  const selectedItem = useMemo(() => 
    history.find(h => h.id === selectedImageId), 
    [history, selectedImageId]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: FileData) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setter({ base64: reader.result as string, mime: file.type });
      reader.readAsDataURL(file);
    }
  };

  const onGenerate = async () => {
    setIsGenerating(true);
    try {
      let url = '';
      if (activeTab === 'create') {
        url = await generateImage(prompt, aspectRatio);
      } else if (activeTab === 'food') {
        if (!foodFile) {
          const foodInstruction = "You are a professional food photographer. Create high-end, appetizing gourmet food images with beautiful plating and cinematic lighting.";
          url = await generateImage(prompt, aspectRatio, foodInstruction);
        } else {
          url = await processFoodImage(
            foodFile.base64, foodFile.mime, 
            foodBgFile?.base64 || null, foodBgFile?.mime || null, 
            prompt
          );
        }
      } else if (activeTab === 'clothing') {
        if (!modelFile || !garmentFile) return;
        url = await tryOnClothing(modelFile.base64, modelFile.mime, garmentFile.base64, garmentFile.mime, prompt);
      }

      const newId = Date.now().toString();
      const newImg: GeneratedImage = {
        id: newId,
        url,
        prompt: prompt || `${activeTab} generation`,
        timestamp: Date.now(),
        type: activeTab
      };
      setHistory(prev => [newImg, ...prev]);
      setSelectedImageId(newId);
    } catch (err) {
      alert("처리 중 오류가 발생했습니다.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-slate-950 font-sans text-slate-200">
      <aside className="w-full md:w-96 bg-slate-900 border-r border-slate-800 flex flex-col p-6 space-y-8 overflow-y-auto">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <i className="fas fa-wand-magic-sparkles text-xl text-white"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Gemini Studio</h1>
        </div>

        <TabSwitcher activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="space-y-6">
          {activeTab === 'clothing' && (
            <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
              <ImageUploader label="모델 사진" file={modelFile} icon="fa-user" onUpload={(e) => handleFileUpload(e, setModelFile)} />
              <ImageUploader label="의류 사진" file={garmentFile} icon="fa-tshirt" onUpload={(e) => handleFileUpload(e, setGarmentFile)} />
            </div>
          )}

          {activeTab === 'food' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="grid grid-cols-2 gap-4">
                <ImageUploader label="음식 사진" file={foodFile} icon="fa-utensils" onUpload={(e) => handleFileUpload(e, setFoodFile)} />
                <ImageUploader label="배경 사진" file={foodBgFile} icon="fa-image" onUpload={(e) => handleFileUpload(e, setFoodBgFile)} />
              </div>
            </div>
          )}

          <PromptEditor 
            prompt={prompt} 
            setPrompt={setPrompt} 
            isEnhancing={isEnhancing} 
            onEnhance={async () => {
              setIsEnhancing(true);
              const enhanced = await enhancePrompt(prompt);
              setPrompt(enhanced);
              setIsEnhancing(false);
            }}
            placeholder={
              activeTab === 'create' ? "이미지를 설명하세요..." : 
              activeTab === 'clothing' ? "착용 스타일이나 배경을 설명하세요..." : 
              "구도나 연출 방식을 설명하세요..."
            }
          />

          {(activeTab === 'create' || (activeTab === 'food' && !foodFile)) && (
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {(['1:1', '4:3', '3:4', '16:9', '9:16'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2 text-xs font-medium rounded-lg border transition-all ${
                      aspectRatio === ratio ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-900/40' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={onGenerate}
            disabled={isGenerating || (!prompt.trim() && activeTab === 'create') || (activeTab === 'clothing' && (!modelFile || !garmentFile))}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-xl font-bold text-white shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
          >
            {isGenerating ? <><i className="fas fa-spinner fa-spin"></i> 이미지 생성 중...</> : <><i className="fas fa-magic"></i> 고퀄리티 생성</>}
          </button>
        </div>

        <div className="mt-auto pt-8 border-t border-slate-800">
          <h3 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-4">히스토리</h3>
          <div className="grid grid-cols-3 gap-2">
            {history.map((img) => (
              <button 
                key={img.id} 
                onClick={() => {
                  setSelectedImageId(img.id);
                }}
                className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${selectedImageId === img.id ? 'border-indigo-500 scale-[1.02]' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img.url} className="w-full h-full object-cover" alt="History" />
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col p-8 bg-slate-950 relative overflow-hidden">
        <div className="flex-1 flex flex-col items-center justify-center relative">
          {!selectedItem && !isGenerating ? (
            <div className="text-center space-y-4 max-w-sm">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-image text-2xl text-slate-700"></i>
              </div>
              <h2 className="text-lg font-medium text-slate-300">창작을 시작해 보세요</h2>
              <p className="text-slate-500 text-sm">프롬프트를 입력하거나 품질 부스터 태그를 사용해 멋진 작품을 만들어 보세요.</p>
            </div>
          ) : isGenerating ? (
            <div className="text-center animate-pulse">
              <div className="w-80 h-80 bg-slate-900/50 rounded-2xl flex items-center justify-center border border-slate-800 mb-6 shadow-inner">
                <i className="fas fa-circle-notch fa-spin text-4xl text-indigo-500"></i>
              </div>
              <p className="text-indigo-400 font-medium">상상하는 중...</p>
            </div>
          ) : (
            <div className="w-full max-w-4xl flex flex-col items-center gap-6 animate-in zoom-in duration-500">
              <div className="relative group flex items-center justify-center">
                <div className="relative">
                  <img 
                    src={selectedItem!.url} 
                    className="max-h-[65vh] rounded-2xl shadow-2xl shadow-black/80 object-contain ring-1 ring-slate-800 transition-all" 
                    alt="Selected" 
                  />
                </div>

                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => {
                      const a = document.createElement('a');
                      a.href = selectedItem!.url;
                      a.download = `gemini-art-${selectedItem!.id}.png`;
                      a.click();
                    }} className="bg-black/60 backdrop-blur-md p-3 rounded-full text-white hover:bg-green-600 transition-colors">
                      <i className="fas fa-download"></i>
                    </button>
                </div>
              </div>

              <div className="w-full">
                <div className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">Generation Prompt</span>
                    <button 
                      onClick={() => {
                        setPrompt(selectedItem!.prompt);
                        setActiveTab(selectedItem!.type);
                      }}
                      className="text-[10px] bg-slate-800 px-3 py-1 rounded-full text-indigo-400 font-bold hover:bg-slate-700 transition-colors"
                    >
                      이 프롬프트로 수정하기
                    </button>
                  </div>
                  <p className="text-sm text-slate-300 italic">"{selectedItem!.prompt}"</p>
                </div>
              </div>
            </div>
          )}
        </div>
        <footer className="text-center py-4 border-t border-slate-900/50 text-[10px] text-slate-600 uppercase tracking-widest flex justify-center items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
          Gemini High-Fidelity Image Engine Active
        </footer>
      </main>
    </div>
  );
};

export default App;
