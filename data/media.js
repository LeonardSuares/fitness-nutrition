// Looping form clips, matched to exercises by id (see `workouts` in seed.js).
// An exercise without an entry here simply shows no "Show me how" button.
// `note` says where the clip differs from the exercise.
// Clips are rendered from TalktoFit 3D Exercises (MIT): media/exercises/LICENSES.txt
export const MEDIA = {
  'kb-row': { clip: 'kettlebell-row', note: 'Shown with two bells. You hold one with both hands.' },
  'kb-swing': { clip: 'kettlebell-swing' },
  'kb-squat': { clip: 'kettlebell-goblet-squat', note: 'Shown without a bench. Put yours behind you and go no lower than the seat.' },
  'kb-curl': { clip: 'kettlebell-goblet-curl' },
  'kb-tri': { clip: 'dumbbell-seated-overhead-tricep-extension', note: 'Shown seated with a dumbbell. The arm movement is the same.' },
  'kb-pull': { clip: 'dumbbell-pullover', note: 'Shown on a bench with a dumbbell. On the floor, stop when your arms touch down.' },
  'kb-halo': { clip: 'kettlebell-halo' },
  'kb-push': { clip: 'push-up' },
  'db-curl': { clip: 'dumbbell-curl' },
  'db-lateral': { clip: 'dumbbell-lateral-raise' },
  'db-squat': { clip: 'bodyweight-box-squat', note: 'Shown with a box and no weight. Your bench does the same job.' },
  'bike-ride': { clip: 'upright-stationary-bike' },
};
