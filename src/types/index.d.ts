export {};

declare global {
  interface Window {
    appSettings: AppSettings; 
  }
  interface Array<T> {
    findLastIndex(
      predicate: (value: T, index: number, obj: T[]) => unknown,
      thisArg?: any
    ): number
  }
}