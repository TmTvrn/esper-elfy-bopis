// The one scale everything is tuned to, device and music alike: D, pentatonic, with a lifted fourth as the alien color.
const ROOT = 293.66, // D4
  STEPS = [0, 2, 4, 7, 9]

/** The frequency `s` semitones above D4. */
export const semi = s => ROOT * 2 ** (s / 12)
/** The pentatonic note: degree 0 is D, 5 is the D above. */
export const note = (degree, octave = 0) => semi(STEPS[((degree % 5) + 5) % 5] + 12 * (Math.floor(degree / 5) + octave))
/** G sharp against D: used sparingly, where something should sound odd. */
export const LIFTED = 6

// Chords of D Lydian, in semitones from D4, with the root the bass takes.
export const CHORDS = {
  home: {root: 0, tones: [0, 4, 7, 11, 14]}, // Dmaj9
  lift: {root: 2, tones: [2, 6, 9, 14]}, // E over D: the lifted fourth
  soft: {root: -3, tones: [-3, 0, 4, 7]}, // Bm7
  far: {root: 4, tones: [4, 7, 11, 14]}, // F#m7
  wide: {root: -5, tones: [-5, -1, 2, 4]}, // A6
}
