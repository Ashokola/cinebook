export function delay<T>(value: T, ms = 0): Promise<T> {
  const wait = ms === 0 ? Math.floor(300 + Math.random() * 500) : ms;
  return new Promise((resolve) => setTimeout(() => resolve(value), wait));
}
