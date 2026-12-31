// Themes and emojis. Theme colours live in css/app.css.
export const THEMES = [
  { id: 'classic', name: 'Classic' },
  { id: 'ocean', name: 'Ocean' },
  { id: 'sunrise', name: 'Sunrise' },
  { id: 'forest', name: 'Forest' },
  { id: 'midnight', name: 'Midnight' },
];

// Emojis by item id. An item without one here simply shows none.
export const EMOJI = {
  // daily taps
  workout: '💪', prayer: '🙏', scripture: '📖', meals: '🍽️', water: '💧', lights: '🌙',
  // meals
  meal0: '🍳', meal1: '🥗', meal2: '🍲',
  // extras
  supps: '💊', creatine: '🥤', walk: '🚶', 'long-walk': '🥾', snack: '🍎', psyllium: '🌾', night: '🌰', prep: '🧺',
  // workouts
  kettlebell: '🏋️', bike: '🚲', dumbbell: '💪',
  // seasons
  christmas: '🎄', ordinary: '🌿', lent: '💜', holyweek: '✝️', easter: '🌷', pentecost: '🔥', advent: '🕯️',
  // moments
  showedUp: '🌱', plantLeafy: '🌿', plantBloom: '🌷', fireworks: '🎆', weighIn: '⚖️', party: '🎉',
};

// One line is picked at random when something is ticked.
export const CHEERS = {
  workout: ['Strong start!', 'Your body says thank you.', 'That one counts.', 'Movement done. Nice!'],
  prayer: ['A lovely way to begin.', 'Time well spent.', 'Peace for the day ahead.'],
  scripture: ['Another page along.', 'Good words to carry today.', 'Steady reading. Well done.'],
  meals: ['Protein in. Well fed!', 'Good fuel.', 'That is a proper meal.'],
  water: ['Water goal reached!', 'Fully topped up!', 'Every glass done. Brilliant!'],
  lights: ['Sleep well.', 'Rest is part of the work.', 'Good night, well done today.'],
  any: ['Nice one!', 'Done and dusted.', 'One more thing looked after.', 'Little things add up.'],
};
