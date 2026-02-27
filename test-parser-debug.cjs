#!/usr/bin/env node

const fs = require('node:fs');
const parser = require('./dist/index.js');
const parseMarkdown = Object.values(parser).find(m => m.name === 'parseMarkdown');

const testContent = `---
title: Test Song
tempo: 120
key: C
---

## Verse 1
C [1 bar]

## Chorus
G [1 bar]
`;

try {
  const result = parseMarkdown(testContent);
  console.log('Number of sections:', result.sections.length);
  console.log('Section titles:', result.sections.map(s => s.title));
  console.log('Chords per section:', result.sections.map(s => s.chords.length));
} catch(e) {
  console.error('Error:', e.message);
  console.error('Stack:', e.stack);
}
