import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Volume2, RotateCw, CheckCircle2, Award, Clock, Flame, Sparkles, HelpCircle } from 'lucide-react';
import { Deck, Card, ReviewRating } from '../types';
import { calculateSM2, isCardDue } from '../utils/sm2';

interface StudySessionProps {
  deck: Deck;
  onBack: () => void;
  onCompleteSession: (updatedDeck: Deck, reviewedCount: number) => void;
}

export const StudySession: React.FC<StudySessionProps> = ({ deck, onBack, onCompleteSession }) => {
  // Filter due cards, or all cards if none due
  const dueCards = deck.cards.filter(isCardDue);
  const cardsToStudy = dueCards.length > 0 ? dueCards : [...deck.cards];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionCards, setSessionCards] = useState<Card[]>(cardsToStudy);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [ratingsBreakdown, setRatingsBreakdown] = useState({ again: 0, hard: 0, good: 0, easy: 0 });
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());

  const currentCard = sessionCards[currentIndex];

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRate = useCallback(
    (rating: ReviewRating) => {
      if (!currentCard) return;

      // Update ratings breakdown
      setRatingsBreakdown((prev) => ({ ...prev, [rating]: prev[rating] + 1 }));
      setReviewedCount((prev) => prev + 1);

      // Calculate new SM-2 values
      const sm2Result = calculateSM2(currentCard, rating);
      const updatedCard: Card = {
        ...currentCard,
        ...sm2Result,
      };

      // Update deck cards in state
      const updatedDeckCards = deck.cards.map((c) => (c.id === updatedCard.id ? updatedCard : c));
      const updatedDeck: Deck = {
        ...deck,
        cards: updatedDeckCards,
        updatedAt: Date.now(),
      };

      // If 'again', push to back of queue to review again in same session
      let nextSessionCards = [...sessionCards];
      if (rating === 'again') {
        nextSessionCards.push(updatedCard);
      }
      setSessionCards(nextSessionCards);

      // Move to next card
      if (currentIndex + 1 >= nextSessionCards.length) {
        setIsFinished(true);
        onCompleteSession(updatedDeck, reviewedCount + 1);
      } else {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
        setShowHint(false);
      }
    },
    [currentCard, deck, sessionCards, currentIndex, reviewedCount, onCompleteSession]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (isFlipped) {
        if (e.key === '1' || e.key.toLowerCase() === 'a') {
          handleRate('again');
        } else if (e.key === '2' || e.key.toLowerCase() === 'h') {
          handleRate('hard');
        } else if (e.key === '3' || e.key.toLowerCase() === 'g') {
          handleRate('good');
        } else if (e.key === '4' || e.key.toLowerCase() === 'e') {
          handleRate('easy');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, isFinished, handleRate]);

  if (isFinished || !currentCard) {
    const totalTimeMinutes = Math.max(1, Math.round((Date.now() - startTime) / 60000));
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-white animate-fadeIn">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30">
            <Award className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-extrabold mb-2">Session Complete!</h2>
          <p className="text-slate-400 mb-8">Great job keeping your spaced repetition schedule on track.</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <div className="text-2xl font-black text-indigo-400 mb-1">{reviewedCount}</div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Reviewed</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <div className="text-2xl font-black text-emerald-400 mb-1">{totalTimeMinutes}m</div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Time Spent</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
              <div className="text-2xl font-black text-amber-400 mb-1">
                {Math.round(((ratingsBreakdown.good + ratingsBreakdown.easy) / Math.max(1, reviewedCount)) * 100)}%
              </div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Accuracy</div>
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={onBack}
              className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/30 transition-all transform hover:scale-105"
            >
              Return to Decks
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round((currentIndex / sessionCards.length) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-white">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-400 hover:text-white px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Study</span>
        </button>

        <div className="text-sm font-semibold text-slate-400">
          Card <span className="text-white font-bold">{currentIndex + 1}</span> of <span className="text-white font-bold">{sessionCards.length}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden mb-8 border border-slate-800">
        <div
          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Flashcard 3D Interactive Card */}
      <div
        onClick={() => setIsFlipped((prev) => !prev)}
        className="relative min-h-[360px] md:min-h-[420px] bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-8 md:p-12 shadow-2xl cursor-pointer flex flex-col justify-between transition-all group select-none"
      >
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-slate-800 text-indigo-400 text-xs font-semibold">
            {deck.title}
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                speakText(isFlipped ? currentCard.back : currentCard.front);
              }}
              title="Pronounce"
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <Volume2 className="w-5 h-5" />
            </button>
            <div className="text-slate-500 text-xs flex items-center space-x-1">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Click to flip</span>
            </div>
          </div>
        </div>

        <div className="my-auto py-8 text-center">
          {!isFlipped ? (
            <div>
              <span className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-3 block">Question</span>
              <h2 className="text-2xl md:text-3xl font-bold text-white leading-relaxed">
                {currentCard.front}
              </h2>
              {currentCard.hint && !showHint && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint(true);
                  }}
                  className="mt-6 inline-flex items-center space-x-1.5 text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/20"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Show Hint</span>
                </button>
              )}
              {showHint && currentCard.hint && (
                <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-200 text-sm max-w-md mx-auto">
                  💡 Hint: {currentCard.hint}
                </div>
              )}
            </div>
          ) : (
            <div className="animate-fadeIn">
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-3 block">Answer</span>
              <p className="text-xl md:text-2xl text-slate-200 leading-relaxed whitespace-pre-wrap">
                {currentCard.back}
              </p>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-slate-500 font-medium">
          Shortcut: Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">Space</kbd> to flip
        </div>
      </div>

      {/* Rating Buttons */}
      {isFlipped ? (
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeIn">
          <button
            onClick={() => handleRate('again')}
            className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 flex flex-col items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            <span className="text-base font-bold mb-1">Again</span>
            <span className="text-xs text-rose-400/80">&lt; 10m (Press 1)</span>
          </button>

          <button
            onClick={() => handleRate('hard')}
            className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-300 flex flex-col items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            <span className="text-base font-bold mb-1">Hard</span>
            <span className="text-xs text-amber-400/80">1 day (Press 2)</span>
          </button>

          <button
            onClick={() => handleRate('good')}
            className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 text-indigo-300 flex flex-col items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            <span className="text-base font-bold mb-1">Good</span>
            <span className="text-xs text-indigo-400/80">6 days (Press 3)</span>
          </button>

          <button
            onClick={() => handleRate('easy')}
            className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-300 flex flex-col items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg"
          >
            <span className="text-base font-bold mb-1">Easy</span>
            <span className="text-xs text-emerald-400/80">12 days (Press 4)</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 text-center">
          <button
            onClick={() => setIsFlipped(true)}
            className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-xl shadow-indigo-600/30 transition-all transform hover:scale-105"
          >
            Show Answer
          </button>
        </div>
      )}
    </div>
  );
};
