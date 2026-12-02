#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourcePath = path.join(root, 'public', 'logo-mascot-badge.png');
const targets = [
  { size: 192, out: path.join(root, 'public', 'icon-192.png') },
  { size: 512, out: path.join(root, 'public', 'icon-512.png') },
];

if (!fs.existsSync(sourcePath)) {
  console.error(`Missing icon source: ${sourcePath}`);
  process.exit(1);
}

for (const { size, out } of targets) {
  await sharp(sourcePath)
    .flatten({ background: '#FAF6EF' })
    .resize(size, size, { fit: 'contain', background: '#FAF6EF' })
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log(`Generated ${path.relative(root, out)} (${size}x${size})`);
}
