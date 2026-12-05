export const LEVELS = [
  {
    name: "Warm-up Circuit",
    timeLimit: 90,
    playerStart: { x: 480, y: 470 },
    maxCells: 3,
    enemies: [
      { x: 270, y: 170, hp: 2 },
      { x: 690, y: 170, hp: 2 },
      { x: 480, y: 105, hp: 3, radius: 23 },
    ],
    switches: [],
    hazard: false,
  },
  {
    name: "Overload Foundry",
    timeLimit: 105,
    playerStart: { x: 480, y: 500 },
    maxCells: 2,
    enemies: [
      { x: 190, y: 160, hp: 2 },
      { x: 480, y: 115, hp: 3, radius: 23 },
      { x: 770, y: 160, hp: 2 },
      { x: 480, y: 240, hp: 2 },
    ],
    switches: [
      { x: 145, y: 420, label: "A" },
      { x: 815, y: 420, label: "B" },
    ],
    hazard: true,
  },
];

export function getLevel(index) {
  return LEVELS[index] ?? null;
}