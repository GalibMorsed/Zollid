// Small client-side router used instead of a routing library for this simple app.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const RouterContext = createContext(null);

// Convenience hook for reading the active path and navigating between pages.
export function useRouter() {
  return useContext(RouterContext);
}

// Tracks browser history changes and exposes a navigate helper.
export function RouterProvider({ children }) {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    // Keep React state in sync when the browser back/forward buttons are used.
    const handlePop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const router = useMemo(() => ({
    path,
    navigate: (to) => {
      if (window.location.pathname !== to) {
        window.history.pushState({}, '', to);
      }
      setPath(to);
    }
  }), [path]);

  return <RouterContext.Provider value={router}>{children}</RouterContext.Provider>;
}
