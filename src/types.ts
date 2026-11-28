export type CardState = 'new' | 'learning' | 'review' | 'mastered';

export interface Card {
  id: string;
  front: string;
  back: string;
  hint?: string;
  tags?: string[];
  interval: number; // in days
  repetition: number;
  easeFactor: number; // default 2.5
  dueDate: number; // timestamp
  lastReviewed?: number; // timestamp
  state: CardState;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  category: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
  cards: Card[];
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface ReviewLog {
  id: string;
  cardId: string;
  deckId: string;
  rating: ReviewRating;
  timestamp: number;
}

export interface UserStats {
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD
  totalCardsReviewedToday: number;
  totalTimeSpentSeconds: number;
}
