// Centraliza as consultas de mídia usadas pelos componentes e pelas animações.
import { useCallback, useMemo, useSyncExternalStore } from "react";

export const compactViewportQuery = "(max-width: 1024px)";
export const wideViewportQuery = "(width > 1024px)";
export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

// O React acompanha mudanças em matchMedia e lê o resultado atual ao renderizar.
export function useMediaQuery(query: string) {
  const media = useMemo(() => window.matchMedia(query), [query]);

  const subscribe = useCallback(
    (onChange: () => void) => {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [media],
  );

  return useSyncExternalStore(subscribe, () => media.matches);
}
