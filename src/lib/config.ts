// Prototype: no environment config; every lookup falls back to its default.
const config = {
  get<T = unknown>(_name: string, defaultValue: T | null = null): T {
    return defaultValue as T;
  },
  has(_name: string): boolean {
    return false;
  },
};

export default config;
