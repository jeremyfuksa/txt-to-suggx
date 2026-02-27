import { describe, it, expect } from 'vitest';
import { parseMarkdown } from '../src/parser.js';

describe('parseMarkdown', () => {
  describe('metadata parsing', () => {
    it('should parse YAML front matter', () => {
      const content = `---
title: Test Song
tempo: 120
key: C
scale: Ionian
time: 4/4
instrument: Piano
---

## Intro
C [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.metadata.title).toBe('Test Song');
      expect(result.metadata.tempo).toBe(120);
      expect(result.metadata.key).toBe('C');
      expect(result.metadata.scale).toBe('Ionian');
      expect(result.metadata.time).toBe('4/4');
      expect(result.metadata.instrument).toBe('Piano');
    });

    it('should parse required fields only', () => {
      const content = `---
tempo: 100
key: G
---

## Verse
G [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.metadata.tempo).toBe(100);
      expect(result.metadata.key).toBe('G');
      expect(result.metadata.scale).toBeUndefined();
      expect(result.metadata.time).toBeUndefined();
      expect(result.metadata.instrument).toBeUndefined();
    });

    it('should throw on missing YAML front matter', () => {
      const content = '## Verse\nG [1 bar]';

      expect(() => parseMarkdown(content)).toThrow('missing YAML front matter');
    });

    it('should throw on invalid tempo', () => {
      const content = `---
tempo: 400
key: C
---

## Verse
C [1 bar]
`;

      expect(() => parseMarkdown(content)).toThrow('Invalid tempo');
    });

    it('should throw on invalid key', () => {
      const content = `---
tempo: 120
key: X
---

## Verse
C [1 bar]
`;

      expect(() => parseMarkdown(content)).toThrow('Invalid key');
    });

    it('should throw on invalid time signature', () => {
      const content = `---
tempo: 120
key: C
time: 4-4
---

## Verse
C [1 bar]
`;

      expect(() => parseMarkdown(content)).toThrow('Invalid time signature');
    });
  });

  describe('section parsing', () => {
    it('should parse section markers', () => {
      const content = `---
tempo: 120
key: C
---

## Verse 1
C [1 bar]

## Chorus
G [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.sections).toHaveLength(2);
      expect(result.sections[0].title).toBe('Verse 1');
      expect(result.sections[1].title).toBe('Chorus');
    });

    it('should handle sections without titles', () => {
      const content = `---
tempo: 120
key: C
---

##
C [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.sections[0].title).toBeUndefined();
    });
  });

  describe('chord line parsing', () => {
    it('should parse single chord', () => {
      const content = `---
tempo: 120
key: C
---

## Verse
C [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.sections[0].chords).toHaveLength(1);
      expect(result.sections[0].chords[0]).toEqual({
        symbol: 'C',
        bars: 1,
        isRest: false,
      });
    });

    it('should parse multiple chords with pipes', () => {
      const content = `---
tempo: 120
key: C
---

## Verse
C [1 bar] | G [1 bar] | Am [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.sections[0].chords).toHaveLength(3);
      expect(result.sections[0].chords[0].symbol).toBe('C');
      expect(result.sections[0].chords[1].symbol).toBe('G');
      expect(result.sections[0].chords[2].symbol).toBe('Am');
    });

    it('should parse fractional bars', () => {
      const content = `---
tempo: 120
key: C
---

## Verse
C [0.5 bars] | G [0.25 bars]
`;

      const result = parseMarkdown(content);

      expect(result.sections[0].chords[0].bars).toBe(0.5);
      expect(result.sections[0].chords[1].bars).toBe(0.25);
    });

    it('should throw on invalid chord format', () => {
      const content = `---
tempo: 120
key: C
---

## Verse
C
`;

      expect(() => parseMarkdown(content)).toThrow('Invalid chord entry');
    });
  });

  describe('comments and blanks', () => {
    it('should ignore comment lines', () => {
      const content = `---
tempo: 120
key: C
---

// This is a comment
C [1 bar]
`;

      const result = parseMarkdown(content);

      expect(result.sections[0].chords).toHaveLength(1);
    });

    it('should ignore blank lines', () => {
      const content = `---
tempo: 120
key: C
---

## Verse

C [1 bar]

`;

      const result = parseMarkdown(content);

      expect(result.sections[0].chords).toHaveLength(1);
    });
  });
});
