import React, { useState, useRef } from 'react';
import { Sparkles, Image as ImageIcon, Wand2, Upload, ScanEye, Edit, Loader2, Plus, Type as TypeIcon, ImagePlus, RefreshCcw } from 'lucide-react';
import { MemeCanvas } from './components/MemeCanvas';
import { TemplateGallery } from './components/TemplateGallery';
import { fileToBase64, urlToBase64 } from './utils/imageUtils';
import { generateMagicCaptions, editImageWithNanoBanana, analyzeImageDeeply } from './services/geminiService';
import { MemeText, AppMode } from './types';

export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.GENERATOR);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [texts, setTexts] = useState<MemeText[]>([]);
  const [magicCaptions, setMagicCaptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const base64 = await fileToBase64(e.target.files[0]);
        setImageSrc(base64);
        resetState();
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
  };

  const handleTemplateSelect = async (url: string) => {
    try {
        setIsLoading(true);
        // Use proxy or CORS friendly conversion if needed, but for picsum/imgflip basic fetch usually works or requires CORS proxy in prod. 
        // For this demo we try direct fetch, if fail we assume it is a direct allowed URL.
        // Actually, converting to base64 avoids canvas taint.
        const base64 = await urlToBase64(url);
        setImageSrc(base64);
        resetState();
    } catch (e) {
        // Fallback for direct URL usage if fetch fails (might taint canvas)
        setImageSrc(url); 
        resetState();
    } finally {
        setIsLoading(false);
    }
  };

  const resetState = () => {
    setTexts([]);
    setMagicCaptions([]);
    setAnalysisResult(null);
    setEditPrompt("");
  };

  const handleMagicCaption = async () => {
    if (!imageSrc) return;
    setIsLoading(true);
    setMagicCaptions([]);
    try {
      const captions = await generateMagicCaptions(imageSrc);
      setMagicCaptions(captions);
    } catch (e) {
      alert("Failed to generate captions. Check API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCaption = (caption: string) => {
    // Add text to center (ish)
    const newText: MemeText = {
      id: Date.now().toString(),
      content: caption,
      x: 250, // Approximate center default, canvas will handle rendering
      y: 50 + (texts.length * 40),
      color: 'white',
      fontSize: 40,
    };
    setTexts(prev => [...prev, newText]);
  };

  const handleAddText = () => {
      const newText: MemeText = {
        id: Date.now().toString(),
        content: "DOUBLE CLICK TO EDIT",
        x: 250,
        y: 250,
        color: 'white',
        fontSize: 40,
      };
      setTexts(prev => [...prev, newText]);
  };

  const handleNanoBananaEdit = async () => {
    if (!imageSrc || !editPrompt.trim()) return;
    setIsLoading(true);
    try {
        const newImage = await editImageWithNanoBanana(imageSrc, editPrompt);
        setImageSrc(newImage);
        setEditPrompt(""); // Clear prompt on success
    } catch (e) {
        alert("Failed to edit image.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!imageSrc) return;
    setIsLoading(true);
    try {
        const result = await analyzeImageDeeply(imageSrc);
        setAnalysisResult(result);
    } catch (e) {
        alert("Analysis failed.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center md:items-start p-4 z-20">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
             <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 hidden lg:block">
            MemeGen AI
          </span>
        </div>

        <nav className="flex flex-row md:flex-col gap-2 w-full">
          <NavButton 
            active={mode === AppMode.GENERATOR} 
            onClick={() => setMode(AppMode.GENERATOR)}
            icon={<ImagePlus size={20} />}
            label="Meme Generator"
          />
          <NavButton 
            active={mode === AppMode.EDITOR} 
            onClick={() => setMode(AppMode.EDITOR)}
            icon={<Wand2 size={20} />}
            label="Magic Editor"
          />
          <NavButton 
            active={mode === AppMode.ANALYSIS} 
            onClick={() => setMode(AppMode.ANALYSIS)}
            icon={<ScanEye size={20} />}
            label="Analyzer"
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header/Top Bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex items-center justify-between px-6 z-10">
           <h2 className="text-lg font-semibold text-slate-200">
             {mode === AppMode.GENERATOR && "Create Viral Memes"}
             {mode === AppMode.EDITOR && "Nano Banana Magic Edit"}
             {mode === AppMode.ANALYSIS && "Deep Image Analysis"}
           </h2>
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg transition-colors border border-slate-700"
           >
             <Upload size={16} />
             <span className="hidden sm:inline">Upload Image</span>
           </button>
           <input 
             type="file" 
             ref={fileInputRef} 
             className="hidden" 
             accept="image/*"
             onChange={handleFileUpload}
           />
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Image Area */}
            <div className="lg:col-span-8 flex flex-col gap-6">
                <MemeCanvas 
                  imageSrc={imageSrc} 
                  texts={texts} 
                  setTexts={setTexts}
                  onDownload={() => {}} // Handled inside canvas for now, or hoist up
                />

                {/* Analysis Result View */}
                {mode === AppMode.ANALYSIS && analysisResult && (
                    <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl animate-in fade-in slide-in-from-bottom-4">
                        <h3 className="text-xl font-semibold mb-4 text-purple-400 flex items-center gap-2">
                            <ScanEye className="w-5 h-5" /> Gemini Analysis
                        </h3>
                        <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-line leading-relaxed">
                            {analysisResult}
                        </div>
                    </div>
                )}
            </div>

            {/* Right Column: Tools & Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Mode: GENERATOR */}
                {mode === AppMode.GENERATOR && (
                    <div className="flex flex-col gap-6">
                        {!imageSrc && (
                            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Trending Templates</h3>
                                <TemplateGallery onSelect={handleTemplateSelect} />
                            </div>
                        )}

                        {imageSrc && (
                            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4">
                                <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 shadow-xl">
                                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-yellow-400">
                                        <Sparkles size={18} /> Magic Caption
                                    </h3>
                                    <p className="text-sm text-slate-400 mb-4">
                                        Let Gemini analyze the image context and write the jokes for you.
                                    </p>
                                    <button
                                        onClick={handleMagicCaption}
                                        disabled={isLoading}
                                        className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-bold rounded-lg transition-all shadow-lg hover:shadow-orange-500/20 disabled:opacity-50 flex justify-center items-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 size={18} />}
                                        Generate 5 Captions
                                    </button>

                                    {magicCaptions.length > 0 && (
                                        <div className="mt-4 flex flex-col gap-2">
                                            {magicCaptions.map((cap, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => handleApplyCaption(cap)}
                                                    className="text-left p-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-colors border border-slate-700 hover:border-slate-500"
                                                >
                                                    {cap}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
                                    <h3 className="text-md font-semibold mb-3 flex items-center gap-2">
                                        <TypeIcon size={16} /> Manual Tools
                                    </h3>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleAddText}
                                            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700 flex items-center justify-center gap-2"
                                        >
                                            <Plus size={16} /> Add Text
                                        </button>
                                        <button
                                            onClick={() => setTexts([])}
                                            className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-lg transition-colors border border-red-900/50"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                    <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                                        <label className="text-xs text-slate-400 block mb-1">Edit Text Content</label>
                                        {texts.length > 0 ? (
                                            <div className="space-y-2">
                                                {texts.map((t, idx) => (
                                                    <input
                                                        key={t.id}
                                                        value={t.content}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            setTexts(prev => prev.map(item => item.id === t.id ? {...item, content: val} : item));
                                                        }}
                                                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500"
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-500 italic">No text added yet.</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Mode: EDITOR */}
                {mode === AppMode.EDITOR && (
                    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl animate-in fade-in slide-in-from-right-4">
                         <div className="flex items-center gap-2 mb-4 text-pink-400">
                            <Wand2 className="w-6 h-6" />
                            <h3 className="text-xl font-bold">Nano Banana Edit</h3>
                         </div>
                         <p className="text-slate-400 text-sm mb-6">
                            Describe how you want to change the image. E.g., "Add a retro filter", "Remove the background", "Make it a painting".
                         </p>
                         
                         <textarea
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            placeholder="Enter your edit prompt here..."
                            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-500 mb-4 resize-none"
                         />

                         <button
                             onClick={handleNanoBananaEdit}
                             disabled={isLoading || !imageSrc || !editPrompt}
                             className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-pink-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                         >
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                            Generate Edit
                         </button>
                    </div>
                )}

                {/* Mode: ANALYSIS */}
                {mode === AppMode.ANALYSIS && (
                     <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl animate-in fade-in slide-in-from-right-4">
                        <div className="flex items-center gap-2 mb-4 text-blue-400">
                           <ScanEye className="w-6 h-6" />
                           <h3 className="text-xl font-bold">Deep Analysis</h3>
                        </div>
                        <p className="text-slate-400 text-sm mb-6">
                           Use Gemini 3 Pro to understand the hidden context, mood, and details of your meme or image.
                        </p>

                        <button
                            onClick={handleAnalyze}
                            disabled={isLoading || !imageSrc}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                           {isLoading ? <Loader2 className="animate-spin" /> : <ScanEye size={18} />}
                           Analyze Image
                        </button>
                   </div>
                )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-slate-800 text-blue-400 border-l-4 border-blue-500' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`}
  >
    {icon}
    <span className="hidden lg:block font-medium text-sm">{label}</span>
  </button>
);
