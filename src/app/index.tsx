import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RaccoonAvatar } from '@/components/raccoon-avatar';
import { LEVELS } from '@/game/levels';
import { clearProgress, EMPTY_PROGRESS, isUnlocked, loadProgress } from '@/game/storage';
import { PermanentProgress } from '@/game/types';

export default function HomeScreen() {
  const [progress, setProgress] = useState<PermanentProgress>(EMPTY_PROGRESS);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        setProgress(await loadProgress());
        setRecovery(false);
      } catch {
        setProgress(EMPTY_PROGRESS);
        setRecovery(true);
      }
    })();
  }, []);

  async function freshGame() {
    await clearProgress();
    setProgress(EMPTY_PROGRESS);
    setRecovery(false);
  }

  const diningComplete = progress.completions.dining != null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>NIGHT SHIFT  •  CAMPUS</Text>
          <Text style={styles.title}>DUMPSTER HOME</Text>
        </View>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{Object.keys(progress.completions).length}/3 completed</Text>
        </View>
      </View>

      {recovery ? (
        <View style={styles.recovery}>
          <Text style={styles.recoveryTitle}>Saved progress could not be read</Text>
          <Pressable style={styles.primaryButton} onPress={freshGame}>
            <Text style={styles.primaryText}>Start Fresh Local Game</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.homeScene}>
            <View style={styles.wallDecor}>
              {progress.rewards.includes('cushions') ? <View style={[styles.furniture, styles.cushions]}><Text style={styles.rewardText}>CUSHIONS</Text></View> : null}
              {progress.rewards.includes('bedding') ? <View style={[styles.furniture, styles.bedding]}><Text style={styles.rewardText}>BEDDING</Text></View> : null}
              {progress.rewards.includes('food') ? <View style={[styles.furniture, styles.food]}><Text style={styles.rewardText}>FOOD</Text></View> : null}
            </View>
            <View style={styles.dumpsterBody}>
              <View style={styles.dumpsterLid} />
              <RaccoonAvatar state={diningComplete ? 'sleeping' : 'idle'} scale={1.25} />
            </View>
            {diningComplete ? (
              <View style={styles.endingBadge}><Text style={styles.endingText}>CROISSANT DREAMS</Text></View>
            ) : (
              <Text style={styles.emptyText}>The dumpster is waiting for supplies.</Text>
            )}
          </View>

          <ScrollView style={styles.levelPanel} contentContainerStyle={styles.levelPanelContent}>
            <Text style={styles.sectionTitle}>Choose a location</Text>
            {LEVELS.map((level, index) => {
              const unlocked = isUnlocked(level.id, progress);
              const completions = progress.completions[level.id] || 0;
              const best = progress.bestTimes[level.id];
              return (
                <Pressable
                  key={level.id}
                  disabled={!unlocked}
                  style={[styles.levelCard, !unlocked && styles.levelLocked]}
                  onPress={() => router.push({ pathname: '/task', params: { level: level.id } })}>
                  <View style={styles.levelNumber}><Text style={styles.levelNumberText}>{unlocked ? index + 1 : '◆'}</Text></View>
                  <View style={styles.levelInfo}>
                    <Text style={styles.levelName}>{level.name}</Text>
                    <Text style={styles.levelSubtitle}>{unlocked ? level.subtitle : 'Locked — complete the previous location'}</Text>
                    {unlocked && completions > 0 ? (
                      <Text style={styles.recordText}>Completed {completions}×  •  Best +{best || 0}s</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.levelArrow, !unlocked && styles.lockedText]}>{unlocked ? '›' : 'LOCKED'}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#101d24' },
  header: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#294046',
  },
  kicker: { color: '#91aaa2', fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: '#f6f1df', fontSize: 20, fontWeight: '900', marginTop: 2 },
  statusPill: { backgroundColor: '#263e3e', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  statusText: { color: '#bcd0c6', fontWeight: '800', fontSize: 11 },
  content: { flex: 1, flexDirection: 'row', padding: 10, gap: 10 },
  homeScene: {
    flex: 1.15,
    minWidth: 300,
    borderRadius: 16,
    backgroundColor: '#1c3031',
    borderWidth: 1,
    borderColor: '#36504b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallDecor: { position: 'absolute', left: 12, right: 12, top: 12, height: 50, flexDirection: 'row', justifyContent: 'space-around' },
  furniture: { width: 82, height: 38, borderRadius: 8, backgroundColor: '#7a826d', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#9da58b' },
  cushions: { backgroundColor: '#7d8f82' },
  bedding: { backgroundColor: '#6b6f78' },
  food: { backgroundColor: '#9d8051' },
  rewardText: { color: '#eef2e8', fontSize: 8, fontWeight: '900' },
  dumpsterBody: {
    width: 210,
    height: 135,
    borderRadius: 14,
    backgroundColor: '#526a5a',
    borderWidth: 4,
    borderColor: '#2e4637',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  dumpsterLid: {
    position: 'absolute',
    top: -18,
    left: -8,
    right: -8,
    height: 26,
    borderRadius: 12,
    backgroundColor: '#66816d',
  },
  emptyText: { position: 'absolute', bottom: 8, color: '#9fb1aa', fontSize: 11 },
  endingBadge: { position: 'absolute', bottom: 8, backgroundColor: '#d2b45e', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  endingText: { color: '#26332f', fontWeight: '900', fontSize: 10 },
  levelPanel: { flex: 0.85, minWidth: 260, borderRadius: 16, backgroundColor: '#17272c' },
  levelPanelContent: { padding: 10 },
  sectionTitle: { color: '#e9ebdf', fontSize: 13, fontWeight: '900', marginBottom: 8 },
  levelCard: {
    minHeight: 82,
    borderRadius: 12,
    backgroundColor: '#29403f',
    borderWidth: 1,
    borderColor: '#49615b',
    marginBottom: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelLocked: { opacity: 0.48, backgroundColor: '#202f32' },
  levelNumber: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#d1b35f', alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  levelNumberText: { color: '#26332f', fontWeight: '900' },
  levelInfo: { flex: 1 },
  levelName: { color: '#f6f1df', fontSize: 14, fontWeight: '900' },
  levelSubtitle: { color: '#b3c2bc', fontSize: 10, marginTop: 3 },
  recordText: { color: '#dbc989', fontSize: 9, marginTop: 4, fontWeight: '800' },
  levelArrow: { color: '#f1e5b7', fontSize: 24, fontWeight: '900' },
  lockedText: { fontSize: 8 },
  recovery: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  recoveryTitle: { color: '#f4e5dc', fontSize: 16, fontWeight: '900' },
  primaryButton: { height: 48, borderRadius: 12, backgroundColor: '#d2b45e', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  primaryText: { color: '#26332f', fontWeight: '900' },
});
