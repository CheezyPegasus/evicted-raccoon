import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { award, EMPTY_PROGRESS, parseProgress } from "./engine";
import type { Progress, Run } from "./engine";
const KEY = "evicted-raccoon:progress:v1";
type Context = {
  progress: Progress;
  loaded: boolean;
  loadError: boolean;
  saveError: boolean;
  complete: (run: Run) => void;
  retrySave: () => void;
  reset: () => void;
};
const C = createContext<Context | null>(null);
export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [loaded, setLoaded] = useState(false),
    [loadError, setLoadError] = useState(false),
    [saveError, setSaveError] = useState(false);
  const ref = useRef(progress);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const p = parseProgress(raw);
        if (alive) {
          ref.current = p;
          setProgress(p);
        }
      })
      .catch(() => {
        if (alive) setLoadError(true);
      })
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);
  const persist = useCallback((p: Progress) => {
    queue.current = queue.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem(KEY, JSON.stringify(p)))
      .then(() => setSaveError(false))
      .catch(() => setSaveError(true));
  }, []);
  const complete = useCallback(
    (run: Run) => {
      const next = award(ref.current, run);
      ref.current = next;
      setProgress(next);
      persist(next);
    },
    [persist],
  );
  const reset = useCallback(() => {
    const p: Progress = { version: 1, completed: [], best: {} };
    ref.current = p;
    setProgress(p);
    setLoadError(false);
    persist(p);
  }, [persist]);
  return (
    <C.Provider
      value={{
        progress,
        loaded,
        loadError,
        saveError,
        complete,
        retrySave: () => persist(ref.current),
        reset,
      }}
    >
      {children}
    </C.Provider>
  );
}
export function useProgress() {
  const c = useContext(C);
  if (!c) throw Error("Missing ProgressProvider");
  return c;
}
