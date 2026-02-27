import { DURATION_MAP, TIME_SIGNATURE_BEATS } from './constants.js';

const DURATION_VALUES = Object.keys(DURATION_MAP).map(Number).sort((a, b) => a - b);

export function calculateDuration(bars: number, timeSig: string): string {
  const beatsPerBar = TIME_SIGNATURE_BEATS[timeSig] || 4;
  const denominator = parseInt(timeSig.split('/')[1], 10);

  const quarterNotes = bars * beatsPerBar * (4 / denominator);

  const durationType = mapToStandardDuration(quarterNotes);

  return durationType;
}

function mapToStandardDuration(quarterNotes: number): string {
  const exactMatch = DURATION_MAP[quarterNotes];
  if (exactMatch) {
    return exactMatch;
  }

  const nearest = findNearestDuration(quarterNotes);
  if (nearest !== quarterNotes) {
    console.warn(`Warning: Duration of ${quarterNotes} quarter notes has no exact Suggester duration equivalent. Using ${nearest} (${DURATION_MAP[nearest]}).`);
  }

  return DURATION_MAP[nearest];
}

function findNearestDuration(quarterNotes: number): number {
  let nearest = DURATION_VALUES[0];
  let minDiff = Math.abs(quarterNotes - nearest);

  for (let i = 1; i < DURATION_VALUES.length; i++) {
    const diff = Math.abs(quarterNotes - DURATION_VALUES[i]);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = DURATION_VALUES[i];
    }
  }

  return nearest;
}
