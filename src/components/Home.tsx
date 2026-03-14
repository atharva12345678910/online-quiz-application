import { CATEGORIES } from '../types';
import { Brain, History, Cpu, Globe, ArrowRight, Settings } from 'lucide-react';

interface HomeProps {
  onStartQuiz: (category: string) => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  'PHP': Cpu,
  'Python': Brain,
  'AI/ML': Brain,
  'Cloud Computing': Globe,
  'Cyber Security': Settings
};

const CATEGORY_COLORS: Record<string, string> = {
  'PHP': 'bg-blue-500',
  'Python': 'bg-amber-500',
  'AI/ML': 'bg-purple-500',
  'Cloud Computing': 'bg-emerald-500',
  'Cyber Security': 'bg-rose-500'
};

export default function Home({ onStartQuiz }: HomeProps) {
  return (
    <div className="space-y-10">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">Choose a Category</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Select a topic to start your 10-question challenge. Each question has a 15-second timer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category] || Brain;
          const color = CATEGORY_COLORS[category] || 'bg-slate-500';
          const shadowColor = color.includes('-') ? color.split('-')[1] : 'slate';
          
          return (
            <button
              key={category}
              onClick={() => onStartQuiz(category)}
              className="glass quiz-card flex items-center gap-6 group hover:scale-[1.02] active:scale-[0.98] text-left transition-all"
            >
              <div className={`${color} p-4 rounded-2xl text-white shadow-lg shadow-${shadowColor}/20 group-hover:rotate-6 transition-transform`}>
                <Icon className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-1">{category}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">10 Questions • 15s each</p>
              </div>
              <ArrowRight className="w-6 h-6 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </button>
          );
        })}
      </div>

      <div className="glass rounded-3xl p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/10">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm">
            <Trophy className="w-10 h-10 text-primary" />
          </div>
          <div className="text-center md:text-left">
            <h4 className="text-lg font-bold mb-1">Ready for the Leaderboard?</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Score above 80% to earn a spot among the top 10 players globally.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Trophy } from 'lucide-react';
