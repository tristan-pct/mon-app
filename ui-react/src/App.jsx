import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mountain, BookOpen, LayoutDashboard, UtensilsCrossed, Settings,
  Command, Bell
} from 'lucide-react';
import { useDB, getProfile, Calc } from './lib/store.js';
import Dashboard from './pages/Dashboard.jsx';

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
  const g = Calc.computeGlobalAptitude(p, logs);
  const gScore = g && g.score != null ? g.score : null;
  const gCol = gScore == null ? '#52525B' : gScore >= 75 ? '#34D399' : gScore >= 50 ? '#FBBF24' : '#FB7185';

  return (
    <div className="flex h-full min-h-screen bg-base">
      {/* Sidebar */}
      <aside className="hidden md:flex w-[220px] shrink-0 flex-col border-r border-line px-3 py-4 fixed inset-y-0 left-0">
        <div className="flex items-center gap-2 px-2 pb-5">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Mountain size={13} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[13px] font-semibold text-white tracking-tight">Passeport Altitude</span>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-line bg-white/[0.02] px-2 py-1.5 mb-4 text-txt3">
          <Command size={12} />
          <span className="text-[12px] flex-1">Rechercher</span>
          <kbd className="text-[10px] font-mono text-txt3">⌘K</kbd>
        </div>

        <nav className="flex flex-col gap-0.5">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} className={'nav-item' + (active ? ' active' : '')}>
                <Icon size={15} strokeWidth={active ? 2.2 : 1.7} />
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="flex items-center gap-2.5 rounded-lg border border-line bg-surface/60 px-2.5 py-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-[10px] font-bold text-white">
              {(p.athleteName || 'TP').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-white truncate">{p.athleteName || 'Athlète'}</div>
              <div className="text-[10px] text-txt3">{p.sport === 'W' ? 'Cyclisme' : 'Course'}</div>
            </div>
            <Bell size={13} className="text-txt3" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 md:pl-[220px] flex flex-col min-w-0">
        <header className="sticky top-0 z-10 h-14 border-b border-line bg-base/80 backdrop-blur-md flex items-center px-6">
          <h1 className="text-[14px] font-semibold text-white tracking-tight">
            {TABS.find(t => t.id === tab)?.label}
          </h1>
          <div className="ml-auto flex items-center gap-2 rounded-full border border-line bg-surface/80 pl-3 pr-1.5 py-1">
            <span className="text-[11px] text-txt3">Indice global</span>
            <span className="font-mono text-[13px] font-bold tabular-nums" style={{ color: gCol }}>
              {gScore != null ? gScore + '%' : '—'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1100px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'dashboard' ? <Dashboard /> : (
                <div className="card p-10 text-center">
                  <p className="text-[13px] text-txt2">Section <span className="text-white font-medium">{TABS.find(t => t.id === tab)?.label}</span> — en cours de migration.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-line bg-base/90 backdrop-blur-md flex">
        {TABS.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={'flex-1 flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium transition-colors ' + (active ? 'text-accent' : 'text-txt3')}>
              <Icon size={17} strokeWidth={active ? 2.2 : 1.7} />
              {t.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
