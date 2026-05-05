import React, { useState, useEffect } from 'react';

const Loader = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fake progress animation that slows down as it approaches 99%
    const interval = setInterval(() => {
      setProgress(prev => {
        const remaining = 99 - prev;
        // The increment slows down as progress gets higher
        const increment = Math.max(0.2, remaining * 0.08); 
        const next = prev + increment;
        return next > 99 ? 99 : next;
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  // Calculate dash offset based on progress
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="w-full aspect-square bg-white/5 rounded-lg flex items-center justify-center relative overflow-hidden">
      {/* Shimmer effect */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      {/* Circular Progress Container */}
      <div className="flex flex-col items-center gap-4 relative z-10">
        <div className="relative w-24 h-24 flex items-center justify-center">
          {/* SVG Circles */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 60 60">
            {/* Background Track */}
            <circle
              className="text-white/10"
              strokeWidth="4"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="30"
              cy="30"
            />
            {/* Animated Fill */}
            <circle
              className="text-purple-500 transition-all duration-300 ease-out"
              strokeWidth="4"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="30"
              cy="30"
            />
          </svg>
          {/* Percentage Text inside circle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-base font-bold text-purple-300 drop-shadow-md">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
        
        <span className="text-sm text-gray-400 font-medium tracking-wide animate-pulse">Generating Image...</span>
      </div>
    </div>
  );
};

export default Loader;
