import React, { useEffect, useState } from 'react';

export default function ScoreGauge({ score = 0, size = 180, strokeWidth = 14 }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const stepTime = 16;
    const totalSteps = duration / stepTime;
    const increment = score / totalSteps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.round(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  let colorScheme = {
    stroke: '#10b981', // green
    glow: 'rgba(16, 185, 129, 0.4)',
    text: 'text-emerald-400',
    label: 'Elite Match',
    bg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
  };

  if (score < 60) {
    colorScheme = {
      stroke: '#ef4444', // red
      glow: 'rgba(239, 68, 68, 0.4)',
      text: 'text-rose-400',
      label: 'High ATS Drop Risk',
      bg: 'bg-rose-500/10 text-rose-300 border-rose-500/20'
    };
  } else if (score < 80) {
    colorScheme = {
      stroke: '#f59e0b', // amber
      glow: 'rgba(245, 158, 11, 0.4)',
      text: 'text-amber-400',
      label: 'Competitive Match',
      bg: 'bg-amber-500/10 text-amber-300 border-amber-500/20'
    };
  }

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colorScheme.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 8px ${colorScheme.glow})`,
            }}
          />
        </svg>

        {/* Center score readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
            {animatedScore}
            <span className="text-xl text-slate-400 font-sans font-medium">%</span>
          </span>
          <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
            ATS Score
          </span>
        </div>
      </div>

      <div className={`mt-3 px-3 py-1 rounded-full text-xs font-semibold border ${colorScheme.bg} transition-all duration-300`}>
        {colorScheme.label}
      </div>
    </div>
  );
}
