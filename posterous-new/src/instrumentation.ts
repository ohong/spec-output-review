export async function register() {
  // Node.js may provide a broken localStorage (--localstorage-file without valid path).
  // Patch it so better-auth and other libs work server-side.
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      // Test if it actually works
      globalThis.localStorage.getItem("__test");
    }
  } catch {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => store.clear(),
        get length() {
          return store.size;
        },
        key: (index: number) => [...store.keys()][index] ?? null,
      },
      writable: true,
      configurable: true,
    });
  }
}
