// Supabase has been replaced by our own API server + Neon database.
// This stub prevents import errors from files not yet migrated.
// If you see this error at runtime, a component is still calling supabase directly.
const stub = new Proxy({} as Record<string, unknown>, {
  get(_target, prop) {
    if (prop === 'from' || prop === 'auth' || prop === 'storage' || prop === 'functions') {
      return new Proxy(() => stub, { get: () => stub, apply: () => stub });
    }
    return undefined;
  },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase = stub as any;
