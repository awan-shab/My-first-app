import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Edit2, Save, X, Sparkles, Tag } from 'lucide-react';
import { Deck, Card } from '../types';

interface DeckEditorProps {
  deck: Deck;
  onBack: () => void;
  onUpdateDeck: (updatedDeck: Deck) => void;
}

export const DeckEditor: React.FC<DeckEditorProps> = ({ deck, onBack, onUpdateDeck }) => {
  const [title, setTitle] = useState(deck.title);
  const [description, setDescription] = useState(deck.description);
  const [category, setCategory] = useState(deck.category);
  const [cards, setCards] = useState<Card[]>(deck.cards);

  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [frontInput, setFrontInput] = useState('');
  const [backInput, setBackInput] = useState('');
  const [hintInput, setHintInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleSaveDeckInfo = () => {
    const updated: Deck = {
      ...deck,
      title,
      description,
      category,
      updatedAt: Date.now(),
    };
    onUpdateDeck(updated);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontInput.trim() || !backInput.trim()) return;

    const newCard: Card = {
      id: `card-${Date.now()}`,
      front: frontInput.trim(),
      back: backInput.trim(),
      hint: hintInput.trim() || undefined,
      tags: tagInput ? tagInput.split(',').map((t) => t.trim()).filter(Boolean) : [],
      interval: 0,
      repetition: 0,
      easeFactor: 2.5,
      dueDate: Date.now(),
      state: 'new',
    };

    const updatedCards = [...cards, newCard];
    setCards(updatedCards);
    const updatedDeck: Deck = { ...deck, cards: updatedCards, updatedAt: Date.now() };
    onUpdateDeck(updatedDeck);

    setFrontInput('');
    setBackInput('');
    setHintInput('');
    setTagInput('');
    setIsAddingNew(false);
  };

  const handleDeleteCard = (cardId: string) => {
    const updatedCards = cards.filter((c) => c.id !== cardId);
    setCards(updatedCards);
    const updatedDeck: Deck = { ...deck, cards: updatedCards, updatedAt: Date.now() };
    onUpdateDeck(updatedDeck);
  };

  const handleStartEdit = (card: Card) => {
    setEditingCardId(card.id);
    setFrontInput(card.front);
    setBackInput(card.back);
    setHintInput(card.hint || '');
    setTagInput(card.tags ? card.tags.join(', ') : '');
  };

  const handleSaveEdit = (cardId: string) => {
    const updatedCards = cards.map((c) =>
      c.id === cardId
        ? {
            ...c,
            front: frontInput.trim(),
            back: backInput.trim(),
            hint: hintInput.trim() || undefined,
            tags: tagInput ? tagInput.split(',').map((t) => t.trim()).filter(Boolean) : [],
          }
        : c
    );
    setCards(updatedCards);
    const updatedDeck: Deck = { ...deck, cards: updatedCards, updatedAt: Date.now() };
    onUpdateDeck(updatedDeck);
    setEditingCardId(null);
    setFrontInput('');
    setBackInput('');
    setHintInput('');
    setTagInput('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-400 hover:text-white px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Decks</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsAddingNew(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Card</span>
          </button>
        </div>
      </div>

      {/* Deck Metadata Editor */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 mb-8 shadow-xl">
        <h2 className="text-xl font-bold mb-4">Edit Deck Settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Deck Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSaveDeckInfo}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onBlur={handleSaveDeckInfo}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSaveDeckInfo}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Add New Card Form Modal / Box */}
      {isAddingNew && (
        <div className="bg-slate-900 border-2 border-indigo-500/50 rounded-3xl p-6 mb-8 shadow-2xl animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-indigo-300">Create New Flashcard</h3>
            <button onClick={() => setIsAddingNew(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleAddCard} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Front (Question / Prompt)</label>
                <textarea
                  rows={3}
                  value={frontInput}
                  onChange={(e) => setFrontInput(e.target.value)}
                  placeholder="Enter question..."
                  required
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Back (Answer / Explanation)</label>
                <textarea
                  rows={3}
                  value={backInput}
                  onChange={(e) => setBackInput(e.target.value)}
                  placeholder="Enter detailed answer..."
                  required
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Hint (Optional)</label>
                <input
                  type="text"
                  value={hintInput}
                  onChange={(e) => setHintInput(e.target.value)}
                  placeholder="Memory hint or mnemonic..."
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Tags (Comma separated)</label>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="e.g. javascript, advanced"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-medium hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg"
              >
                Add Card
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cards List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold mb-4">Deck Cards ({cards.length})</h3>
        {cards.length === 0 ? (
          <div className="text-center py-12 bg-slate-900 rounded-3xl border border-slate-800 text-slate-400">
            No cards in this deck yet. Click "Add New Card" above.
          </div>
        ) : (
          cards.map((card, idx) => (
            <div key={card.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              {editingCardId === card.id ? (
                <div className="w-full space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <textarea
                      rows={2}
                      value={frontInput}
                      onChange={(e) => setFrontInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    />
                    <textarea
                      rows={2}
                      value={backInput}
                      onChange={(e) => setBackInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleSaveEdit(card.id)}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center space-x-1"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => setEditingCardId(null)}
                      className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-indigo-400 font-bold">
                        Card #{idx + 1}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        card.state === 'mastered'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : card.state === 'review'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {card.state.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500 font-semibold block text-xs">FRONT</span>
                        <p className="text-white font-medium">{card.front}</p>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block text-xs">BACK</span>
                        <p className="text-slate-300">{card.back}</p>
                      </div>
                    </div>
                    {card.tags && card.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {card.tags.map((t) => (
                          <span key={t} className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 flex items-center space-x-1">
                            <Tag className="w-3 h-3" />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 self-end md:self-center">
                    <button
                      onClick={() => handleStartEdit(card)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
                      title="Edit Card"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      className="p-2 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 rounded-xl transition-colors"
                      title="Delete Card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
