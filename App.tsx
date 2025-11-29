
import React, { useState, useRef, useCallback } from 'react';
import { toPng } from 'html-to-image';
import { Download, LayoutTemplate, RotateCcw, AlertCircle } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { PreviewCanvas } from './components/PreviewCanvas';
import { generateHeadlines } from './services/geminiService';
import { AspectRatio } from './types';

// Default Logo Placeholder (Base64 or URL) - Using null to show the CSS fallback initially
const DEFAULT_HEADLINE = "'Believe We Can Win': Hipkins rallies Labour at party's Auckland Conference";
const DEFAULT_CATEGORY = "NEWS";

export default function App() {
  const [headline, setHeadline] = useState(DEFAULT_HEADLINE);
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setImageSrc(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setLogoSrc(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = useCallback(async () => {
    if (canvasRef.current === null) return;

    try {
      const dataUrl = await toPng(canvasRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `SIMA-News-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download failed', err);
      setError("Failed to generate image. Please try again.");
    }
  }, [canvasRef]);

  const handleGenerateAI = async () => {
    if (!imageSrc) return;
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateHeadlines(imageSrc);
      setHeadline(result.headline);
      setCategory(result.category);
    } catch (err) {
      console.error("AI Error", err);
      setError("Could not generate headline. Please check your API key or internet connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setHeadline(DEFAULT_HEADLINE);
    setCategory(DEFAULT_CATEGORY);
    setImageSrc(null);
    setLogoSrc(null);
    setAspectRatio(AspectRatio.PORTRAIT);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              SIMA <span className="text-blue-600">NewsGenerator</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
             <button 
              onClick={handleReset}
              className="text-slate-500 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors"
              title="Reset All"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-semibold shadow-md transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              Download Image
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Toast */}
        {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 max-w-2xl mx-auto animate-fadeIn">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
                <button onClick={() => setError(null)} className="ml-auto hover:underline text-sm">Dismiss</button>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-6">
            <ControlPanel
              headline={headline}
              setHeadline={setHeadline}
              category={category}
              setCategory={setCategory}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              onImageUpload={handleImageUpload}
              onLogoUpload={handleLogoUpload}
              onGenerateAI={handleGenerateAI}
              isGenerating={isGenerating}
              hasImage={!!imageSrc}
            />
            
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
                <p className="font-semibold mb-1">💡 Pro Tip</p>
                <p>Use high-quality vertical images for the best results on mobile feeds.</p>
            </div>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-8 sticky top-24">
            <div className="flex flex-col items-center">
              <PreviewCanvas
                ref={canvasRef}
                headline={headline}
                category={category}
                imageSrc={imageSrc}
                logoSrc={logoSrc}
                ctaText="Click the link in the comments for more"
                aspectRatio={aspectRatio}
              />
              <p className="mt-4 text-slate-400 text-sm font-medium">
                Preview Mode • {aspectRatio === AspectRatio.PORTRAIT ? 'Portrait' : aspectRatio === AspectRatio.SQUARE ? 'Square' : 'Landscape'}
              </p>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
