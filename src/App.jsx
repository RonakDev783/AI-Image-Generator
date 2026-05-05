import React, { useState, useEffect } from 'react';
import PromptInput from './components/PromptInput';
import ImageCard from './components/ImageCard';

const MODELS = [
  { id: 'gpt-image-2', name: 'GPT Image 2' },
  { id: 'dall-e-3', name: 'DALL·E 3' },
  { id: 'gemini-2.5-flash-image-preview', name: 'Gemini 2.5 Flash' },
  { id: 'stabilityai/stable-diffusion-3-medium', name: 'Stable Diffusion 3' },
  { id: 'black-forest-labs/flux-schnell', name: 'Flux.1 Schnell' }
];

function App() {
  const [results, setResults] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [globalError, setGlobalError] = useState(null);
  const [selectedModels, setSelectedModels] = useState(MODELS.map(m => m.id));
  const [limitReached, setLimitReached] = useState(false);
  const activeGenId = React.useRef(null);

  // Initialize puter check
  useEffect(() => {
    if (typeof puter === 'undefined') {
      setGlobalError("Puter.js SDK is not loaded. Please ensure you have internet connection and the script is in index.html.");
    }
  }, []);

  const handleGenerate = async (prompt) => {
    if (typeof puter === 'undefined') {
      setGlobalError("Puter.js SDK is not available.");
      return;
    }

    if (selectedModels.length === 0) {
      setGlobalError("Please select at least one model before generating.");
      return;
    }

    setIsGenerating(true);
    setGlobalError(null);
    setLimitReached(false);

    const currentGenId = Symbol('gen');
    activeGenId.current = currentGenId;
    
    const activeModels = MODELS.filter(m => selectedModels.includes(m.id));

    // Initialize loading state for all models
    const initialResults = {};
    activeModels.forEach(m => {
      initialResults[m.id] = { loading: true, image: null, error: null };
    });
    setResults(initialResults);

    const promises = activeModels.map(model => {
      return puter.ai.txt2img(prompt, { model: model.id, quality: 'hd' })
        .then(img => {
          // If a new generation started or it was stopped, ignore this result
          if (activeGenId.current !== currentGenId) return;
          
          setResults(prev => ({
            ...prev,
            [model.id]: { loading: false, image: img, error: null }
          }));
        })
        .catch(err => {
          if (activeGenId.current !== currentGenId) return;
          
          console.error(`Error generating with ${model.id}:`, err);
          const errMsg = (err.message || '').toLowerCase();
          const isLimitError = errMsg.includes('limit') || errMsg.includes('quota') || errMsg.includes('rate') || errMsg.includes('exceeded') || errMsg.includes('usage') || errMsg.includes('billing') || errMsg.includes('429') || errMsg.includes('free');
          
          if (isLimitError) setLimitReached(true);
          
          setResults(prev => ({
            ...prev,
            [model.id]: { loading: false, image: null, error: isLimitError ? 'Free limit reached for this model.' : (err.message || 'Failed to generate image') }
          }));
        });
    });

    try {
      await Promise.allSettled(promises);
    } finally {
      // Only set isGenerating to false if this was the last active generation
      if (activeGenId.current === currentGenId) {
        setIsGenerating(false);
      }
    }
  };

  const handleStop = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    
    activeGenId.current = null; // Invalidate current generation immediately
    setIsGenerating(false);
    
    // Force clear loading states for any cards still in loading state
    setResults(prev => {
      if (!prev) return prev;
      const updated = { ...prev };
      let changed = false;
      Object.keys(updated).forEach(id => {
        if (updated[id] && updated[id].loading) {
          updated[id] = { ...updated[id], loading: false, image: null, error: 'Cancelled' };
          changed = true;
        }
      });
      return changed ? updated : prev;
    });
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto text-center mb-16">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            AI Image Studio
          </span>
        </h1>
        <p className="mt-4 text-xl text-gray-400 max-w-2xl mx-auto">
          Compare cutting-edge AI models side-by-side. Enter a prompt and watch the magic happen.
        </p>
      </div>

      {/* Global Error */}
      {globalError && (
        <div className="max-w-3xl mx-auto mb-8 bg-red-500/10 border border-red-500/50 rounded-xl p-4 text-red-400 text-center">
          {globalError}
        </div>
      )}

      {/* Free Limit Banner */}
      {limitReached && (
        <div className="max-w-3xl mx-auto mb-8">
          <div className="relative glass-panel rounded-2xl p-6 border border-amber-500/30 bg-amber-500/5 overflow-hidden">
            {/* Glow accent */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="flex flex-col sm:flex-row items-center gap-5">
              {/* Icon */}
              <div className="shrink-0 w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              {/* Text */}
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-amber-300 mb-1">Free Limit Reached</h3>
                <p className="text-sm text-gray-400">You've hit the usage limit for the free tier. Sign in or upgrade to keep generating images.</p>
              </div>
              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href="https://puter.com/app/auth"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all duration-300 text-center hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                >
                  🔑 Continue with account
                </a>
                <a
                  href="https://puter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white transition-all duration-300 text-center hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] active:scale-95"
                >
                  ⚡ Upgrade plan
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input Section */}
      <PromptInput onGenerate={handleGenerate} onStop={handleStop} isGenerating={isGenerating} />

      {/* Model Selection */}
      <div className="max-w-4xl mx-auto mb-10 px-4">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-200">Select Models to Compare</h2>
          <div className="flex gap-3 mt-3 sm:mt-0">
            <button 
              onClick={() => setSelectedModels(MODELS.map(m => m.id))}
              disabled={isGenerating}
              className="text-sm px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Select All
            </button>
            <button 
              onClick={() => setSelectedModels([])}
              disabled={isGenerating}
              className="text-sm px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear All
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {MODELS.map(model => {
            const isSelected = selectedModels.includes(model.id);
            return (
              <button
                key={model.id}
                disabled={isGenerating}
                onClick={() => {
                  setSelectedModels(prev => 
                    prev.includes(model.id) 
                      ? prev.filter(id => id !== model.id)
                      : [...prev, model.id]
                  );
                }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 border ${
                  isSelected 
                    ? 'bg-purple-500/20 border-purple-500/50 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.2)]' 
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                } disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${isSelected ? 'bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]' : 'bg-gray-600'}`}></div>
                  {model.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Layout */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {MODELS.filter(model => selectedModels.includes(model.id)).map(model => (
            <ImageCard 
              key={model.id}
              model={model.id}
              modelName={model.name}
              result={results[model.id]}
            />
          ))}
        </div>
        {selectedModels.length === 0 && (
          <div className="text-center py-16 text-gray-500 glass-panel rounded-2xl border border-dashed border-white/20 mx-4 sm:mx-0">
            <svg className="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
            <p className="font-medium text-lg text-gray-400">No models selected</p>
            <p className="text-sm mt-1">Please select at least one model to compare generated images.</p>
          </div>
        )}
      </div>
      
      {/* Footer */}
      <footer className="mt-20 text-center text-gray-500 text-sm pb-8">
        <p className="font-medium text-gray-400">Built by Ronak Sharma</p>
        <p className="mt-1">&copy; 2026 All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default App;
