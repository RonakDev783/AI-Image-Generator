import React, { useState } from 'react';

const PromptInput = ({ onGenerate, isGenerating, onStop }) => {
  const [prompt, setPrompt] = useState('Create a cute dog image');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isGenerating) {
      onGenerate(prompt);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-12 px-4 sm:px-0">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 bg-gray-900 ring-1 ring-white/10 rounded-2xl p-2 shadow-2xl">
          <input
            type="text"
            className="w-full bg-transparent text-white placeholder-gray-400 px-6 py-4 focus:outline-none text-lg"
            placeholder="Describe the image you want to generate..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
          />
          {isGenerating ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onStop(e);
              }}
              className="w-full sm:w-auto bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-200 px-8 py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 transform active:scale-95 group/stop"
            >
              <svg className="w-5 h-5 text-red-400 group-hover/stop:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
              <span className="font-semibold">Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="w-full sm:w-auto btn-primary whitespace-nowrap px-8 py-4 rounded-xl flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              <span className="font-semibold">Generate Images</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default PromptInput;
