import { IParsedChord } from './types.js';
import { CHORD_TYPE_MAP, NOTE_MAP } from './constants.js';

export function parseChordSymbol(symbol: string): IParsedChord {
  const upperSymbol = symbol.toUpperCase();

  if (upperSymbol === 'REST' || upperSymbol === '-') {
    return {
      note: 'C',
      chordType: 'Rest',
    };
  }

  const parts = upperSymbol.split('/');
  const chordPart = parts[0];
  const bassPart = parts[1];

  if (!chordPart || chordPart.length === 0) {
    throw new Error(`Invalid chord symbol: '${symbol}'`);
  }

  const root = chordPart[0];
  const remainder = chordPart.slice(1);

  if (!/^[A-G]$/.test(root)) {
    throw new Error(`Invalid root note '${root}' in chord symbol '${symbol}'. Valid notes: A-G`);
  }

  let note = normalizeNote(root, remainder);

  const chordType = mapChordType(remainder);

  const altBass = bassPart ? normalizeNote(bassPart[0], bassPart.slice(1)) : undefined;

  return {
    note,
    chordType,
    altBass,
  };
}

function normalizeNote(root: string, remainder: string): string {
  let note = root;

  const firstChar = remainder[0];

  if (firstChar === '#' || firstChar === '♯' || firstChar === 'S') {
    const sharpRoot = root + '#';
    if (sharpRoot === 'C#') note = 'CsDb';
    else if (sharpRoot === 'D#') note = 'DsEb';
    else if (sharpRoot === 'F#') note = 'FsGb';
    else if (sharpRoot === 'G#') note = 'GsAb';
    else if (sharpRoot === 'A#') note = 'AsBb';
  } else if (firstChar === 'B' || firstChar === '♭') {
    const flatRoot = root + 'b';
    if (flatRoot === 'Db') note = 'CsDb';
    else if (flatRoot === 'Eb') note = 'DsEb';
    else if (flatRoot === 'Gb') note = 'FsGb';
    else if (flatRoot === 'Ab') note = 'GsAb';
    else if (flatRoot === 'Bb') note = 'AsBb';
  } else {
    note = NOTE_MAP[root] || root;
  }

  return note;
}

function mapChordType(quality: string): string {
  const lowerQuality = quality.toLowerCase();

  if (!lowerQuality) {
    return 'Major';
  }

  const cleanQuality = lowerQuality.replace(/^[#♯b♭s]/, '');

  const chordType = CHORD_TYPE_MAP[cleanQuality];
  if (!chordType) {
    throw new Error(`Unknown chord quality '${quality}'`);
  }

  return chordType;
}
