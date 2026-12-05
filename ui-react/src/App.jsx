import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mountain, BookOpen, LayoutDashboard, UtensilsCrossed, Settings,
  Mountain as Logo, Bell, Search, ChevronRight
} from 'lucide-react';
import { useDB, getProfile, Calc } from './lib/store.js';
import Dashboard from './pages/Dashboard.jsx';
import ScoreRing from './components/ScoreRing.jsx';

const TABS = [
  { id: 'profil',    label: 'Profil',    icon: User },
  { id: 'prestage',  label: 'Pré-stage', icon: Mountain },
  { id: 'journal',   label: 'Journal',   icon: BookOpen },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'nutrition', label: 'Nutrition', icon: UtensilsCrossed },
  { id: 'reglages',  label: 'Réglages',  icon: Settings }
];

export default function App() {
  const [tab, setTab] = useState('dashboard');
  useDB();
  const p = getProfile();
  const logs = (p.logs || []).filter(l => l && l.demo !== true);
  const global = Calc.computeGlobalAptitude(p, logs);
  const gScore = global && global.score != null ? global.score : null;

  return (
    <div className="flex h-full min-h-screen">
      {/* Sidebar — style Raycast/Linear */}
      <aside className="hidden md:flex w-[232px] shrink-0 flex-col border-r border-white/[0.06] bg-ink-900/70 backdrop-blur-xl px-3 py-4 fixed inset-y-0 left-0 z-20">
        <div className="flex items-center gap-2.5 px-2 pb-5 pt-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-sky-600 flex items-center justify-center shadow-glow">
            <Logo size={17} className="text-white" strokeWidth={2.2} />
          </div>
          <div>
            <div className="font-display text-[13px] font-bold text-white leading-tight">Passeport Altitude</div>
            <div className="text-[10px] text-slate-500 font-medium">Hypoxic Telemetry Lab</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white/[0.04] border border-white/[0.06] px-2.5 py-1.5 mb-4 text-slate-500">
          <Search size={13} />
          <input placeholder="Rechercher…" className="bg-transparent outline-none text-[12px] w-full placeholder:text-slate-600" />
          <kbd className="text-[9px] font-mono bg-white/[0.06] rounded px-1 py-0.5 text-slate-500">⌘K</kbd>
        </div>

        <nav className="flex flex-col gap-0.5">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={'nav-item ' + (active ? 'active' : '')}>
                <Icon size={16} strokeWidth={active ? 2.2 : 1.8} className={active ? 'text-accent' : ''} />
                {t.label}
                {active && <ChevronRight size={13} className="ml-auto text-accent/70" />}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="glass-card !rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white">
              {(p.athleteName || 'TP').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-white truncate">{p.athleteName || 'Athlète'}</div>
              <div className="text-[10px] text-slate-500">{p.sport === 'W' ? 'Cyclisme' : 'Course'} · {p.sleepAlt} m</div>
            </div>
            <Bell size={14} className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 md:pl-[232px] flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-5 md:px-8 h-[57px]">
            <h1 className="font-display text-[15px] font-bold text-white capitalize">{TABS.find(t => t.id === tab)?.label}</h1>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden sm:inline text-[11px] text-slate-500">Indice global</span>
              <ScoreRing score={gScore} label="" size={34} stroke={4} />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-5 md:px-8 py-6 max-w-[1200px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'dashboard' && <Dashboard />}
              {tab !== 'dashboard' && (
                <div className="glass-card p-10 text-center">
                  <p className="text-slate-400 text-sm">Section <span className="text-white font-semibold">{TABS.find(t => t.id === tab)?.label}</span> — migration React en cours. Le Dashboard est fonctionnel.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-white/[0.06] bg-ink-900/90 backdrop-blur-xl flex">
        {TABS.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={'flex-1 flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium transition-colors ' + (active ? 'text-accent' : 'text-slate-500')}>
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              {t.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
