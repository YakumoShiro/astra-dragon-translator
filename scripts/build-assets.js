#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ASSETS = {
  hero: 'astra-hero.jpg',
  hedging: 'chibi-hedging.jpg',
  auditing: 'chibi-auditing.jpg',
  detox: 'chibi-detox.jpg',
};

const scriptDir = __dirname;
const assetsDir = path.resolve(scriptDir, '..', 'assets');
const outputPath = path.resolve(scriptDir, '..', 'js', 'assets-data.js');

function toDataUri(filePath) {
  const buffer = fs.readFileSync(filePath);
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

function main() {
  const assets = {};

  for (const [key, filename] of Object.entries(ASSETS)) {
    const sourcePath = path.join(assetsDir, filename);
    const dataUri = toDataUri(sourcePath);
    assets[key] = dataUri;
    console.log(`Encoded ${key}: ${sourcePath} (${dataUri.length} chars)`);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const content = `window.ASTRA_ASSETS = ${JSON.stringify(assets, null, 2)};\n`;
  fs.writeFileSync(outputPath, content, 'utf8');

  console.log(`Wrote ${outputPath} (${content.length} chars)`);
  console.log('Original image files were not modified.');
}

try {
  main();
} catch (error) {
  console.error(`Failed to build asset data: ${error.message}`);
  process.exitCode = 1;
}
