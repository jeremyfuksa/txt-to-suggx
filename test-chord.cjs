const c = require('./dist/index.js');

console.log('Testing parseChordSymbol with Csus2:');
const result = c.parseChordSymbol('Csus2');
console.log('Result:', JSON.stringify(result, null, 2));
const expected = JSON.stringify({note:'C', chordType:'Sus2'}, null, 2);
console.log('Expected:', expected);
console.log('Match:', JSON.stringify(result) === expected);
