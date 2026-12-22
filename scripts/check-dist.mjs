import { existsSync } from 'node:fs';
const required = ['dist/index.html', 'dist/bw/index.html', 'dist/color/index.html', 'dist/play/index.html', 'dist/classic/index.html'];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) {
  console.error(`missing: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('dist ok');
