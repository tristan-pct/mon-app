import { motion, useSpring, useTransform, animate } from 'framer-motion';
import { useEffect, useState } from 'react';

function scoreColor(s) {
  if (s == null) return '#64748b';
  return s >= 75 ? '#34d399' : s >= 50 ? '#fbbf24' : '#fb7185';
}

export default function ScoreRing({ score, label, size = 72, stroke = 7, delay = 0 }) {
  const [display, setDisplay] = useState(0);
  const pct = score == null ? 0 : score;

  useEffect(() => {
    const controls = animate(display, pct, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: v => setDisplay(Math.round(v))
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pct]);

  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const col = scoreColor(score);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={col} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - pct / 100) }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}
            style={{ filter: `drop-shadow(0 0 6px ${col}55)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-[15px] font-bold tabular-nums" style={{ color: score == null ? '#64748b' : col }}>
            {score == null ? '—' : display + '%'}
          </span>
        </div>
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
    </div>
  );
}
