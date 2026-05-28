import { type ReactNode } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Dataset is read-only; treat it as fresh and keep it around.
      staleTime: Infinity,
      gcTime: 1000 * 60 * 60 * 24,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Persist query *state* in localStorage (small). The heavy bridges dataset is
 * NOT persisted here — it lives in IndexedDB via Dexie (see data/db.ts), which
 * avoids the localStorage quota. We exclude it from dehydration explicitly.
 */
const persister = createSyncStoragePersister({
  storage: typeof window !== "undefined" ? window.localStorage : undefined,
  key: "sillad-query-cache",
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 1000 * 60 * 60 * 24 * 7,
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => query.queryKey[0] !== "bridges",
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
