import sharp from 'sharp';

async function processImage() {
  const inputPath = 'src/assets/images/user_avatar_bust_1794492298750.jpg';
  const outputPath = 'public/assets/user_avatar_transparent.png';

  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const width = metadata.width!;
  const height = metadata.height!;

  const { data, info } = await image.raw().ensureAlpha().toBuffer({ resolveWithObject: true });

  // Sample top corners to get background color
  // Let's sample multiple background pixels near top corners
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
  console.log(`Sampled BG color: RGB(${bgR.toFixed(1)}, ${bgG.toFixed(1)}, ${bgB.toFixed(1)})`);

  // Flood fill / BFS from borders to remove only outer background
  // and preserve any orange or similar colors inside the character
  const isBgVisited = new Uint8Array(width * height);
  const queue: number[] = [];

  // Seed top, left, right borders
  for (let x = 0; x < width; x++) {
    queue.push(x); // top row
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

  // Color distance threshold
  function colorDist(r: number, g: number, b: number) {
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  // Check if pixel is background orange
  function isOrangeBackground(r: number, g: number, b: number) {
    const dist = colorDist(r, g, b);
    if (dist < 80) return true;
    // Check if it's an orange-tinted background shadow:
    // High red, low-to-moderate green, very low blue (distinct from skin which has B > 70)
    const isOrangeHue = r > 110 && g > 30 && g < 130 && b < 55 && r > g * 1.3 && r > b * 2.2;
    return isOrangeHue;
  }

  let head = 0;
  const tolerance = 75;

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

          if (isOrangeBackground(r, g, b)) {
            isBgVisited[nIdx] = 1;
            queue.push(nIdx);
          }
        }
      }
    }
  }

  // Only mark orange background in outer areas (x < 28% or x > 72% or y < 12%) so face is never touched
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
          if (isOrangeBackground(r, g, b)) {
            isBgVisited[idx] = 1;
          }
        }
      }
    }
  }

  // Identify boundary pixels: unvisited pixels that are adjacent to visited background
  const isBoundary = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!isBgVisited[idx]) {
        // Check if it touches visited background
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

  // Set alpha
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pIdx = idx * 4;
      if (isBgVisited[idx]) {
        data[pIdx + 3] = 0; // completely transparent
      } else if (isBoundary[idx]) {
        // Feather only true boundary pixels
        const r = data[pIdx];
        const g = data[pIdx + 1];
        const b = data[pIdx + 2];
        const dist = colorDist(r, g, b);
        const factor = Math.max(0.2, Math.min(1, dist / (tolerance * 1.5)));
        data[pIdx + 3] = Math.round(factor * 255);
      } else {
        data[pIdx + 3] = 255; // 100% opaque inside the character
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

  console.log(`Saved transparent avatar to ${outputPath}`);
}

processImage().catch(console.error);
