import { motion } from 'framer-motion';
import {
  Activity, HeartPulse, Moon, Scale, Droplets, Zap, TrendingUp, Flame, Info
} from 'lucide-react';
import { LineChart, Line, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { useDB, getProfile, Calc, loadSampleStage } from '../lib/store.js';
import ScoreRing from '../components/ScoreRing.jsx';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.05 } }
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }
};

function KpiCard({ icon: Icon, label, value, sub, delay }) {
  return (
    <motion.div variants={item} className="glass-card p-4 flex items-center gap-3 hover:border-white/[0.12] transition-colors cursor-default">
      <div className="w-9 h-9 rounded-lg bg-accent-soft flex items-center justify-center shrink-0">
        <Icon size={16} className="text-accent" strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <div className="kpi-label">{label}</div>
        <div className="font-display text-lg font-bold text-white tabular-nums leading-tight truncate">{value}</div>
        {sub && <div className="text-[10px] text-slate-500 truncate">{sub}</div>}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  useDB();
  const p = getProfile();
  const logs = (p.logs || []).filter(l => l && l.demo !== true);

  const acclim = logs.length >= 2 ? Calc.computeAcclimatationScore(p, logs) : null;
  const global = Calc.computeGlobalAptitude(p, logs);
  const day = logs.length ? Calc.dayScoreBreakdown({
    spo2: logs[logs.length - 1].spo2 ?? null,
    rhrDiff: null, hrv: logs[logs.length - 1].hrv ?? null, hrvBase: p.hrvBase,
    lls: logs[logs.length - 1].lls || 0,
    weightDiffPct: null, sleepH: logs[logs.length - 1].sleepH ?? null,
    acwr: Calc.acwr(logs.map(l => l.srpe ?? null)),
    monotony: Calc.fosterMonotony(logs.slice(-7).map(l => l.srpe ?? null))
  }) : null;
  const bio = Calc.bloodScoreBreakdown({ sex: p.sex, ferritin: p.ferritin, cst: p.cst, hb: p.hb, crpHigh: (p.crp || 0) > 5 });
  const quest = Calc.questScoreBreakdown({ hoop: null, pss: null, mamHistory: false, infection: false, sleepDebt: false });

  /* Données courbe d'acclimatation jour par jour */
  const chartData = [];
  for (let i = 2; i <= logs.length; i++) {
    const r = Calc.computeAcclimatationScore(p, logs.slice(0, i));
    if (r && r.score != null) chartData.push({ jour: 'J' + (logs[i - 1].day || i), score: r.score });
  }

  const kmh = Calc.hypoxicDoseKmh(logs, p.sleepAlt || 0);
  const last = logs[logs.length - 1] || {};
  const avgSpo2 = logs.filter(l => l.spo2 != null).reduce((s, l, _, a) => s + l.spo2 / a.length, 0) || null;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-4">
      {/* Bandeau scores */}
      <motion.div variants={item} className="glass-card p-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex gap-6">
          <ScoreRing score={bio.score} label="Départ" delay={0} />
          <ScoreRing score={day?.score ?? null} label="Jour" delay={0.08} />
          <ScoreRing score={quest.score} label="Forme" delay={0.16} />
          <ScoreRing score={acclim?.score ?? null} label="Acclim." delay={0.24} />
        </div>
        <div className="flex-1 min-w-[200px] border-l border-white/[0.06] pl-6">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">Indice global d'aptitude</span>
            <Info size={12} className="text-slate-600" />
          </div>
          <div className="font-display text-2xl font-extrabold text-white tabular-nums mt-1">
            {global?.score != null ? global.score + '%' : '—'}
          </div>
          <div className="text-[12px] text-slate-400 mt-0.5">{global?.verdict?.label || 'Renseigne tes données pour activer l\u2019indice unifié.'}</div>
          {global?.components && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {global.components.filter(c => c.value != null).map(c => (
                <span key={c.id} className="chip">{c.label.split(' (')[0]} <b className="tabular-nums">{c.value}%</b></span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard icon={Activity} label="SpO2 moy." value={avgSpo2 ? avgSpo2.toFixed(1) + ' %' : '—'} />
        <KpiCard icon={HeartPulse} label="FC repos" value={last.rhr != null ? last.rhr + ' bpm' : '—'} sub={p.rhrBase ? 'base ' + p.rhrBase + ' bpm' : ''} />
        <KpiCard icon={Zap} label="VFC" value={last.hrv != null ? Math.round(Math.exp(last.hrv)) + ' ms' : '—'} />
        <KpiCard icon={Scale} label="Poids" value={last.wt != null ? last.wt + ' kg' : '—'} />
        <KpiCard icon={Moon} label="Sommeil" value={last.sleepH != null ? last.sleepH + ' h' : '—'} />
        <KpiCard icon={Flame} label="Lake Louise" value={(last.lls || 0) + '/12'} />
      </div>

      {/* Courbe + dose */}
      <div className="grid lg:grid-cols-3 gap-4">
        <motion.div variants={item} className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={15} className="text-accent" />
            <h2 className="text-[13px] font-semibold text-white">Progression du score d'acclimatation</h2>
            {chartData.length > 1 && (
              <span className={'ml-auto chip tabular-nums ' + (chartData[chartData.length-1].score >= chartData[0].score ? '!text-ok' : '!text-danger')}>
                {chartData[chartData.length-1].score - chartData[0].score >= 0 ? '+' : ''}{chartData[chartData.length-1].score - chartData[0].score} pts
              </span>
            )}
          </div>
          {chartData.length >= 2 ? (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="jour" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => v + '%'} />
                  <Tooltip
                    contentStyle={{ background: '#0d1220', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }}
                    labelStyle={{ color: '#94a3b8' }}
                    formatter={v => [v + ' %', 'Acclimatation']}
                  />
                  <defs>
                    <linearGradient id="acclimFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6e8bff" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#6e8bff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="score" stroke="#6e8bff" strokeWidth={2.5} fill="url(#acclimFill)" dot={{ fill: '#6e8bff', r: 3.5 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center gap-3 text-center">
              <p className="text-[13px] text-slate-500">Au moins 2 relevés pour tracer la courbe d'acclimatation.</p>
              <button className="btn-primary !py-1.5 !text-[12px]" onClick={loadSampleStage}>Simuler un stage de 7 jours</button>
            </div>
          )}
        </motion.div>

        <motion.div variants={item} className="glass-card p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Droplets size={15} className="text-sky-400" />
            <h2 className="text-[13px] font-semibold text-white">Dose hypoxique</h2>
            <span className="ml-auto chip tabular-nums text-sky-300">{Math.round(kmh)} km·h</span>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-3">
            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-accent"
                initial={{ width: 0 }}
                animate={{ width: Math.min(100, (kmh / 1000) * 100) + '%' }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
              <span>0</span><span className="text-sky-400">600 km·h</span><span>1000 km·h</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Cible optimale : 600–1000 km·h. Gain estimé d'Hbmass : <b className="text-slate-300">+{Math.min(6.5, kmh * 0.005).toFixed(1)} %</b>.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
