import React, { useState, useEffect } from 'react';
import { Deck, UserStats } from './types';
import { getStoredDecks, saveDecks, getStoredStats, saveStats } from './utils/storage';
import { Navbar } from './components/Navbar';
import { DeckList } from './components/DeckList';
import { DeckEditor } from './components/DeckEditor';
import { StudySession } from './components/StudySession';
import { Analytics } from './components/Analytics';
import { AIDeckModal } from './components/AIDeckModal';
import { isCardDue } from './utils/sm2';

export default function App() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [stats, setStats] = useState<UserStats>({
    streak: 1,
    lastStudyDate: new Date().toISOString().split('T')[0],
    totalCardsReviewedToday: 0,
    totalTimeSpentSeconds: 0,
  });

  const [activeTab, setActiveTab] = useState<'decks' | 'analytics'>('decks');
  const [currentView, setCurrentView] = useState<'list' | 'study' | 'edit'>('list');
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  useEffect(() => {
    const loadedDecks = getStoredDecks();
    setDecks(loadedDecks);
    const loadedStats = getStoredStats();
    setStats(loadedStats);
  }, []);

  const handleUpdateDecks = (newDecks: Deck[]) => {
    setDecks(newDecks);
    saveDecks(newDecks);
  };

  const handleCreateManualDeck = () => {
    const newDeck: Deck = {
      id: `deck-${Date.now()}`,
      title: 'New Study Deck',
      description: 'Add custom flashcards to this deck.',
      category: 'General',
      color: 'from-indigo-500 to-purple-600',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      cards: [],
    };
    const updated = [newDeck, ...decks];
    handleUpdateDecks(updated);
    setSelectedDeckId(newDeck.id);
    setCurrentView('edit');
  };

  const handleDeckCreatedFromAI = (newDeck: Deck) => {
    const updated = [newDeck, ...decks];
    handleUpdateDecks(updated);
  };

  const handleDeleteDeck = (deckId: string) => {
    if (window.confirm('Are you sure you want to delete this deck?')) {
      const updated = decks.filter((d) => d.id !== deckId);
      handleUpdateDecks(updated);
    }
  };

  const handleExportDeck = (deck: Deck) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(deck, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${deck.title.toLowerCase().replace(/\s+/g, '-')}-deck.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCompleteSession = (updatedDeck: Deck, reviewedCount: number) => {
    const updatedDecks = decks.map((d) => (d.id === updatedDeck.id ? updatedDeck : d));
    handleUpdateDecks(updatedDecks);

    // Update stats
    const today = new Date().toISOString().split('T')[0];
    const newStats: UserStats = {
      ...stats,
      totalCardsReviewedToday: stats.totalCardsReviewedToday + reviewedCount,
      lastStudyDate: today,
    };
    setStats(newStats);
    saveStats(newStats);
  };

  const selectedDeck = decks.find((d) => d.id === selectedDeckId);
  const totalDueCards = decks.reduce(
    (acc, deck) => acc + deck.cards.filter(isCardDue).length,
    0
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setCurrentView('list');
        }}
        streak={stats.streak}
        totalDue={totalDueCards}
        onNewDeck={handleCreateManualDeck}
        onAiGenerator={() => setIsAiModalOpen(true)}
      />

      <main className="flex-1">
        {currentView === 'list' && activeTab === 'decks' && (
          <DeckList
            decks={decks}
            onSelectDeckToStudy={(deckId) => {
              setSelectedDeckId(deckId);
              setCurrentView('study');
            }}
            onSelectDeckToEdit={(deckId) => {
              setSelectedDeckId(deckId);
              setCurrentView('edit');
            }}
            onDeleteDeck={handleDeleteDeck}
            onExportDeck={handleExportDeck}
            onNewDeck={handleCreateManualDeck}
            onOpenAiGenerator={() => setIsAiModalOpen(true)}
          />
        )}

        {currentView === 'list' && activeTab === 'analytics' && (
          <Analytics decks={decks} stats={stats} />
        )}

        {currentView === 'study' && selectedDeck && (
          <StudySession
            deck={selectedDeck}
            onBack={() => setCurrentView('list')}
            onCompleteSession={handleCompleteSession}
          />
        )}

        {currentView === 'edit' && selectedDeck && (
          <DeckEditor
            deck={selectedDeck}
            onBack={() => setCurrentView('list')}
            onUpdateDeck={(updated) => {
              const updatedDecks = decks.map((d) => (d.id === updated.id ? updated : d));
              handleUpdateDecks(updatedDecks);
            }}
          />
        )}
      </main>

      <AIDeckModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onDeckCreated={handleDeckCreatedFromAI}
      />
    </div>
  );
}
