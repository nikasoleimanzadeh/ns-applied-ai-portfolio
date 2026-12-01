export const PLATE_SIZE = 720;

export const PLATE_LAYOUTS = [
  {
    id: 'spaced',
    name: 'Spaced seedlings',
    description: 'Three seedlings with clear gaps between their root systems.',
    seed: 11,
    seedlings: [[168, 580, 19, 0.3], [360, 636, -20, 1.6], [550, 567, 38, 2.4]],
  },
  {
    id: 'clustered',
    name: 'Clustered seedlings',
    description: 'Four seedlings with closer lateral roots and tighter spacing.',
    seed: 49,
    seedlings: [[123, 546, 28, 1.2], [257, 620, 32, 2], [415, 652, -9, 0.6], [557, 588, 27, 2.9]],
  },
];

export function polylineLength(points) {
  return points.slice(1).reduce((sum, [x, y], i) => {
    const [previousX, previousY] = points[i];
    return sum + Math.hypot(x - previousX, y - previousY);
  }, 0);
}

function makeRoot([startX, endY, drift, phase], index) {
  const primary = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    const sway = Math.sin(2.7 * Math.PI * t + phase) - Math.sin(phase);
    return [startX + drift * t + 19 * sway + 6 * Math.sin(17 * t), 110 + (endY - 110) * t];
  });
  const laterals = Array.from({ length: 10 }, (_, i) => {
    const [x, y] = primary[16 + i * 7];
    const direction = i % 2 ? -1 : 1;
    const spread = (60 - 3.2 * i) * (0.78 + 0.23 * Math.sin(i + phase));
    return Array.from({ length: 17 }, (_, j) => {
      const t = j / 16;
      return [x + direction * (spread * t + 5 * Math.sin(Math.PI * t)), y + (62 - 2 * i) * t ** 1.28];
    });
  });
  return {
    id: index + 1,
    primary,
    laterals,
    lengthPx: Math.round(polylineLength(primary) * 10) / 10,
  };
}

export function createPlate(layout) {
  return {
    id: layout.id,
    seed: layout.seed,
    size: PLATE_SIZE,
    roots: layout.seedlings.map(makeRoot),
  };
}

export function createExampleResponse(plate) {
  return {
    source: 'synthetic_geometry',
    sample: plate.id,
    root_lengths_px: plate.roots.map(({ lengthPx }) => lengthPx),
    mask: { type: 'binary_reference', width: plate.size, height: plate.size },
  };
}
