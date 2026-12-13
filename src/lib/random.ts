/** Random integer from min to max, both inclusive. */
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/** Random non-zero integer from -max to max. */
export function randomNonZero(max: number): number {
  const size = randomInt(1, max)
  return Math.random() < 0.5 ? -size : size
}

/** A random element of a non-empty list. */
export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
