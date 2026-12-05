import { motion, animate } from 'framer-motion';
import { useEffect, useState } from 'react';

/* Cercle de score fin et sobre : bordure de fond + arc animé, count-up, sans ombre lourde. */
export default function ScoreRing({ score, label, size = 76, stroke = 6 }) {
  const [display, setDisplay] = useState(0);
  const pct = score == null ? 0 : score;
  const col = score == null ? '#52525B' : score >= 75 ? '#34D399' : score >= 50 ? '#FBBF24' : '#FB7185';

  useEffect(() => {
    const c = animate(display, pct, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: v => setDisplay(Math.round(v))
    });
    return () => c.stop();
  }, [pct]);

  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={col} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct / 100) }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-[15px] font-bold tabular-nums text-white">
            {score == null ? '—' : display}
          </span>
        </div>
      </div>
      <span className="text-[11px] font-medium text-txt3">{label}</span>
    </div>
  );
}
