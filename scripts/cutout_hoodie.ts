import sharp from 'sharp';

async function processBlueBgAvatar() {
  const inputPath = 'src/assets/images/amine_orange_hoodie_1794494820814.jpg';
  const outputPath = 'public/assets/amine_orange_hoodie_transparent.png';

  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const width = metadata.width!;
  const height = metadata.height!;

  const { data } = await image.raw().ensureAlpha().toBuffer({ resolveWithObject: true });

  // Sample top corners to get background blue color
  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  for (let y = 0; y < 30; y++) {
    for (let x = 0; x < 30; x++) {
      const idx = (y * width + x) * 4;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      count++;
    }
    for (let x = width - 30; x < width; x++) {
      const idx = (y * width + x) * 4;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      count++;
    }
  }

  const bgR = rSum / count;
  const bgG = gSum / count;
  const bgB = bSum / count;
  console.log(`Sampled Blue BG: RGB(${bgR.toFixed(1)}, ${bgG.toFixed(1)}, ${bgB.toFixed(1)})`);

  function colorDist(r: number, g: number, b: number) {
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  function isBlueBackground(r: number, g: number, b: number) {
    const dist = colorDist(r, g, b);
    if (dist < 85) return true;
    // Blue background check: High B, much higher than R and G
    return b > 140 && r < 90 && b > r * 2.0 && b > g * 1.3;
  }

  const isBgVisited = new Uint8Array(width * height);
  const queue: number[] = [];

  // Seed borders: top, left, right
  for (let x = 0; x < width; x++) {
    queue.push(x);
    isBgVisited[x] = 1;
  }
  for (let y = 0; y < height; y++) {
    const idxL = y * width;
    const idxR = y * width + (width - 1);
    if (!isBgVisited[idxL]) {
      queue.push(idxL);
      isBgVisited[idxL] = 1;
    }
    if (!isBgVisited[idxR]) {
      queue.push(idxR);
      isBgVisited[idxR] = 1;
    }
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [
      [cx + 1, cy],
      [cx - 1, cy],
      [cx, cy + 1],
      [cx, cy - 1]
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!isBgVisited[nIdx]) {
          const pIdx = nIdx * 4;
          const r = data[pIdx];
          const g = data[pIdx + 1];
          const b = data[pIdx + 2];

          if (isBlueBackground(r, g, b)) {
            isBgVisited[nIdx] = 1;
            queue.push(nIdx);
          }
        }
      }
    }
  }

  // Clear outer gaps outside the face (x < 28% or x > 72% or y < 12%)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!isBgVisited[idx]) {
        const isOuterArea = x < width * 0.28 || x > width * 0.72 || y < height * 0.12;
        if (isOuterArea) {
          const pIdx = idx * 4;
          const r = data[pIdx];
          const g = data[pIdx + 1];
          const b = data[pIdx + 2];
          if (isBlueBackground(r, g, b)) {
            isBgVisited[idx] = 1;
          }
        }
      }
    }
  }

  // Boundary feathering
  const isBoundary = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!isBgVisited[idx]) {
        if (
          (x > 0 && isBgVisited[idx - 1]) ||
          (x < width - 1 && isBgVisited[idx + 1]) ||
          (y > 0 && isBgVisited[idx - width]) ||
          (y < height - 1 && isBgVisited[idx + width])
        ) {
          isBoundary[idx] = 1;
        }
      }
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pIdx = idx * 4;
      if (isBgVisited[idx]) {
        data[pIdx + 3] = 0;
      } else if (isBoundary[idx]) {
        const r = data[pIdx];
        const g = data[pIdx + 1];
        const b = data[pIdx + 2];
        const dist = colorDist(r, g, b);
        const factor = Math.max(0.3, Math.min(1, dist / 90));
        data[pIdx + 3] = Math.round(factor * 255);
      } else {
        data[pIdx + 3] = 255;
      }
    }
  }

  await sharp(data, {
    raw: {
      width,
      height,
      channels: 4,
    },
  })
    .png()
    .toFile(outputPath);

  console.log(`Saved transparent orange hoodie avatar to ${outputPath}`);
}

processBlueBgAvatar().catch(console.error);
