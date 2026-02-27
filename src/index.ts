import { Command } from 'commander';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseMarkdown } from './parser.js';
import { generateSuggesterDoc } from './generator.js';
import { ISuggesterDocument } from './types.js';

const program = new Command();

program
  .name('md-to-suggester')
  .description('Convert markdown chord charts to Suggester 2 .suggx files')
  .version('0.1.0')
  .argument('<input>', 'Input markdown file')
  .option('-o, --output <file>', 'Output .suggx file')
  .option('-v, --verbose', 'Show detailed parsing info')
  .option('-s, --strict', 'Error on warnings (no rounding)')
  .option('-p, --pretty', 'Pretty-print JSON output')
  .action((input, options) => {
    try {
      const outputPath = options.output || input.replace(/\.md$/, '.suggx');

      if (options.verbose) {
        console.log(`Reading input file: ${input}`);
      }

      const content = readFileSync(input, 'utf-8');

      if (options.verbose) {
        console.log('Parsing markdown...');
      }

      const song = parseMarkdown(content);

      if (options.verbose) {
        console.log(`  tempo: ${song.metadata.tempo}`);
        console.log(`  key: ${song.metadata.key}`);
        console.log(`  scale: ${song.metadata.scale || 'auto-detected'}`);
        console.log(`  time: ${song.metadata.time || '4/4'}`);
        console.log(`  instrument: ${song.metadata.instrument || 'Piano'}`);
        console.log(`  sections: ${song.sections.length}`);
      }

      if (options.verbose) {
        console.log('Generating Suggester document...');
      }

      const doc: ISuggesterDocument = generateSuggesterDoc(song);

      const jsonOutput = options.pretty
        ? JSON.stringify(doc, null, 2)
        : JSON.stringify(doc);

      writeFileSync(outputPath, jsonOutput, 'utf-8');

      if (options.verbose) {
        console.log(`Written: ${outputPath} (${Buffer.byteLength(jsonOutput)} bytes)`);
      } else {
        console.log(`Created: ${outputPath}`);
      }

      process.exit(0);
    } catch (error) {
      if (error instanceof Error) {
        if (options.verbose || error.message.includes('Line')) {
          console.error(`Error: ${error.message}`);
        } else {
          console.error(`Error: ${error.message}`);
        }
      } else {
        console.error('Unknown error occurred');
      }

      const exitCode = getExitCode(error);
      process.exit(exitCode);
    }
  });

program.parse(process.argv);

function getExitCode(error: unknown): number {
  if (error instanceof Error) {
    const message = error.message;

    if (message.includes('Invalid chord')) return 4;
    if (message.includes('Invalid tempo') || message.includes('Invalid key') || message.includes('Invalid time')) return 5;
    if (message.includes('missing YAML')) return 4;
    if (message.includes('Unknown chord')) return 4;
    if (message.includes('Unknown scale')) return 5;
    if (message.includes('Unknown instrument')) return 5;
  }

  return 1;
}
