import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Send, Image as ImageIcon, AlertCircle, Sparkles, Palette, Plus, ArrowRight, Wand2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { analyzeImageWithGemini } from './services/geminiService';
import { AnalysisOptions } from './components/AnalysisOptions';
import { LoadingSpinner } from './components/LoadingSpinner';
import { AnalysisType, ImageFile } from './types';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [styleImageFile, setStyleImageFile] = useState<ImageFile | null>(null);
  const [selectedType, setSelectedType] = useState<AnalysisType>(AnalysisType.GENERAL);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const styleFileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to result
  useEffect(() => {
    if (result && resultRef.current && !isLoading) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }, [result, isLoading]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset state
    setResult('');
    setError(null);
    
    if (file.size > 4 * 1024 * 1024) {
      setError("Image is too large. Please upload an image smaller than 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImageFile({
        file,
        previewUrl: result,
        base64: result,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleStyleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    
    if (file.size > 4 * 1024 * 1024) {
      setError("Style image is too large. Please upload an image smaller than 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setStyleImageFile({
        file,
        previewUrl: result,
        base64: result,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImageFile(null);
    setResult('');
    setError(null);
    setCustomPrompt('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearStyleImage = () => {
    setStyleImageFile(null);
    if (styleFileInputRef.current) styleFileInputRef.current.value = '';
  };

  const handleOptionSelect = (type: AnalysisType, defaultPrompt: string) => {
    setSelectedType(type);
    setError(null);
    if (type === AnalysisType.CUSTOM) {
      setCustomPrompt('');
    } else if (type === AnalysisType.STYLE_TRANSFER) {
      // Just switch mode, don't analyze yet
    } else {
      handleAnalyze(type, defaultPrompt);
    }
  };

  const handleAnalyze = async (type: AnalysisType, promptToUse?: string) => {
    if (!imageFile) return;

    if (type === AnalysisType.STYLE_TRANSFER && !styleImageFile) {
      setError("Please upload a style reference image to continue.");
      return;
    }

    const finalPrompt = promptToUse || customPrompt;
    if (type !== AnalysisType.STYLE_TRANSFER && !finalPrompt.trim()) {
      setError("Please enter a prompt or select an analysis type.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult('');

    try {
      const text = await analyzeImageWithGemini(
        imageFile.base64,
        imageFile.mimeType,
        finalPrompt,
        (type === AnalysisType.STYLE_TRANSFER && styleImageFile) 
          ? { base64: styleImageFile.base64, mimeType: styleImageFile.mimeType } 
          : undefined
      );
      setResult(text);
    } catch (err: any) {
      setError(err.message || "Failed to analyze image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    handleAnalyze(AnalysisType.CUSTOM);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-brand-500/30 pb-12">
      {/* Navbar */}
      <nav className="glass-panel border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-brand-400 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-brand-500/20">
                <ImageIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight">
                  Visionary AI
                </h1>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
               <span className="text-xs font-medium px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-slate-400">
                 Gemini 2.5 Flash
               </span>
               <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">Documentation</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Column: Image Upload & Preview (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className={`
              relative group rounded-3xl border-2 border-dashed transition-all duration-300 overflow-hidden min-h-[400px] lg:h-[600px] flex flex-col justify-center
              ${imageFile 
                ? 'border-transparent bg-black/20' 
                : 'border-slate-700/50 hover:border-brand-500/40 hover:bg-slate-800/30 cursor-pointer'
              }
            `}>
              {!imageFile ? (
                <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer p-8 relative z-10">
                  <div className="w-20 h-20 bg-slate-800/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300 shadow-2xl shadow-black/50 border border-slate-700">
                    <Upload className="w-8 h-8 text-brand-400" />
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-3 tracking-tight">Upload Source</h3>
                  <p className="text-slate-400 text-center max-w-xs leading-relaxed text-sm">
                    Drag & drop your image here, or click to browse.
                  </p>
                  <div className="mt-6 flex gap-3 text-xs text-slate-500 font-mono uppercase tracking-wider">
                    <span>JPG</span>
                    <span className="w-1 h-1 bg-slate-700 rounded-full my-auto"></span>
                    <span>PNG</span>
                    <span className="w-1 h-1 bg-slate-700 rounded-full my-auto"></span>
                    <span>WEBP</span>
                  </div>
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-500">
                  <div className="relative group/image">
                    <img 
                      src={imageFile.previewUrl} 
                      alt="Preview" 
                      className="max-h-[560px] max-w-full rounded-xl shadow-2xl object-contain"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover/image:bg-black/10 transition-colors rounded-xl pointer-events-none"></div>
                  </div>
                  <button 
                    onClick={handleClearImage}
                    className="absolute top-6 right-6 p-2 bg-black/50 hover:bg-red-500/90 text-white rounded-full transition-all backdrop-blur-md border border-white/10 shadow-lg z-20 hover:rotate-90 duration-300"
                    title="Remove image"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3 shadow-xl">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800">
                        <img src={imageFile.previewUrl} className="w-full h-full object-cover opacity-80" alt="thumb" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{imageFile.file.name}</p>
                        <p className="text-slate-400 text-xs">{(imageFile.file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Controls & Results (Span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Control Panel */}
            <div className="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
               {/* Background Glow */}
               <div className="absolute -top-20 -right-20 w-60 h-60 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    <Wand2 className="w-5 h-5 text-brand-400" />
                    AI Controls
                  </h2>
                  {!imageFile && (
                    <span className="text-sm text-yellow-500/80 bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20">
                      Upload an image first
                    </span>
                  )}
                </div>
                
                <AnalysisOptions 
                  selectedType={selectedType}
                  onSelect={handleOptionSelect}
                  disabled={!imageFile || isLoading}
                />

                <div className="space-y-4 min-h-[140px]">
                  {/* Default State or Text Prompt */}
                  {selectedType === AnalysisType.CUSTOM && (
                    <form onSubmit={handleSubmitCustom} className="relative animate-in fade-in slide-in-from-top-4 duration-500">
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="Ask anything about the image... e.g., 'What era is the architecture from?'"
                        disabled={!imageFile || isLoading}
                        className="w-full bg-slate-900/60 border border-slate-700/60 rounded-2xl p-4 pr-14 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none min-h-[120px]"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmitCustom(e);
                          }
                        }}
                      />
                      <button
                        type="submit"
                        disabled={!imageFile || isLoading || !customPrompt.trim()}
                        className="absolute bottom-4 right-4 p-2.5 bg-brand-500 hover:bg-brand-400 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-brand-500/20 hover:scale-105 active:scale-95"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  )}

                  {/* Style Transfer UI */}
                  {selectedType === AnalysisType.STYLE_TRANSFER && (
                     <div className="bg-slate-900/40 rounded-2xl p-1 border border-white/5 animate-in fade-in slide-in-from-top-4 duration-500">
                       <div className="flex flex-col md:flex-row gap-4 p-4 items-stretch">
                         
                         {/* Visual Flow Indicator (Mobile only) */}
                         <div className="md:hidden flex justify-center text-slate-500">
                           <Plus className="w-6 h-6" />
                         </div>

                         {/* Style Upload Area */}
                         <div className="flex-1">
                           <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                             <Palette className="w-4 h-4 text-purple-400" />
                             Style Reference
                           </h3>
                           
                           {!styleImageFile ? (
                             <label className={`
                               flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all
                               ${!imageFile || isLoading 
                                 ? 'border-slate-700/50 bg-slate-900/20 opacity-50 cursor-not-allowed' 
                                 : 'border-slate-600 bg-slate-800/30 hover:border-purple-500/50 hover:bg-slate-800/60'
                               }
                             `}>
                               <Upload className="w-5 h-5 text-slate-400 mb-2" />
                               <span className="text-xs text-slate-400 font-medium">Upload Style Image</span>
                               <input 
                                 ref={styleFileInputRef}
                                 type="file" 
                                 className="hidden" 
                                 accept="image/*"
                                 onChange={handleStyleFileChange}
                                 disabled={!imageFile || isLoading}
                               />
                             </label>
                           ) : (
                             <div className="relative w-full h-32 bg-slate-900 rounded-xl overflow-hidden border border-slate-700/50 group">
                               <img 
                                 src={styleImageFile.previewUrl} 
                                 alt="Style Preview" 
                                 className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                               />
                               <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                               <button 
                                 onClick={handleClearStyleImage}
                                 className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 text-white rounded-full transition-colors backdrop-blur-sm border border-white/10"
                               >
                                 <X className="w-3 h-3" />
                               </button>
                               <span className="absolute bottom-2 left-2 text-xs font-medium text-white px-2 py-1 bg-black/40 backdrop-blur rounded-lg">
                                 Style Reference
                               </span>
                             </div>
                           )}
                         </div>

                         {/* Action Area */}
                         <div className="flex flex-col justify-end md:w-48">
                           <button
                             onClick={() => handleAnalyze(AnalysisType.STYLE_TRANSFER, AnalysisType.STYLE_TRANSFER)}
                             disabled={isLoading || !imageFile || !styleImageFile}
                             className={`
                               w-full py-3 px-4 rounded-xl font-semibold shadow-lg transition-all duration-300 flex items-center justify-center gap-2 h-12
                               ${isLoading || !imageFile || !styleImageFile
                                 ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                 : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/30 hover:shadow-purple-900/50 hover:-translate-y-0.5'
                               }
                             `}
                           >
                             {isLoading ? (
                               <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                             ) : (
                               <>
                                 <Sparkles className="w-4 h-4" />
                                 <span>Generate</span>
                               </>
                             )}
                           </button>
                           
                           {/* Hint Text */}
                           <p className="text-[10px] text-slate-500 text-center mt-2.5">
                             Applies style from right image to left image
                           </p>
                         </div>

                       </div>
                     </div>
                  )}

                  {/* Placeholder for standard modes */}
                  {!selectedType.includes('custom') && selectedType !== AnalysisType.STYLE_TRANSFER && imageFile && !isLoading && !result && (
                     <div className="flex items-center justify-center h-[120px] text-slate-500 animate-in fade-in duration-500">
                        <p className="text-sm flex items-center gap-2">
                           <ArrowRight className="w-4 h-4" />
                           Ready to analyze using <span className="text-brand-400 font-medium">Gemini Flash</span>
                        </p>
                     </div>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3 text-red-200 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Results Area */}
            {(result || isLoading) && (
              <div ref={resultRef} className="flex-1 glass-panel rounded-3xl p-1 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700 min-h-[400px]">
                <div className="bg-slate-900/40 rounded-[22px] w-full h-full p-6 md:p-8 flex flex-col overflow-hidden relative">
                   {/* Decorative top border */}
                   <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-30"></div>

                  <h2 className="text-lg font-semibold text-white mb-6 flex items-center justify-between shrink-0">
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-brand-400" />
                      Analysis Result
                    </span>
                    {!isLoading && result && (
                      <button 
                        onClick={() => {navigator.clipboard.writeText(result)}}
                        className="text-xs font-medium text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700/50 px-3 py-1.5 rounded-lg transition-colors border border-slate-700/50"
                      >
                        Copy
                      </button>
                    )}
                  </h2>

                  <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                    {isLoading ? (
                      <LoadingSpinner />
                    ) : (
                      <div className="prose prose-invert prose-lg max-w-none prose-p:text-slate-300 prose-headings:text-slate-100 prose-strong:text-brand-300">
                        <ReactMarkdown
                          components={{
                            h1: ({node, ...props}) => <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-200 to-white mb-4 mt-2" {...props} />,
                            h2: ({node, ...props}) => <h4 className="text-xl font-semibold text-white mb-3 mt-4 flex items-center gap-2" {...props} />,
                            li: ({node, ...props}) => <li className="pl-1 marker:text-brand-500" {...props} />,
                            code: ({node, ...props}) => <code className="bg-black/30 px-1.5 py-0.5 rounded text-sm text-brand-200 font-mono border border-white/5" {...props} />,
                            // Specialized Image Renderer
                            img: ({node, ...props}) => (
                              <div className="my-8 relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                                <div className="relative rounded-xl overflow-hidden border border-slate-700/50 bg-black/40 shadow-2xl">
                                  <img {...props} className="w-full h-auto mx-auto block" alt="AI Generated" />
                                </div>
                                <div className="mt-2 text-center">
                                  <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">AI Generated Style Transfer</span>
                                </div>
                              </div>
                            )
                          }}
                        >
                          {result}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;