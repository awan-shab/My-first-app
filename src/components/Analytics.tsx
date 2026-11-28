import React from 'react';
import { BarChart3, Flame, Award, BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Deck, UserStats } from '../types';

interface AnalyticsProps {
  decks: Deck[];
  stats: UserStats;
}

export const Analytics: React.FC<AnalyticsProps> = ({ decks, stats }) => {
  const totalDecks = decks.length;
  const totalCards = decks.reduce((acc, d) => acc + d.cards.length, 0);

  let totalMastered = 0;
  let totalLearning = 0;
  let totalReview = 0;
  let totalNew = 0;

  decks.forEach((deck) => {
    deck.cards.forEach((card) => {
      if (card.state === 'mastered') totalMastered++;
      else if (card.state === 'learning') totalLearning++;
      else if (card.state === 'review') totalReview++;
      else totalNew++;
    });
  });

  const masteryPercent = totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-white">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <BarChart3 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">Mastery Analytics & Progress</h1>
          <p className="text-sm text-slate-400">Track your spaced repetition learning retention and study streaks</p>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Flame className="w-7 h-7 fill-amber-500" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">{stats.streak}</div>
            <div className="text-sm text-slate-400 font-medium">Day Streak</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">{masteryPercent}%</div>
            <div className="text-sm text-slate-400 font-medium">Overall Mastery</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <BookOpen className="w-7 h-7" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">{totalCards}</div>
            <div className="text-sm text-slate-400 font-medium">Total Flashcards</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white">{stats.totalCardsReviewedToday}</div>
            <div className="text-sm text-slate-400 font-medium">Reviewed Today</div>
          </div>
        </div>
      </div>

      {/* Card State Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl mb-10">
        <h2 className="text-xl font-bold mb-6">Card State Distribution</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Mastered</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">&gt;21d</span>
            </div>
            <div className="text-3xl font-black text-white">{totalMastered}</div>
            <p className="text-xs text-slate-400 mt-1">Long-term memory secured</p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">Review</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold">Scheduled</span>
            </div>
            <div className="text-3xl font-black text-white">{totalReview}</div>
            <p className="text-xs text-slate-400 mt-1">In active recall cycle</p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">Learning</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">In Progress</span>
            </div>
            <div className="text-3xl font-black text-white">{totalLearning}</div>
            <p className="text-xs text-slate-400 mt-1">Building familiarity</p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">New Cards</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 font-bold">Unstudied</span>
            </div>
            <div className="text-3xl font-black text-white">{totalNew}</div>
            <p className="text-xs text-slate-400 mt-1">Ready for first review</p>
          </div>
        </div>
      </div>

      {/* Deck Breakdown List */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
        <h2 className="text-xl font-bold mb-6">Decks Mastery Breakdown</h2>
        <div className="space-y-4">
          {decks.map((deck) => {
            const count = deck.cards.length;
            const mastered = deck.cards.filter((c) => c.state === 'mastered').length;
            const pct = count > 0 ? Math.round((mastered / count) * 100) : 0;

            return (
              <div key={deck.id} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-white text-base">{deck.title}</div>
                  <div className="text-sm font-semibold text-indigo-400">{pct}% Mastered ({mastered}/{count})</div>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
