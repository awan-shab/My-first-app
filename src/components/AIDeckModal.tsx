import React, { useState } from 'react';
import { Sparkles, X, Loader2 } from 'lucide-react';
import { Deck, Card } from '../types';

interface AIDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeckCreated: (newDeck: Deck) => void;
}

export const AIDeckModal: React.FC<AIDeckModalProps> = ({ isOpen, onClose, onDeckCreated }) => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(8);
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/generate-deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, count, difficulty }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate deck');
      }

      const generatedCards: Card[] = (data.cards || []).map((c: any, index: number) => ({
        id: `ai-card-${Date.now()}-${index}`,
        front: c.front,
        back: c.back,
        hint: c.hint || '',
        tags: c.tags || [topic.toLowerCase()],
        interval: 0,
        repetition: 0,
        easeFactor: 2.5,
        dueDate: Date.now(),
        state: 'new' as const,
      }));

      const colors = [
        'from-purple-500 to-indigo-600',
        'from-pink-500 to-rose-600',
        'from-cyan-500 to-blue-600',
        'from-emerald-500 to-teal-600',
        'from-amber-500 to-orange-600',
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newDeck: Deck = {
        id: `deck-ai-${Date.now()}`,
        title: data.title || topic,
        description: data.description || `AI generated flashcard deck for ${topic}`,
        category: data.category || 'General AI',
        color: randomColor,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        cards: generatedCards,
      };

      onDeckCreated(newDeck);
      onClose();
      setTopic('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong generating the deck.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">AI Flashcard Generator</h2>
            <p className="text-sm text-slate-400">Generate a custom study deck instantly with Gemini AI</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              What topic would you like to master?
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Quantum Computing, French Subjunctive, Organic Chemistry..."
              required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Number of Cards ({count})
              </label>
              <input
                type="range"
                min="5"
                max="20"
                step="1"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-medium shadow-lg shadow-purple-600/30 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Deck...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Deck</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
