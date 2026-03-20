class MemoryStorage implements Storage {
  private store = new Map<string, { value: string | null; size: number }>();
  private currentMemorySize: number = 0;
  private maxMemoryCacheSize: number = 50 * 1024 * 1024; // 50mb

  // eslint-disable-next-line no-restricted-globals
  [name: string]: any;

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
    this.currentMemorySize = 0;
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)?.value! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    if(!key || !this.store.has(key)) return;
    this.currentMemorySize -= this.store.get(key)!.size;
    this.store.delete(key);
  }

  removeItemIncludesKey(keys: string[]): number {
    let removed = 0;

    Array.from(this.store.keys()).forEach(key => {
      const containsAll = keys.every(k => key.includes(k));

      if (containsAll) {
        this.currentMemorySize -= this.store.get(key)!.size;
        this.store.delete(key);
        removed++;
      }
    });
  
    return removed;
  }

  setItem(key: string, value: string): void {
    const size = this.getEntrySize(key, value);
    if (this.currentMemorySize + size > this.maxMemoryCacheSize) {
      this.deleteOldestData(size);
    }
    this.currentMemorySize += size;
    this.store.set(key, {value, size});
  }

  private getSize(str: string) {
    if (str == null) return 0;
    return JSON.stringify(str).length * 2;
  }

  private getEntrySize(key: string, value: string | null) {
    return this.getSize(key) + (value ? this.getSize(value) : 0);
  }

  private deleteOldestData(size: number) {
    let freed = 0;
    const iterator = this.store.entries();
    let result = iterator.next();

    while (!result.done && freed < size) {
      const [key, value] = result.value;
      const entrySize = value.size;
      this.removeItem(key);
      freed += entrySize;
      result = iterator.next();
    }

    this.currentMemorySize -= freed;
    return freed;
  }
}

function createMemoryStorage(): Storage {
  const storage = new MemoryStorage();

  return new Proxy(storage, {
    get(target, prop, receiver) {
      if (typeof prop === "string" && !(prop in target)) {
        return target.getItem(prop);
      }
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (typeof prop === "string" && !(prop in target)) {
        target.setItem(prop, String(value));
        return true;
      }
      return Reflect.set(target, prop, value, receiver);
    },
    deleteProperty(target, prop) {
      if (typeof prop === "string" && !(prop in target)) {
        target.removeItem(prop);
        return true;
      }
      return false;
    },
  });
}

export const cacheStorage = createMemoryStorage();