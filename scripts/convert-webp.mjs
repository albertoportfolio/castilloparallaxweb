import sharp from 'sharp';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

const assetsDir = 'src/assets';
const files = readdirSync(assetsDir).filter(f => f.endsWith('.png'));

for (const file of files) {
  const input = join(assetsDir, file);
  const output = join(assetsDir, file.replace('.png', '.webp'));
  await sharp(input).webp({ quality: 85 }).toFile(output);
  const before = statSync(input).size;
  const after = statSync(output).size;
  const saving = (((before - after) / before) * 100).toFixed(1);
  console.log(`✓ ${file} → ${file.replace('.png', '.webp')}  (${(before/1024).toFixed(0)}KB → ${(after/1024).toFixed(0)}KB, -${saving}%)`);
}
