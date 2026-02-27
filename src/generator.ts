import { ISong, ISuggesterDocument, IScaleMarker, ISectionMarker, IChordEvent, IParsedChord } from './types.js';
import { parseChordSymbol } from './chord-parser.js';
import { calculateDuration } from './duration.js';
import { SCALE_MAP, NOTE_MAP, INSTRUMENT_MAP } from './constants.js';

export function generateSuggesterDoc(song: ISong): ISuggesterDocument {
  const scaleMarker = generateScaleMarker(song.metadata);
  const items: (IScaleMarker | ISectionMarker | IChordEvent)[] = [scaleMarker];

  for (const section of song.sections) {
    if (section.title) {
      items.push(generateSectionMarker(section.title));
    }

    for (const chord of section.chords) {
      items.push(generateChordEvent(chord, song.metadata));
    }
  }

  return {
    version: 4,
    song: {
      items: items as any[],
    },
    instrument: normalizeInstrument(song.metadata.instrument),
    defaultArpeggiation: {},
    defaultHumanization: {
      timing: 0.0,
      velocity: 0.0,
    },
    looping: false,
    instrumentSound: true,
    metronomeSound: false,
    synthEffects: {
      reverbAmount: 0.1,
      delayAmount: 0.0,
      delayFeedback: 0.5,
      delayDuration: 'DottedQuarterNote',
    },
  };
}

function generateScaleMarker(metadata: ISong['metadata']): IScaleMarker {
  const normalizedKey = normalizeNote(metadata.key);
  const normalizedScale = normalizeScale(metadata.scale, metadata.key);

  return {
    type: 'scaleMarker',
    scale: {
      noteEx: normalizedKey,
      type: normalizedScale,
    },
  };
}

function generateSectionMarker(title: string): ISectionMarker {
  return {
    type: 'sectionMarker',
    title: title || undefined,
  };
}

function generateChordEvent(chord: ISong['sections'][0]['chords'][0], metadata: ISong['metadata']): IChordEvent {
  const parsedChord = parseChordSymbol(chord.symbol);
  const timeSig = metadata.time || '4/4';
  const duration = calculateDuration(chord.bars, timeSig);

  const chordEvent: IChordEvent = {
    type: 'chordEvent',
    chord: {
      note: parsedChord.note,
      chordType: parsedChord.chordType,
    },
    duration,
  };

  if (parsedChord.altBass) {
    chordEvent.chord.altBass = parsedChord.altBass;
  }

  return chordEvent;
}

function normalizeNote(key: string): string {
  const upperKey = key.toUpperCase();

  if (NOTE_MAP[upperKey]) {
    return NOTE_MAP[upperKey];
  }

  return upperKey;
}

function normalizeScale(scale: string | undefined, key: string): string {
  if (!scale) {
    return autoDetectScale(key);
  }

  const lowerScale = scale.toLowerCase();
  const normalized = SCALE_MAP[lowerScale];

  if (!normalized) {
    throw new Error(`Unknown scale type: '${scale}'`);
  }

  return normalized;
}

function autoDetectScale(key: string): string {
  const upperKey = key.toUpperCase();

  if (upperKey.endsWith('M') || upperKey.endsWith('MIN')) {
    return 'Aeolian';
  }

  return 'Ionian';
}

function normalizeInstrument(instrument: string | undefined): string {
  if (!instrument) {
    return 'Piano';
  }

  const lowerInstrument = instrument.toLowerCase();
  const normalized = INSTRUMENT_MAP[lowerInstrument];

  if (!normalized) {
    throw new Error(`Unknown instrument: '${instrument}'`);
  }

  return normalized;
}
