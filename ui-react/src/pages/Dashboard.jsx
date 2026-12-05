import { motion } from 'framer-motion';
import {
  Activity, HeartPulse, Zap, Scale, Moon, Flame, TrendingUp, Droplets
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { useDB, getProfile, Calc, loadSampleStage } from '../lib/store.js';
import ScoreRing from '../components/ScoreRing.jsx';
import BrandBadge from '../components/BrandBadge.jsx';

const list = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};
const cell = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }
};

function Kpi({ icon: Icon, label, value, accent }) {
  return (
    <motion.div
      variants={cell}
      className="card p-4 flex flex-col gap-1.5 transition-colors duration-150 hover:border-white/[0.14] cursor-default"
    >
      <div className="flex items-center gap-1.5">
        <Icon size={13} style={{ color: accent || '#6366F1' }} strokeWidth={1.75} />
        <span className="kpi-label">{label}</span>
      </div>
      <span className="font-mono text-[20px] font-bold tabular-nums text-white tracking-tight leading-none">{value}</span>
    </motion.div>
  );
}

export default function Dashboard() {
  useDB();
  const p = getProfile();
  const logs = (p.logs || []).filter(l => l && l.demo !== true);

  const acclim = logs.length >= 2 ? Calc.computeAcclimatationScore(p, logs) : null;
  const global = Calc.computeGlobalAptitude(p, logs);
  const last = logs[logs.length - 1] || {};
  const day = logs.length ? Calc.dayScoreBreakdown({
    spo2: last.spo2 ?? null, rhrDiff: null, hrv: last.hrv ?? null, hrvBase: p.hrvBase,
    lls: last.lls || 0, weightDiffPct: null, sleepH: last.sleepH ?? null,
    acwr: Calc.acwr(logs.map(l => l.srpe ?? null)),
    monotony: Calc.fosterMonotony(logs.slice(-7).map(l => l.srpe ?? null))
  }) : null;
  const bio = Calc.bloodScoreBreakdown({ sex: p.sex, ferritin: p.ferritin, cst: p.cst, hb: p.hb, crpHigh: (p.crp || 0) > 5 });
  const quest = Calc.questScoreBreakdown({});

  const chartData = [];
  for (let i = 2; i <= logs.length; i++) {
    const r = Calc.computeAcclimatationScore(p, logs.slice(0, i));
    if (r && r.score != null) chartData.push({ jour: 'J' + (logs[i - 1].day || i), score: r.score });
  }

  const kmh = Calc.hypoxicDoseKmh(logs, p.sleepAlt || 0);
  const avgSpo2 = logs.filter(l => l.spo2 != null).length
    ? (logs.filter(l => l.spo2 != null).reduce((s, l) => s + l.spo2, 0) / logs.filter(l => l.spo2 != null).length).toFixed(1)
    : null;

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="flex flex-col gap-4">
      {/* Bento row 1 — scores */}
      <motion.div variants={cell} className="card p-6 flex flex-wrap items-center gap-x-10 gap-y-5">
        <div className="flex gap-7">
          <ScoreRing score={bio.score} label="Départ" />
          <ScoreRing score={day?.score ?? null} label="Jour" />
          <ScoreRing score={quest.score} label="Forme" />
          <ScoreRing score={acclim?.score ?? null} label="Acclimatation" />
        </div>
        <div className="flex-1 min-w-[220px] md:border-l md:border-line md:pl-8 flex flex-col gap-1">
          <span className="text-[11px] font-medium text-txt3 tracking-wide uppercase">Indice global d'aptitude</span>
          <span className="font-mono text-[34px] font-bold tabular-nums text-white tracking-tight leading-none">
            {global?.score != null ? global.score + '%' : '—'}
          </span>
          <span className="text-[12px] text-txt2">{global?.verdict?.label || 'Renseigne tes données.'}</span>
          {global?.components && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {global.components.filter(c => c.value != null).map(c => (
                <span key={c.id} className="chip font-mono tabular-nums">{c.label.split(' (')[0]} · {c.value}%</span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Bento row 2 — KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <Kpi icon={Activity} label="SpO₂ moyenne" value={avgSpo2 ? avgSpo2 + '%' : '—'} accent="#38BDF8" />
        <Kpi icon={HeartPulse} label="FC repos" value={last.rhr != null ? last.rhr + ' bpm' : '—'} accent="#FB7185" />
        <Kpi icon={Zap} label="VFC" value={last.hrv != null ? Math.round(Math.exp(last.hrv)) + ' ms' : '—'} accent="#6366F1" />
        <Kpi icon={Scale} label="Poids" value={last.wt != null ? last.wt + ' kg' : '—'} accent="#A1A1AA" />
        <Kpi icon={Moon} label="Sommeil" value={last.sleepH != null ? last.sleepH + ' h' : '—'} accent="#818CF8" />
        <Kpi icon={Flame} label="Lake Louise" value={(last.lls || 0) + '/12'} accent="#FBBF24" />
      </div>

      {/* Bento row 3 — courbe + dose */}
      <div className="grid lg:grid-cols-3 gap-4">
        <motion.div variants={cell} className="card p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-accent" strokeWidth={1.75} />
            <h2 className="text-[13px] font-medium text-white tracking-tight">Progression de l'acclimatation</h2>
            {chartData.length > 1 && (
              <span className="ml-auto chip font-mono tabular-nums" style={{ color: chartData[chartData.length-1].score >= chartData[0].score ? '#34D399' : '#FB7185' }}>
                {chartData[chartData.length-1].score - chartData[0].score >= 0 ? '+' : ''}{chartData[chartData.length-1].score - chartData[0].score} pts
              </span>
            )}
          </div>
          {chartData.length >= 2 ? (
            <div className="h-[210px] -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 0, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="jour" tick={{ fill: '#71717A', fontSize: 11 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#71717A', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => v + '%'} />
                  <Tooltip
                    contentStyle={{ background: '#18181B', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, fontSize: 12, boxShadow: 'none' }}
                    labelStyle={{ color: '#A1A1AA' }}
                    formatter={v => [v + ' %', 'Acclimatation']}
                  />
                  <defs>
                    <linearGradient id="accFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={1.75} fill="url(#accFill)"
                    dot={{ fill: '#121215', stroke: '#6366F1', strokeWidth: 2, r: 3 }} activeDot={{ r: 4, fill: '#6366F1' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[210px] flex flex-col items-center justify-center gap-3">
              <p className="text-[13px] text-txt3">Deux relevés minimum pour tracer la courbe.</p>
              <button className="btn-primary !py-1.5 !text-[12px]" onClick={loadSampleStage}>Simuler un stage de 7 jours</button>
            </div>
          )}
        </motion.div>

        <motion.div variants={cell} className="card p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Droplets size={14} className="text-sky-400" strokeWidth={1.75} />
            <h2 className="text-[13px] font-medium text-white tracking-tight">Dose hypoxique</h2>
            <span className="ml-auto chip font-mono tabular-nums text-sky-300">{Math.round(kmh)} km·h</span>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-2.5">
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: Math.min(100, (kmh / 1000) * 100) + '%' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono tabular-nums text-txt3">
              <span>0</span><span>600</span><span>1000 km·h</span>
            </div>
            <p className="text-[11px] text-txt3 leading-relaxed mt-1">
              Cible 600–1000 km·h · Gain Hbmass estimé <span className="text-txt2 font-mono">+{Math.min(6.5, kmh * 0.005).toFixed(1)}%</span>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Sources compatibles — badges monochromes */}
      <motion.div variants={cell} className="card px-5 py-3.5 flex items-center gap-3">
        <span className="text-[11px] text-txt3 font-medium">Import .fit compatible</span>
        <div className="flex items-center gap-1.5 ml-auto">
          <BrandBadge name="garmin" />
          <BrandBadge name="wahoo" />
          <BrandBadge name="polar" />
          <BrandBadge name="strava" />
        </div>
      </motion.div>
    </motion.div>
  );
}
