import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import {
  changeArea,
  dist,
  eatFood,
  EMPTY_INPUT,
  hideOrDodge,
  newRun,
  stepRun,
  activateInnocence,
  beginPreview,
} from "./engine";
import type { Input, Run } from "./engine";
import type { AreaId, LevelId, Point } from "./levels";
import { SCENE_SECONDS } from "./scenes";
import type { SceneChange } from "./scenes";
import { automaticExit, arrivalPoint } from "./navigation";
import type { Portal } from "./navigation";
export type GameModal = "pause" | "pouch" | "abandon" | null;
export { portals } from "./navigation";
export type { Portal } from "./navigation";
export function useGame(level: LevelId, onComplete: (run: Run) => void) {
  const [run, setRun] = useState(() => newRun(level));
  const ref = useRef(run);
  const input = useRef<Input>({ ...EMPTY_INPUT });
  const [modal, setModal] = useState<GameModal>(null);
  const paused = useRef(false);
  const [clock, setClock] = useState(0);
  const [sceneChange, setSceneChange] = useState<SceneChange | null>(null);
  const transition = useRef<SceneChange | null>(null);
  const target = useRef<Point | null>(null);
  const keys = useRef(new Set<string>());
  const completed = useRef(false);
  const callback = useRef(onComplete);
  useEffect(() => {
    callback.current = onComplete;
  }, [onComplete]);
  const [outcomeAt, setOutcomeAt] = useState(0);
  const update = useCallback((fn: (r: Run) => Run) => {
    const previous = ref.current.status;
    ref.current = fn(ref.current);
    if (
      previous === "playing" &&
      (ref.current.status === "evicted" || ref.current.status === "success")
    ) {
      setOutcomeAt(performance.now() / 1000);
    }
    setRun(ref.current);
  }, []);
  const clear = useCallback(() => {
    input.current = { ...EMPTY_INPUT };
    keys.current.clear();
    target.current = null;
  }, []);
  const travel = useCallback((area: AreaId, arrival:Point) => {
    if (transition.current || ref.current.area === area || ref.current.status !== "playing") return;
    const change = {previous: ref.current, startedAt: performance.now() / 1000};
    input.current = {...input.current,collect:false,innocent:false};
    target.current = null;
    transition.current = change;
    setSceneChange(change);
    ref.current = changeArea(ref.current, area, arrival);
    setRun(ref.current);
  }, []);
  const openModal = useCallback(
    (m: GameModal) => {
      clear();
      paused.current = m !== null;
      setModal(m);
    },
    [clear],
  );
  useEffect(() => {
    let frame: number;
    let prev = 0;
    let paint = 0;
    const tick = (now: number) => {
      if (!prev) prev = now;
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      if (transition.current && now / 1000 - transition.current.startedAt >= SCENE_SECONDS) {
        transition.current = null;
        setSceneChange(null);
      }
      if (!paused.current) {
        let i = transition.current ? { ...EMPTY_INPUT } : { ...input.current };
        if (target.current && ref.current.status === "playing") {
          const t = target.current;
          const d = dist(ref.current.player, t);
          if (d < 35) {
            target.current = null;
            i.x = 0;
            i.y = 0;
          } else {
            i.x = (t.x - ref.current.player.x) / d;
            i.y = (t.y - ref.current.player.y) / d;
          }
        }
        const previousStatus = ref.current.status;
        ref.current = stepRun(ref.current, i, dt, !!transition.current);
        if (previousStatus === "preview" && ref.current.status === "playing") {
          clear();
          i = {...EMPTY_INPUT};
        }
        const exit = !transition.current ? automaticExit(ref.current,i) : undefined;
        if(exit) travel(exit.target,arrivalPoint(ref.current,exit.direction));
        if (
          previousStatus === "playing" &&
          (ref.current.status === "success" || ref.current.status === "evicted")
        )
          setOutcomeAt(now / 1000);
        if (ref.current.status === "success" && !completed.current) {
          completed.current = true;
          callback.current(ref.current);
        }
      }
      if (now - paint > 32) {
        paint = now;
        setClock(now / 1000);
        setRun(ref.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [travel, clear]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active" && ["playing","preview"].includes(ref.current.status))
        openModal("pause");
    });
    return () => subscription.remove();
  }, [openModal]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const blur = () => {
      if (["playing","preview"].includes(ref.current.status)) openModal("pause");
    };
    const visibility = () => {
      if (document.hidden) blur();
    };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [openModal]);
  const tryInnocence = useCallback(() => {
    if (transition.current) return false;
    const previousTokens = ref.current.innocenceLeft;
    update(activateInnocence);
    const activated =
      ref.current.innocenceLeft < previousTokens ||
      ref.current.status === "evicted";
    if (activated) {
      target.current = null;
      input.current.collect = false;
    }
    return activated;
  }, [update]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const move = () => {
      input.current.x =
        (keys.current.has("d") || keys.current.has("arrowright") ? 1 : 0) -
        (keys.current.has("a") || keys.current.has("arrowleft") ? 1 : 0);
      input.current.y =
        (keys.current.has("s") || keys.current.has("arrowdown") ? 1 : 0) -
        (keys.current.has("w") || keys.current.has("arrowup") ? 1 : 0);
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        ![
          "w",
          "a",
          "s",
          "d",
          "r",
          "e",
          "i",
          " ",
          "escape",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(k)
      )
        return;
      e.preventDefault();
      if (!["playing","preview"].includes(ref.current.status)) return;
      if (e.repeat && ["r", "e", "i", "escape"].includes(k)) return;
      if (k === "escape") {
        openModal(paused.current ? null : "pause");
        return;
      }
      if (k === "i") {
        openModal(paused.current ? null : "pouch");
        return;
      }
      if (paused.current || ref.current.status !== "playing") return;
      const movement=["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k);
      if (transition.current && !movement) return;
      keys.current.add(k);
      if (k === "r") update(hideOrDodge);
      if (k === " ") {
        input.current.collect = true;
      }
      if (k === "e") {
        input.current.innocent = true;
        tryInnocence();
      }
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(k)
      )
        target.current = null;
      move();
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys.current.delete(k);
      if (k === " ") input.current.collect = false;
      if (k === "e") input.current.innocent = false;
      move();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [openModal, update, tryInnocence]);
  const direction = useCallback((x: number, y: number) => {
    if (ref.current.status !== "playing") return;
    target.current = null;
    input.current.x = x;
    input.current.y = y;
  }, []);
  return {
    run,
    clock,
    sceneChange,
    outcomeAt,
    modal,
    openModal,
    start: () => {
      clear();
      update(beginPreview);
    },
    retry: () => {
      transition.current = null;
      setSceneChange(null);
      setOutcomeAt(0);
      completed.current = false;
      clear();
      openModal(null);
      update(() => beginPreview(newRun(level)));
    },
    direction,
    collect: (held: boolean) => {
      if (transition.current || ref.current.status !== "playing") return;
      target.current = null;
      input.current.collect = held;
    },
    innocent: (held: boolean) => {
      if (transition.current || ref.current.status !== "playing") return;
      input.current.innocent = held;
      if (held && tryInnocence()) {
        input.current.x = 0;
        input.current.y = 0;
      }
    },
    hide: () => {
      if (transition.current) return;
      target.current = null;
      input.current.collect = false;
      update(hideOrDodge);
    },
    walkTo: (p: Point) => {
      if (transition.current || ref.current.status !== "playing" || Math.hypot(input.current.x,input.current.y)>.05) return;
      input.current = { ...EMPTY_INPUT };
      target.current = p;
    },
    goTo: (p: Portal) => {
      if (transition.current || ref.current.status !== "playing" || Math.hypot(input.current.x,input.current.y)>.05) return;
      input.current = { ...EMPTY_INPUT };
      target.current = { x:p.direction===1?950:50, y:ref.current.player.y };
    },
    eat: (id: string) => update((r) => eatFood(r, id)),
  };
}
