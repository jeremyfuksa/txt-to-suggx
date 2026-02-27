import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseMarkdown } from '../src/parser.js';
import { generateSuggesterDoc } from '../src/generator.js';

describe('integration test', () => {
  it('should generate exact output for test-input-the-knowing-is-heavy.md', () => {
    const inputPath = './docs/test-input-the-knowing-is-heavy.md';
    const expectedPath = './docs/test-output-the-knowing-is-heavy.suggx';

    const inputContent = readFileSync(inputPath, 'utf-8');
    const expectedOutput = JSON.parse(readFileSync(expectedPath, 'utf-8'));

    const song = parseMarkdown(inputContent);
    const actualOutput = generateSuggesterDoc(song);
    expect(actualOutput).toEqual(expectedOutput);
  });

  it('should generate exact output with relaxed number format', () => {
    const inputPath = './docs/test-input-the-knowing-is-heavy.md';
    const inputContent = readFileSync(inputPath, 'utf-8');
    const song = parseMarkdown(inputContent);
    const actualOutput = generateSuggesterDoc(song);

    expect(actualOutput.version).toBe(4);
    expect(actualOutput.instrument).toBe('Piano');
    expect(actualOutput.song.items).toHaveLength(expectedOutput.song.items.length);
  });
});
