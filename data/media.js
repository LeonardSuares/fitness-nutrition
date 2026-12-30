// Looping form clips, matched to exercises by id (see `workouts` in seed.js).
// An exercise without an entry here simply shows no "Show me how" button.
// `note` says where the clip differs from the exercise.
// Clips are rendered from TalktoFit 3D Exercises (MIT): media/exercises/LICENSES.txt
export const MEDIA = {
  'kb-row': { clip: 'kettlebell-row', note: 'Shown with two bells. You hold one with both hands.' },
  'kb-swing': { clip: 'kettlebell-swing' },
  'kb-squat': { clip: 'kettlebell-goblet-squat' },
  'kb-curl': { clip: 'kettlebell-goblet-curl' },
  'kb-tri': { clip: 'dumbbell-seated-overhead-tricep-extension', note: 'Shown seated with a dumbbell. The arm movement is the same.' },
  'kb-pull': { clip: 'dumbbell-pullover', note: 'Shown on a bench with a dumbbell. On the floor, stop when your arms touch down.' },
  'kb-halo': { clip: 'kettlebell-halo' },
  'kb-push': { clip: 'push-up' },
  'bb-squat': { clip: 'barbell-squat' },
  'bb-bench': { clip: 'barbell-bench-press' },
  'bb-row': { clip: 'barbell-bent-over-row-overhand' },
  'bb-plank': { clip: 'front-plank-on-elbows' },
  'bike-ride': { clip: 'upright-stationary-bike' },
};
