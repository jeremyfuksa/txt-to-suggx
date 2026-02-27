import { describe, it, expect } from 'vitest';
import { parseChordSymbol } from '../src/chord-parser.js';

describe('parseChordSymbol', () => {
  describe('triads', () => {
    it('should parse major triads', () => {
      const result = parseChordSymbol('C');
      expect(result).toEqual({ note: 'C', chordType: 'Major' });
    });

    it('should parse minor triads', () => {
      const result = parseChordSymbol('Cm');
      expect(result).toEqual({ note: 'C', chordType: 'Minor' });
    });

    it('should parse diminished triads', () => {
      const result = parseChordSymbol('Cdim');
      expect(result).toEqual({ note: 'C', chordType: 'Diminished' });
    });

    it('should parse augmented triads', () => {
      const result = parseChordSymbol('Caug');
      expect(result).toEqual({ note: 'C', chordType: 'Augmented' });
    });

    it('should parse sus2', () => {
      const result = parseChordSymbol('Csus2');
      expect(result).toEqual({ note: 'C', chordType: 'Sus2' });
    });

    it('should parse sus4', () => {
      const result = parseChordSymbol('Csus4');
      expect(result).toEqual({ note: 'C', chordType: 'Sus4' });
    });

    it('should parse power chords', () => {
      const result = parseChordSymbol('C5');
      expect(result).toEqual({ note: 'C', chordType: 'Fifth' });
    });
  });

  describe('seventh chords', () => {
    it('should parse dominant 7th', () => {
      const result = parseChordSymbol('C7');
      expect(result).toEqual({ note: 'C', chordType: 'Seventh' });
    });

    it('should parse major 7th', () => {
      const result = parseChordSymbol('Cmaj7');
      expect(result).toEqual({ note: 'C', chordType: 'Major7' });
    });

    it('should parse minor 7th', () => {
      const result = parseChordSymbol('Cm7');
      expect(result).toEqual({ note: 'C', chordType: 'Minor7' });
    });

    it('should parse diminished 7th', () => {
      const result = parseChordSymbol('Cdim7');
      expect(result).toEqual({ note: 'C', chordType: 'Diminished7' });
    });

    it('should parse augmented 7th', () => {
      const result = parseChordSymbol('Caug7');
      expect(result).toEqual({ note: 'C', chordType: 'Augmented7' });
    });

    it('should parse half-diminished 7th', () => {
      const result = parseChordSymbol('Cm7b5');
      expect(result).toEqual({ note: 'C', chordType: 'HalfDiminished7' });
    });
  });

  describe('slash chords', () => {
    it('should parse slash chords', () => {
      const result = parseChordSymbol('C/D');
      expect(result).toEqual({
        note: 'C',
        chordType: 'Major',
        altBass: 'D',
      });
    });

    it('should parse slash chords with complex chords', () => {
      const result = parseChordSymbol('Cmaj7/G');
      expect(result).toEqual({
        note: 'C',
        chordType: 'Major7',
        altBass: 'G',
      });
    });
  });

  describe('accidentals', () => {
    it('should parse sharp notes', () => {
      const result = parseChordSymbol('C#');
      expect(result).toEqual({ note: 'CsDb', chordType: 'Major' });
    });

    it('should parse flat notes', () => {
      const result = parseChordSymbol('Db');
      expect(result).toEqual({ note: 'CsDb', chordType: 'Major' });
    });
  });

  describe('rests', () => {
    it('should parse REST', () => {
      const result = parseChordSymbol('REST');
      expect(result).toEqual({ note: 'C', chordType: 'Rest' });
    });

    it('should parse rest', () => {
      const result = parseChordSymbol('rest');
      expect(result).toEqual({ note: 'C', chordType: 'Rest' });
    });

    it('should parse -', () => {
      const result = parseChordSymbol('-');
      expect(result).toEqual({ note: 'C', chordType: 'Rest' });
    });
  });

  describe('all notes', () => {
    const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

    notes.forEach((note) => {
      it(`should parse ${note}`, () => {
        const result = parseChordSymbol(note);
        expect(result.note).toBe(note);
      });
    });
  });

  describe('errors', () => {
    it('should throw on invalid root note', () => {
      expect(() => parseChordSymbol('X')).toThrow('Invalid root note');
    });

    it('should throw on unknown chord type', () => {
      expect(() => parseChordSymbol('Cinvalid')).toThrow('Unknown chord quality');
    });
  });
});
