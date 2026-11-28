import React, { useState } from 'react';
import { Play, Edit3, Trash2, Download, Search, Plus, Sparkles, BookOpen, CheckCircle2, Clock, Award } from 'lucide-react';
import { Deck } from '../types';
import { isCardDue } from '../utils/sm2';

interface DeckListProps {
  decks: Deck[];
  onSelectDeckToStudy: (deckId: string) => void;
  onSelectDeckToEdit: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => void;
  onExportDeck: (deck: Deck) => void;
  onNewDeck: () => void;
  onOpenAiGenerator: () => void;
}

export const DeckList: React.FC<DeckListProps> = ({
  decks,
  onSelectDeckToStudy,
  onSelectDeckToEdit,
  onDeleteDeck,
  onExportDeck,
  onNewDeck,
  onOpenAiGenerator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(decks.map((d) => d.category)))];

  const filteredDecks = decks.filter((deck) => {
    const matchesSearch =
      deck.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deck.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || deck.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border border-indigo-500/20 p-8 md:p-12 mb-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Spaced Repetition Supercharged</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
            Master Any Topic with Intelligent Flashcards
          </h1>
          <p className="text-slate-300 text-base md:text-lg mb-6 leading-relaxed">
            Optimize your long-term memory with our scientifically proven SM-2 spaced repetition algorithm, keyboard shortcuts, and instant AI deck generation.
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={onOpenAiGenerator}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold shadow-lg shadow-purple-600/30 flex items-center space-x-2 transition-all transform hover:scale-105"
            >
              <Sparkles className="w-5 h-5" />
              <span>Generate Deck with AI</span>
            </button>
            <button
              onClick={onNewDeck}
              className="px-6 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-white font-semibold flex items-center space-x-2 transition-all"
            >
              <Plus className="w-5 h-5 text-indigo-400" />
              <span>Create Manual Deck</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search decks by title or keyword..."
            className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Decks Grid */}
      {filteredDecks.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 p-8">
          <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4 animate-bounce" />
          <h3 className="text-xl font-bold text-white mb-2">No Decks Found</h3>
          <p className="text-slate-400 max-w-md mx-auto mb-6">
            {searchQuery ? 'No decks match your search criteria.' : 'You have no decks yet. Create one or generate with AI to get started!'}
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={onOpenAiGenerator}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium shadow-lg flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Deck</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDecks.map((deck) => {
            const totalCards = deck.cards.length;
            const dueCards = deck.cards.filter(isCardDue).length;
            const masteredCards = deck.cards.filter((c) => c.state === 'mastered').length;
            const masteryPercent = totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0;

            return (
              <div
                key={deck.id}
                className="group bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col overflow-hidden transform hover:-translate-y-1"
              >
                {/* Header Color Banner */}
                <div className={`h-3 bg-gradient-to-r ${deck.color || 'from-indigo-500 to-purple-600'}`} />

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-400">
                      {deck.category}
                    </span>
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onExportDeck(deck)}
                        title="Export JSON"
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onSelectDeckToEdit(deck.id)}
                        title="Edit Deck"
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteDeck(deck.id)}
                        title="Delete Deck"
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                    {deck.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-6 flex-1 line-clamp-2">
                    {deck.description}
                  </p>

                  {/* Stats breakdown */}
                  <div className="grid grid-cols-3 gap-2 py-3 px-4 bg-slate-800/50 rounded-2xl border border-slate-800 mb-6 text-center">
                    <div>
                      <div className="text-xs text-slate-400 mb-0.5">Total</div>
                      <div className="text-sm font-bold text-white">{totalCards}</div>
                    </div>
                    <div className="border-x border-slate-700/50">
                      <div className="text-xs text-rose-400 mb-0.5">Due</div>
                      <div className="text-sm font-bold text-rose-400">{dueCards}</div>
                    </div>
                    <div>
                      <div className="text-xs text-emerald-400 mb-0.5">Mastered</div>
                      <div className="text-sm font-bold text-emerald-400">{masteryPercent}%</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-6">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500 rounded-full"
                      style={{ width: `${masteryPercent}%` }}
                    />
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => onSelectDeckToStudy(deck.id)}
                    disabled={totalCards === 0}
                    className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2 shadow-lg transition-all ${
                      dueCards > 0
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                        : totalCards > 0
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        : 'bg-slate-800/50 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{dueCards > 0 ? `Study ${dueCards} Due Cards` : totalCards > 0 ? 'Review All Cards' : 'Deck is Empty'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
