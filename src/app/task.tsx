import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RaccoonAvatar, RaccoonState } from '@/components/raccoon-avatar';
import { getLevel, LEVELS } from '@/game/levels';
import { loadProgress, saveProgress } from '@/game/storage';
import { Area, LevelId, LevelObjective, Patrol, PermanentProgress } from '@/game/types';

type Direction = { x: number; y: number };

export default function TaskScreen() {
  const params = useLocalSearchParams<{ level?: string }>();
  const levelId = (params.level || 'dorm') as LevelId;
  const level = getLevel(levelId);
  const { height } = useWindowDimensions();

  const [area, setArea] = useState<Area>('outside');
  const [player, setPlayer] = useState({ x: 50, y: 72, facing: 1 });
  const [objectives, setObjectives] = useState<LevelObjective[]>(() =>
    level.objectives.map((object) => ({ ...object }))
  );
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [energy, setEnergy] = useState(100);
  const [time, setTime] = useState(level.limit);
  const [collectHeld, setCollectHeld] = useState(false);
  const [innocentHeld, setInnocentHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [warning, setWarning] = useState(0);
  const [started, setStarted] = useState(false);
  const [instructions, setInstructions] = useState(true);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pouchOpen, setPouchOpen] = useState(false);
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [result, setResult] = useState<'success' | 'failure' | null>(null);
  const [failureVisible, setFailureVisible] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [direction, setDirection] = useState<Direction>({ x: 0, y: 0 });
  const [dodgeUntil, setDodgeUntil] = useState(0);

  const patrolRef = useRef<Patrol[]>([]);
  const [patrolVersion, setPatrolVersion] = useState(0);
  const collectedCount = objectives.filter((object) => object.collected).length;
  const totalCount = objectives.length;
  const resultLocked = useRef(false);

  useEffect(() => {
    const routes: Patrol[] = [];
    for (let i = 0; i < level.patrolCount; i += 1) {
      const patrolArea: Area = i === 0 ? 'floor1' : i === 1 ? 'floor2' : 'floor1';
      routes.push({
        id: `npc-${i}`,
        area: patrolArea,
        x: 18 + i * 25,
        y: 38 + i * 12,
        angle: i % 2 ? 180 : 0,
        route: [
          { x: 18 + i * 20, y: 36 + i * 10 },
          { x: 82 - i * 8, y: 36 + i * 10 },
        ],
        routeIndex: 0,
        speed: levelId === 'dining' ? 5.5 : levelId === 'library' ? 4.5 : 3.5,
      });
    }
    patrolRef.current = routes;
  }, [levelId, level.patrolCount]);

  useEffect(() => {
    const handleAppState = (next: string) => {
      if (next !== 'active') setPauseOpen(true);
    };
    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPauseOpen((open) => !open);
      if (event.key === 'i' || event.key === 'I') setPouchOpen((open) => !open);
      if (event.key === 'r' || event.key === 'R') toggleHideOrDodge();
      if (event.key === ' ') setCollectHeld(true);
      if (event.key === 'e' || event.key === 'E') setInnocentHeld(true);
      if (event.key === 'w' || event.key === 'W') setDirection({ x: 0, y: -1 });
      if (event.key === 's' || event.key === 'S') setDirection({ x: 0, y: 1 });
      if (event.key === 'a' || event.key === 'A') setDirection({ x: -1, y: 0 });
      if (event.key === 'd' || event.key === 'D') setDirection({ x: 1, y: 0 });
    };
    const up = (event: KeyboardEvent) => {
      if (event.key === ' ') setCollectHeld(false);
      if (event.key === 'e' || event.key === 'E') setInnocentHeld(false);
      if (['w', 'W', 's', 'S', 'a', 'A', 'd', 'D'].includes(event.key)) setDirection({ x: 0, y: 0 });
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  });

  useEffect(() => {
    if (!started || result || instructions || pauseOpen || pouchOpen || abandonOpen) return;
    const interval = setInterval(() => {
      const dt = 0.05;
      setTime((current) => {
        const next = Math.max(0, current - dt);
        if (next <= 0) finish('failure');
        return next;
      });

      setEnergy((current) => {
        if (collectHeld && !hidden) return Math.max(0, current - 5 * dt);
        if (Date.now() < dodgeUntil) return Math.max(0, current - 20 * dt);
        if (!collectHeld && direction.x === 0 && direction.y === 0) return Math.min(100, current + 5 * dt);
        return current;
      });

      setPlayer((current) => {
        if (hidden || innocentHeld || pouchOpen) return current;
        const dodge = Date.now() < dodgeUntil;
        const speed = dodge ? 24 : 8;
        let nextX = current.x + direction.x * speed * dt;
        let nextY = current.y + direction.y * speed * dt;
        nextX = Math.max(6, Math.min(94, nextX));
        nextY = Math.max(18, Math.min(84, nextY));
        if (direction.x !== 0) current = { ...current, facing: direction.x > 0 ? 1 : -1 };
        return { ...current, x: nextX, y: nextY };
      });

      patrolRef.current = patrolRef.current.map((npc) => {
        if (npc.area !== area) return npc;
        const target = npc.route[npc.routeIndex];
        const dx = target.x - npc.x;
        const dy = target.y - npc.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 1) {
          const nextIndex = (npc.routeIndex + 1) % npc.route.length;
          return { ...npc, routeIndex: nextIndex };
        }
        const nx = (dx / distance) * npc.speed * dt;
        const ny = (dy / distance) * npc.speed * dt;
        return { ...npc, x: npc.x + nx, y: npc.y + ny, angle: Math.atan2(dy, dx) * 180 / Math.PI };
      });
      setPatrolVersion((value) => value + 1);

      if (collectHeld && !hidden && !innocentHeld && energy > 0) {
        setObjectives((objects) =>
          objects.map((object) => {
            if (object.collected || object.area !== area) return object;
            const distance = Math.hypot(object.x - player.x, object.y - player.y);
            if (distance > 10) return object;
            const progress = Math.min(object.workTime, object.progress + dt);
            if (progress >= object.workTime) {
              setInventory((current) => ({ ...current, [object.kind]: (current[object.kind] || 0) + 1 }));
              return { ...object, progress: object.workTime, collected: true };
            }
            return { ...object, progress };
          })
        );
      }
    }, 50);
    return () => clearInterval(interval);
  }, [started, result, instructions, pauseOpen, pouchOpen, abandonOpen, collectHeld, innocentHeld, hidden, area, direction, dodgeUntil, energy, player.x, player.y]);

  useEffect(() => {
    if (result) return;
    const visible = patrolRef.current.some((npc) => {
      if (npc.area !== area || hidden) return false;
      const dx = player.x - npc.x;
      const dy = player.y - npc.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 30) return false;
      const facing = npc.angle * Math.PI / 180;
      const dot = (dx * Math.cos(facing) + dy * Math.sin(facing)) / Math.max(1, distance);
      return dot > 0.45;
    });
    const protectedByInnocence = innocentHeld && direction.x === 0 && direction.y === 0 && !collectHeld;
    if (protectedByInnocence || hidden) {
      setWarning(0);
    } else if (visible) {
      setWarning((current) => {
        const next = current + 0.05;
        if (next >= 3) finish('failure');
        return next;
      });
    } else {
      setWarning((current) => Math.max(0, current - 0.12));
    }
  }, [patrolVersion, area, hidden, innocentHeld, collectHeld, direction, player.x, player.y]);

  useEffect(() => {
    if (objectives.length && objectives.every((object) => object.collected)) finish('success');
  }, [objectives]);

  function finish(outcome: 'success' | 'failure') {
    if (resultLocked.current) return;
    if (time <= 0 || warning >= 3) outcome = 'failure';
    resultLocked.current = true;
    setCollectHeld(false);
    setInnocentHeld(false);
    setDirection({ x: 0, y: 0 });
    setHidden(false);
    setResult(outcome);
    if (outcome === 'success') {
      void rewardSuccess();
    } else {
      setTimeout(() => setFailureVisible(true), 1800);
    }
  }

  async function rewardSuccess() {
    const rewardsToAdd: PermanentProgress['rewards'] =
      levelId === 'dorm'
        ? ['cushions']
        : levelId === 'library'
          ? ['bedding']
          : ['food', 'croissant'];
    try {
      const previous = await loadProgress();
      const completions = { ...previous.completions, [levelId]: (previous.completions[levelId] || 0) + 1 };
      const best = previous.bestTimes[levelId];
      const remaining = Math.ceil(time);
      const bestTimes = {
        ...previous.bestTimes,
        [levelId]: best == null ? remaining : Math.max(best, remaining),
      };
      const rewards = [...new Set([...previous.rewards, ...rewardsToAdd])];
      await saveProgress({ completions, bestTimes, rewards });
    } catch {
      setSaveError(true);
    }
  }

  async function retrySave() {
    setSaveError(false);
    await rewardSuccess();
  }

  function toggleHideOrDodge() {
    if (hidden) {
      setHidden(false);
      setCollectHeld(false);
      return;
    }
    const inHidingSpot =
      (area === 'outside' && player.x < 12) ||
      (area !== 'outside' && ((player.x < 12 && player.y < 35) || (player.x > 88 && player.y > 65)));
    if (inHidingSpot) {
      setHidden(true);
      setCollectHeld(false);
    } else {
      if (energy >= 20) setDodgeUntil(Date.now() + 700);
    }
  }

  function moveArea(next: Area) {
    if (!started || result) return;
    setHidden(false);
    setCollectHeld(false);
    setArea(next);
    setPlayer((current) => ({
      ...current,
      x: next === 'outside' ? 50 : 50,
      y: next === 'outside' ? 72 : 72,
    }));
  }

  const progress = totalCount ? collectedCount / totalCount : 0;
  const panic = warning > 0 || time <= 30;
  const raccoonState: RaccoonState =
    result === 'failure'
      ? 'evicted'
      : hidden
        ? 'hiding'
        : collectHeld
          ? 'working'
          : innocentHeld
            ? 'innocent'
            : panic
              ? 'panicking'
              : direction.x !== 0 || direction.y !== 0
                ? 'moving'
                : 'idle';

  const requiredLines = level.required.map((item) => {
    const count = objectives.filter((object) => object.kind === item.kind && object.collected).length;
    return `${item.label}: ${count}/${item.count}`;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.warningEdge, warning > 0 && { opacity: 0.45 + Math.min(warning / 6, 0.55) }]} pointerEvents="none" />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.levelName}>{level.name}</Text>
          <Text style={styles.areaName}>{area === 'outside' ? 'Outside' : area === 'floor1' ? 'First floor' : 'Second floor'}</Text>
        </View>
        <View style={styles.timerBox}>
          <Text style={[styles.timer, time <= 30 && styles.timerDanger]}>{formatTime(time)}</Text>
        </View>
        <View style={styles.energyBox}>
          <Text style={styles.energyLabel}>ENERGY {Math.round(energy)}</Text>
          <View style={styles.energyTrack}><View style={[styles.energyFill, { width: `${energy}%` }]} /></View>
        </View>
        <Pressable style={styles.headerButton} onPress={() => setPauseOpen(true)}><Text style={styles.buttonText}>Pause</Text></Pressable>
        <Pressable style={styles.headerButton} onPress={() => setPouchOpen(true)}><Text style={styles.buttonText}>Pouch</Text></Pressable>
      </View>

      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress * 100}%` }]} /></View>

      <View style={styles.gameArea}>
        <View style={[styles.map, { minHeight: height - 170 }]}>
          <View style={[styles.floor, area === 'outside' ? styles.outsideFloor : styles.insideFloor]} />
          {area !== 'outside' ? (
            <>
              <View style={[styles.wall, styles.wallTop]} />
              <View style={[styles.wall, styles.wallMid]} />
              <View style={[styles.furniture, { left: '18%', top: '28%' }]} />
              <View style={[styles.furniture, { left: '68%', top: '58%' }]} />
              <View style={styles.hidingSpotLeft}><Text style={styles.spotText}>HIDE</Text></View>
              <View style={styles.hidingSpotRight}><Text style={styles.spotText}>HIDE</Text></View>
            </>
          ) : (
            <View style={styles.dumpster}><Text style={styles.dumpsterText}>EXIT</Text></View>
          )}

          {area === 'outside' ? (
            <Pressable style={[styles.transition, { right: 10, top: 36 }]} onPress={() => moveArea('floor1')}>
              <Text style={styles.transitionText}>→ Door</Text>
            </Pressable>
          ) : (
            <>
              <Pressable style={[styles.transition, { left: 10, top: 18 }]} onPress={() => moveArea(area === 'floor1' ? 'outside' : 'floor1')}>
                <Text style={styles.transitionText}>{area === 'floor1' ? '← Outside' : '↓ Floor 1'}</Text>
              </Pressable>
              {area === 'floor1' ? (
                <Pressable style={[styles.transition, { right: 10, top: 18 }]} onPress={() => moveArea('floor2')}>
                  <Text style={styles.transitionText}>↑ Floor 2</Text>
                </Pressable>
              ) : null}
            </>
          )}

          {objectives.filter((object) => object.area === area && !object.collected).map((object) => {
            const nearby = Math.hypot(object.x - player.x, object.y - player.y) <= 10;
            return (
              <View key={object.id} style={[styles.object, { left: `${object.x}%`, top: `${object.y}%` }]}>
                {nearby ? <View style={styles.reachRing} /> : null}
                <View style={[styles.objectShape, object.kind === 'crate' && styles.crate]}>
                  <Text style={styles.objectEmoji}>{objectEmoji(object.kind)}</Text>
                </View>
                {nearby && object.progress > 0 ? (
                  <View style={styles.workTrack}><View style={[styles.workFill, { width: `${object.progress / object.workTime * 100}%` }]} /></View>
                ) : null}
              </View>
            );
          })}

          {patrolRef.current.filter((npc) => npc.area === area).map((npc) => (
            <View key={npc.id} style={[styles.npc, { left: `${npc.x}%`, top: `${npc.y}%`, transform: [{ rotate: `${npc.angle + 90}deg` }] }]}>
              <View style={styles.npcBody}><Text style={styles.npcFace}>•  •</Text></View>
              <View style={[styles.vision, { transform: [{ rotate: '-90deg' }] }]} />
            </View>
          ))}

          <View style={[styles.player, { left: `${player.x}%`, top: `${player.y}%` }]}>
            <RaccoonAvatar state={raccoonState} scale={0.58} facing={player.facing} />
          </View>
        </View>

        <View style={styles.checklist}>
          <Text style={styles.checklistTitle}>Checklist</Text>
          {requiredLines.map((line) => <Text key={line} style={styles.checklistLine}>{line}</Text>)}
          <Text style={styles.pickupHint}>Hold Collect near glowing objects</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <View style={styles.dpad}>
          <Pressable style={[styles.padButton, styles.padUp]} onPressIn={() => setDirection({ x: 0, y: -1 })} onPressOut={() => setDirection({ x: 0, y: 0 })}><Text style={styles.padText}>▲</Text></Pressable>
          <Pressable style={[styles.padButton, styles.padLeft]} onPressIn={() => setDirection({ x: -1, y: 0 })} onPressOut={() => setDirection({ x: 0, y: 0 })}><Text style={styles.padText}>◀</Text></Pressable>
          <Pressable style={[styles.padButton, styles.padRight]} onPressIn={() => setDirection({ x: 1, y: 0 })} onPressOut={() => setDirection({ x: 0, y: 0 })}><Text style={styles.padText}>▶</Text></Pressable>
          <Pressable style={[styles.padButton, styles.padDown]} onPressIn={() => setDirection({ x: 0, y: 1 })} onPressOut={() => setDirection({ x: 0, y: 0 })}><Text style={styles.padText}>▼</Text></Pressable>
        </View>
        <View style={styles.actionButtons}>
          <Pressable style={[styles.action, collectHeld && styles.actionActive]} onPressIn={() => setCollectHeld(true)} onPressOut={() => setCollectHeld(false)}>
            <Text style={styles.actionText}>Collect</Text>
          </Pressable>
          <Pressable style={[styles.action, hidden && styles.actionActive]} onPress={toggleHideOrDodge}>
            <Text style={styles.actionText}>{hidden ? 'Exit' : 'Hide / Dodge'}</Text>
          </Pressable>
          <Pressable style={[styles.action, innocentHeld && styles.actionActive]} onPressIn={() => setInnocentHeld(true)} onPressOut={() => setInnocentHeld(false)}>
            <Text style={styles.actionText}>Innocent</Text>
          </Pressable>
        </View>
      </View>

      {instructions ? (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{level.name}</Text>
            <Text style={styles.modalText}>{level.subtitle}</Text>
            <Text style={styles.modalText}>Hold Collect near supplies. Break sight or look innocent to clear detection.</Text>
            <Pressable style={styles.primaryButton} onPress={() => { setInstructions(false); setStarted(true); }}>
              <Text style={styles.primaryButtonText}>Start</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {pauseOpen ? (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Paused</Text>
            <Pressable style={styles.primaryButton} onPress={() => setPauseOpen(false)}><Text style={styles.primaryButtonText}>Resume</Text></Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => setAbandonOpen(true)}><Text style={styles.secondaryText}>Home</Text></Pressable>
          </View>
        </View>
      ) : null}

      {pouchOpen ? (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Pouch</Text>
            {Object.keys(inventory).length === 0 ? <Text style={styles.modalText}>Your pouch is empty.</Text> : null}
            {Object.entries(inventory).map(([kind, count]) => (
              <View key={kind} style={styles.inventoryRow}>
                <Text style={styles.inventoryText}>{objectEmoji(kind)} {kind} × {count}</Text>
                {kind !== 'croissant' && ['apple', 'strawberry', 'nuts', 'chocolate', 'fruit', 'vegetables'].includes(kind) ? (
                  <Pressable style={styles.eatButton} onPress={() => eatFood(kind)}><Text style={styles.eatText}>Eat +30</Text></Pressable>
                ) : null}
              </View>
            ))}
            <Pressable style={styles.primaryButton} onPress={() => setPouchOpen(false)}><Text style={styles.primaryButtonText}>Close</Text></Pressable>
          </View>
        </View>
      ) : null}

      {abandonOpen ? (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Abandon run?</Text>
            <Text style={styles.modalText}>Temporary supplies and progress will be lost.</Text>
            <Pressable style={styles.dangerButton} onPress={() => router.replace('/')}><Text style={styles.primaryButtonText}>Abandon</Text></Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => setAbandonOpen(false)}><Text style={styles.secondaryText}>Keep playing</Text></Pressable>
          </View>
        </View>
      ) : null}

      {result ? (
        <View style={styles.overlay}>
          {result === 'success' ? (
            <View style={styles.resultCard}>
              <RaccoonAvatar state={levelId === 'dining' ? 'sleeping' : 'idle'} scale={1.1} />
              <Text style={styles.resultTitle}>{levelId === 'dining' ? 'DUMPSTER NAP!' : 'ESCAPE SUCCESS!'}</Text>
              <Text style={styles.modalText}>Supplies secured. Remaining time: {formatTime(time)}.</Text>
              {saveError ? (
                <Pressable style={styles.secondaryButton} onPress={retrySave}><Text style={styles.secondaryText}>Retry Save</Text></Pressable>
              ) : null}
              {saveError ? <Text style={styles.saveError}>Progress could not be saved</Text> : null}
              <Pressable style={styles.primaryButton} onPress={() => router.replace('/')}><Text style={styles.primaryButtonText}>Home</Text></Pressable>
              {levelId !== 'dining' ? (
                <Pressable style={styles.secondaryButton} onPress={() => {
                  const next = LEVELS[LEVELS.findIndex((item) => item.id === levelId) + 1];
                  if (next) router.replace({ pathname: '/task', params: { level: next.id } });
                }}><Text style={styles.secondaryText}>Next Level</Text></Pressable>
              ) : null}
              <Pressable style={styles.secondaryButton} onPress={() => {
                resultLocked.current = false;
                router.replace({ pathname: '/task', params: { level: levelId } });
              }}><Text style={styles.secondaryText}>Replay</Text></Pressable>
            </View>
          ) : !failureVisible ? (
            <View style={[styles.failureScene, levelId === 'library' && styles.libraryGag]}>
              <RaccoonAvatar state="evicted" scale={1.35} />
              <Text style={styles.failureTitle}>{level.failureTitle}</Text>
              <Text style={styles.modalText}>{level.failureSubtitle}</Text>
              <Pressable style={styles.skipButton} onPress={() => setFailureVisible(true)}><Text style={styles.secondaryText}>Skip</Text></Pressable>
            </View>
          ) : (
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>{level.failureTitle}</Text>
              <Text style={styles.modalText}>{level.failureSubtitle}</Text>
              <Pressable style={styles.primaryButton} onPress={() => {
                resultLocked.current = false;
                router.replace({ pathname: '/task', params: { level: levelId } });
              }}><Text style={styles.primaryButtonText}>Retry</Text></Pressable>
              <Pressable style={styles.secondaryButton} onPress={() => router.replace('/')}><Text style={styles.secondaryText}>Home</Text></Pressable>
            </View>
          )}
        </View>
      ) : null}
    </SafeAreaView>
  );

  function eatFood(kind: string) {
    setInventory((current) => {
      if (!current[kind]) return current;
      const nextCount = current[kind] - 1;
      const next = { ...current };
      if (nextCount === 0) delete next[kind];
      else next[kind] = nextCount;
      setEnergy((value) => Math.min(100, value + 30));
      return next;
    });
  }
}

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function objectEmoji(kind: string) {
  const emojis: Record<string, string> = {
    cushion: '◆',
    crate: '▣',
    cardboard: '▤',
    paper: '▥',
    apple: '●',
    strawberry: '♦',
    nuts: '◉',
    chocolate: '▰',
    fruit: '♠',
    vegetables: '♣',
    croissant: '◒',
  };
  return emojis[kind] || '•';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#101d24' },
  warningEdge: { position: 'absolute', zIndex: 50, top: 0, left: 0, right: 0, bottom: 0, borderWidth: 10, borderColor: '#d64b4b', opacity: 0 },
  header: { height: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, backgroundColor: '#182a32' },
  headerLeft: { width: 150 },
  levelName: { color: '#f6f1df', fontSize: 16, fontWeight: '800' },
  areaName: { color: '#a8b8b4', fontSize: 11 },
  timerBox: { width: 70, height: 38, borderRadius: 8, backgroundColor: '#263c43', alignItems: 'center', justifyContent: 'center' },
  timer: { color: '#fff7dc', fontSize: 19, fontWeight: '900' },
  timerDanger: { color: '#ff7777' },
  energyBox: { flex: 1, maxWidth: 180 },
  energyLabel: { color: '#dce5df', fontSize: 10, fontWeight: '800', marginBottom: 3 },
  energyTrack: { height: 8, borderRadius: 4, backgroundColor: '#45534f', overflow: 'hidden' },
  energyFill: { height: '100%', backgroundColor: '#79c6a2' },
  headerButton: { height: 38, minWidth: 58, borderRadius: 8, backgroundColor: '#3a5154', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  progressTrack: { height: 5, backgroundColor: '#38494a' },
  progressFill: { height: '100%', backgroundColor: '#d2ae5c' },
  gameArea: { flex: 1, flexDirection: 'row' },
  map: { flex: 1, margin: 8, marginRight: 4, borderRadius: 12, overflow: 'hidden', backgroundColor: '#26373a' },
  floor: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  outsideFloor: { backgroundColor: '#273d3d' },
  insideFloor: { backgroundColor: '#3b4542' },
  wall: { position: 'absolute', backgroundColor: '#1d2a2d', height: 10 },
  wallTop: { left: 0, right: 0, top: '48%' },
  wallMid: { width: 10, height: '48%', right: '43%', top: '48%' },
  furniture: { position: 'absolute', width: 75, height: 34, borderRadius: 8, backgroundColor: '#8b7452', opacity: 0.85 },
  dumpster: { position: 'absolute', left: '7%', top: '52%', width: 86, height: 44, borderRadius: 8, backgroundColor: '#536a58', borderWidth: 3, borderColor: '#26372d', alignItems: 'center', justifyContent: 'center' },
  dumpsterText: { color: '#dbe5d9', fontWeight: '900', fontSize: 10 },
  hidingSpotLeft: { position: 'absolute', left: '3%', top: '18%', width: 60, height: 34, borderRadius: 6, backgroundColor: '#536a58', alignItems: 'center', justifyContent: 'center' },
  hidingSpotRight: { position: 'absolute', right: '3%', bottom: '12%', width: 60, height: 34, borderRadius: 6, backgroundColor: '#536a58', alignItems: 'center', justifyContent: 'center' },
  spotText: { color: '#bcd1c2', fontSize: 9, fontWeight: '900' },
  transition: { position: 'absolute', zIndex: 10, backgroundColor: '#d8c58a', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  transitionText: { color: '#26332f', fontWeight: '900', fontSize: 11 },
  object: { position: 'absolute', width: 42, height: 42, marginLeft: -21, marginTop: -21, alignItems: 'center', justifyContent: 'center', zIndex: 8 },
  reachRing: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: '#f0ca65', backgroundColor: 'rgba(240,202,101,0.12)' },
  objectShape: { width: 28, height: 28, borderRadius: 10, backgroundColor: '#b4a075', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#f1dc9a' },
  crate: { backgroundColor: '#8d6744', borderRadius: 4 },
  objectEmoji: { color: '#fff4d1', fontSize: 15, fontWeight: '900' },
  workTrack: { position: 'absolute', bottom: -8, width: 38, height: 5, borderRadius: 3, backgroundColor: '#5a6260', overflow: 'hidden' },
  workFill: { height: '100%', backgroundColor: '#f0ca65' },
  npc: { position: 'absolute', width: 34, height: 34, marginLeft: -17, marginTop: -17, zIndex: 6 },
  npcBody: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#b8a68b', borderWidth: 2, borderColor: '#574d43', alignItems: 'center', justifyContent: 'center' },
  npcFace: { color: '#302920', fontSize: 8, fontWeight: '900' },
  vision: { position: 'absolute', left: 20, top: -30, width: 70, height: 94, backgroundColor: 'rgba(221,76,76,0.10)', borderTopRightRadius: 90, borderBottomRightRadius: 90 },
  player: { position: 'absolute', width: 54, height: 64, marginLeft: -27, marginTop: -32, zIndex: 12, alignItems: 'center', justifyContent: 'flex-end' },
  checklist: { width: 130, marginVertical: 8, marginRight: 8, borderRadius: 10, backgroundColor: '#1a2b31', padding: 8 },
  checklistTitle: { color: '#f6f1df', fontWeight: '900', fontSize: 12, marginBottom: 5 },
  checklistLine: { color: '#c6d2cd', fontSize: 10, marginBottom: 3 },
  pickupHint: { color: '#e1bd68', fontSize: 9, marginTop: 6 },
  controls: { height: 92, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, backgroundColor: '#132229' },
  dpad: { width: 176, height: 84, position: 'relative' },
  padButton: { position: 'absolute', width: 58, height: 38, borderRadius: 10, backgroundColor: '#35484c', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#607276' },
  padUp: { left: 59, top: 0 }, padLeft: { left: 0, top: 23 }, padRight: { left: 118, top: 23 }, padDown: { left: 59, top: 46 },
  padText: { color: '#edf3ed', fontSize: 18, fontWeight: '900' },
  actionButtons: { flexDirection: 'row', gap: 8 },
  action: { width: 86, height: 58, borderRadius: 16, backgroundColor: '#5a6b66', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#7f928b' },
  actionActive: { backgroundColor: '#d1a74d', borderColor: '#f2dc9a' },
  actionText: { color: '#fff', fontWeight: '900', textAlign: 'center', fontSize: 12 },
  overlay: { position: 'absolute', zIndex: 100, left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(9,18,21,0.78)', alignItems: 'center', justifyContent: 'center' },
  modal: { width: 360, maxWidth: '78%', borderRadius: 18, backgroundColor: '#1c302f', borderWidth: 2, borderColor: '#526b60', padding: 18, alignItems: 'center', gap: 8 },
  modalTitle: { color: '#fff7dc', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  modalText: { color: '#d5dfda', fontSize: 13, textAlign: 'center', lineHeight: 18 },
  primaryButton: { minWidth: 180, height: 48, borderRadius: 12, backgroundColor: '#d2b45e', alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  primaryButtonText: { color: '#26332f', fontSize: 15, fontWeight: '900' },
  secondaryButton: { minWidth: 180, height: 42, borderRadius: 12, backgroundColor: '#394e4b', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  secondaryText: { color: '#f1f4ed', fontSize: 14, fontWeight: '800' },
  dangerButton: { minWidth: 180, height: 48, borderRadius: 12, backgroundColor: '#a94c45', alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  inventoryRow: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#405650', paddingVertical: 5 },
  inventoryText: { color: '#edf3ed', fontWeight: '700' },
  eatButton: { backgroundColor: '#7c9d78', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  eatText: { color: '#fff', fontWeight: '900', fontSize: 11 },
  resultCard: { width: 360, maxWidth: '82%', borderRadius: 18, backgroundColor: '#1c302f', borderWidth: 2, borderColor: '#526b60', padding: 16, alignItems: 'center', gap: 7 },
  resultTitle: { color: '#fff7dc', fontSize: 24, fontWeight: '900' },
  saveError: { color: '#ffaaa3', fontWeight: '800', fontSize: 12 },
  failureScene: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(57,34,32,0.72)', gap: 8 },
  libraryGag: { backgroundColor: 'rgba(52,44,70,0.78)' },
  failureTitle: { color: '#fff1dc', fontSize: 38, fontWeight: '900' },
  skipButton: { marginTop: 8, width: 100, height: 38, borderRadius: 10, backgroundColor: '#55433f', alignItems: 'center', justifyContent: 'center' },
});
