import * as yaml from 'js-yaml';
import { IMetadata, ISong, ISection } from './types.js';

export function parseMarkdown(content: string): ISong {
  const { metadata, body } = parseFrontMatter(content);
  const sections = parseBody(body, metadata);

  return {
    metadata,
    sections,
  };
}

function parseFrontMatter(content: string): { metadata: IMetadata; body: string } {
  const frontMatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontMatterRegex);

  if (!match) {
    throw new Error('Invalid markdown: missing YAML front matter');
  }

  const yamlContent = match[1];
  const bodyContent = match[2];

  const metadata = yaml.load(yamlContent) as IMetadata;

  validateMetadata(metadata);

  return {
    metadata,
    body: bodyContent,
  };
}

function validateMetadata(metadata: IMetadata): void {
  if (typeof metadata.tempo !== 'number' || metadata.tempo < 20 || metadata.tempo > 300) {
    throw new Error(`Invalid tempo: ${metadata.tempo}. Must be between 20 and 300.`);
  }

  if (!metadata.key || !/^[A-G][#b]?(m|min)?$/i.test(metadata.key)) {
    throw new Error(`Invalid key: ${metadata.key}. Must be a valid note name.`);
  }

  if (metadata.time && !/^\d+\/\d+$/.test(metadata.time)) {
    throw new Error(`Invalid time signature: ${metadata.time}. Must be in format "X/Y".`);
  }
}

function parseBody(body: string, metadata: IMetadata): ISection[] {
  const lines = body.split('\n');
  const sections: ISection[] = [];
  let currentSection: ISection = { chords: [] };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      continue;
    }

    if (line.startsWith('//')) {
      continue;
    }

    if (line.startsWith('##')) {
      if (currentSection.chords.length > 0) {
        sections.push(currentSection);
      }
      const title = line.slice(2).trim();
      currentSection = { title: title || undefined, chords: [] };
      continue;
    }

    if (line.includes('|')) {
      const chords = parseChordLine(line, i + 1);
      currentSection.chords.push(...chords);
    }
  }

  if (currentSection.chords.length > 0) {
    sections.push(currentSection);
  }

  return sections;
}

function parseChordLine(line: string, lineNumber: number) {
  const parts = line.split('|');
  const chords = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const chordMatch = trimmed.match(/^([A-Za-z0-9#°ø\/-]+)\s*\[\s*(\d+\.?\d*)\s*bars?\s*\]$/);

    if (!chordMatch) {
      throw new Error(`Line ${lineNumber}: Invalid chord entry '${trimmed}'. Expected format: 'Chord [X bars]'`);
    }

    const symbol = chordMatch[1];
    const bars = parseFloat(chordMatch[2]);

    chords.push({
      symbol,
      bars,
      isRest: symbol.toUpperCase() === 'REST' || symbol === '-',
      lineNumber,
    });
  }

  return chords;
}
