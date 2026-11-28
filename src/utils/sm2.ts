import { Card, ReviewRating, CardState } from '../types';

export function calculateSM2(card: Card, rating: ReviewRating): {
  interval: number;
  repetition: number;
  easeFactor: number;
  dueDate: number;
  state: CardState;
  lastReviewed: number;
} {
  // Map rating to SM-2 quality (0 - 5)
  // Again = 1, Hard = 3, Good = 4, Easy = 5
  let quality = 4;
  switch (rating) {
    case 'again':
      quality = 1;
      break;
    case 'hard':
      quality = 3;
      break;
    case 'good':
      quality = 4;
      break;
    case 'easy':
      quality = 5;
      break;
  }

  let { interval, repetition, easeFactor } = card;
  const now = Date.now();

  if (quality >= 3) {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetition += 1;
  } else {
    repetition = 0;
    interval = 1;
  }

  // Update Ease Factor
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  const dueDate = now + interval * 24 * 60 * 60 * 1000;

  // Determine state
  let state: CardState = 'learning';
  if (interval >= 21) {
    state = 'mastered';
  } else if (repetition > 0) {
    state = 'review';
  } else if (quality < 3) {
    state = 'learning';
  } else {
    state = 'new';
  }

  return {
    interval,
    repetition,
    easeFactor: Number(easeFactor.toFixed(2)),
    dueDate,
    state,
    lastReviewed: now,
  };
}

export function isCardDue(card: Card): boolean {
  return card.dueDate <= Date.now();
}
