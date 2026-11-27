import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
  BackHandler,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { controlLayout } from "@/game/touchControls";
import { router, useLocalSearchParams } from "expo-router";
import Svg, { G, Path } from "react-native-svg";
import { useGame, portals } from "@/game/useGame";
import { useProgress } from "@/game/ProgressContext";
import { getLevel, getAreaName, ITEM_NAMES, EDIBLE, LEVELS } from "@/game/levels";
import type { LevelId } from "@/game/levels";
import { nearestItem, dist, isInDanger } from "@/game/engine";
import World from "@/components/game/World";
import Raccoon, { RaccoonDrawing } from "@/components/game/Raccoon";
import { ItemArt, Icon } from "@/components/game/Icons";
import { Stick, Action } from "@/components/game/Controls";
import { C, display, sans, timeLabel } from "@/components/game/theme";
export default function GameRoute() {
  const params = useLocalSearchParams<{ level: string }>();
  const level = getLevel(params.level);
  return <Game key={level.id} levelId={level.id} />;
}
function Game({ levelId }: { levelId: LevelId }) {
  const level = getLevel(levelId);
  const { height } = useWindowDimensions();
  const compact = height < 550;
  const insets=useSafeAreaInsets();
  const controls=controlLayout(insets,compact);
  const progress = useProgress();
  const g = useGame(level.id, progress.complete);
  const { run, clock, openModal } = g;
  const preview = run.status === "preview";
  const item = nearestItem(run);
  const danger = isInDanger(run);
  const portal = portals(run.level,run.area).find((p) => dist(p, run.player) < 95);
  const groups = Array.from(new Set(level.items.map((i) => i.kind)));
  const [skipped, setSkipped] = useState(false);
  const resultReady =
    run.status === "success" ||
    skipped ||
    (g.outcomeAt > 0 && clock - g.outcomeAt >= 3);
  const retry = () => {
    setSkipped(false);
    g.retry();
  };
  const result = run.status === "success" || run.status === "evicted";

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      openModal("abandon");
      return true;
    });
    return () => sub.remove();
  }, [openModal]);
  const home = () => router.replace("/");
  const terminalText =
    run.reason === "no-innocence"
      ? "NOT AGAIN."
      : run.status === "success"
        ? ["dorm", "library"].includes(run.level)
          ? "A little more like home."
          : "The perfect crime."
        : run.level === "dorm"
          ? "WASTED."
          : run.level === "library"
            ? "SHUSHED."
            : "BUSTED.";
  const objectives = (
    <>
      {groups.map((kind) => {
        const total = level.items.filter((i) => i.kind === kind).length,
          have = level.items.filter(
            (i) => i.kind === kind && run.collected.includes(i.id),
          ).length;
        return (
          <View key={kind} style={s.objective} accessibilityLabel={`${ITEM_NAMES[kind]}: ${have} of ${total}`}>
            <Svg width="25" height="25" viewBox="-40 -40 80 80"><ItemArt kind={kind}/></Svg>
            <Text style={[s.objectiveCount, have === total && {color:C.green}]}>{have}/{total}</Text>
          </View>
        );
      })}
    </>
  );
  return (
    <View style={[s.root,{paddingLeft:insets.left,paddingRight:insets.right,paddingTop:insets.top}]}>
      <View style={[s.hud, compact && { height: 47, paddingHorizontal: 18 }]}>
        <Pressable
          onPress={() => g.openModal("abandon")}
          style={s.back}
          accessibilityLabel="Return home"
        >
          <Icon name="home" size={19} color={C.paper} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[s.location, compact && { fontSize: 17 }]}>
            {level.name}
            <Text style={{ color: C.gold }}> ·</Text>
          </Text>
          <Text style={[s.area, compact && { fontSize: 11 }]}>
            {getAreaName(run.level,run.area).split(" · ")[1]?.toUpperCase()}
          </Text>
        </View>
        <View style={s.energy}>
          <Icon name="energy" size={15} color={C.gold} />
          <View style={s.energyTrack}>
            <View style={[s.energyFill, { width: `${run.energy}%` }]} />
          </View>
          <Text style={s.energyNumber}>{Math.ceil(run.energy)}</Text>
        </View>
        <View
          style={[
            s.timer,
            run.remaining < 30 && { backgroundColor: "#724c44" },
          ]}
        >
          <Text style={[s.timerLabel, compact && { fontSize: 11 }]}>
            BEFORE EVICTION
          </Text>
          <Text style={[s.timerValue, compact && { fontSize: 22 }]}>
            {timeLabel(run.remaining)}
          </Text>
        </View>
        <Pressable
          style={s.hudButton}
          onPress={() => g.openModal("pouch")}
          accessibilityLabel="Open pouch"
          testID="open-pouch"
        >
          <Icon name="bag" size={21} color={C.cream} />
        </Pressable>
        <Pressable
          style={s.hudButton}
          onPress={() => g.openModal("pause")}
          accessibilityLabel="Pause game"
          testID="pause-game"
        >
          <Icon name="pause" size={20} color={C.cream} />
        </Pressable>
      </View>
      <View
        style={[
          s.main,
          compact && { paddingHorizontal: 12, paddingTop: 0, gap: 4 },
        ]}
      >
        <View pointerEvents="none" style={s.sceneCaption} testID="gameplay-caption">
          {preview ? (
            <View pointerEvents="none" style={s.previewBanner} accessibilityLiveRegion="polite" testID="round-preview">
              <Text style={s.previewCount}>{Math.ceil(run.previewRemaining)}</Text>
              <View>
                <Text style={s.previewTitle}>Look around.</Text>
                <Text style={s.previewBody}>Nobody can catch you. Play starts at zero.</Text>
              </View>
            </View>
          ) : <View pointerEvents="none" style={s.sceneNote}>
            <Text style={s.sceneNoteText}>
              {run.elapsed < run.eventUntil
                ? run.event
                : item
                  ? `Hold Grab · ${ITEM_NAMES[item.kind]}`
                  : portal
                    ? `Keep walking ${portal.direction===1?"right":"left"} to change rooms`
                    : run.area === "outside"
                      ? "Walk right to enter. No door button needed."
                      : "Tap a glowing item to walk over. Hold Grab to collect."}
            </Text>
          </View>}
        </View>
        <View style={s.scene}>
          <World run={run} clock={clock} change={g.sceneChange} onWalk={g.walkTo} onPortal={g.goTo} />
          <Pressable style={s.questRibbon} onPress={() => g.openModal("pouch")} accessibilityLabel="Heist checklist. Open pouch for details.">{objectives}</Pressable>
          <View pointerEvents="none" style={s.sceneTag}>
            <View style={s.tagDot} />
            <Text style={s.sceneTagText}>
              {preview ? "SAFE PREVIEW · CLOCK PAUSED" : run.hidden
                ? "UNDERCOVER"
                : run.innocent
                  ? "INNOCENCE: CONVINCING"
                  : run.exposure > 0
                    ? "SOMEONE IS LOOKING"
                    : run.area === "outside"
                      ? "A MOMENT OF PEACE"
                      : "KEEP IT LOW-KEY"}
            </Text>
          </View>
          {run.exposure > 0 && (
            <View pointerEvents="none" style={s.warning}>
              <Icon name="eye" color="#ffe5d9" size={19} />
              <Text style={s.warningText}>
                HIDE OR LOOK INNOCENT · {(3 - run.exposure).toFixed(1)}s
              </Text>
            </View>
          )}

        </View>

      </View>
      <View
        pointerEvents={preview ? "none" : "auto"}
        style={[
          s.controls,
          preview && {opacity:0.4},
          {height:controls.height,paddingHorizontal:controls.sidePadding,paddingTop:6,paddingBottom:controls.bottomPadding},
        ]}
      >
        <View style={s.move}>
          <Stick onMove={g.direction} small={compact} enabled={run.status==="playing"&&!g.modal}/>
          {!compact && (
            <View>
              <Text style={s.controlLabel}>SOFT FOOTSTEPS</Text>
              <Text style={s.controlHint}>WASD / arrow keys</Text>
            </View>
          )}
        </View>
        <View style={[s.controlsHint, compact && { display: "none" }]}>
          <Text style={s.controlLabel}>
            {run.working
              ? "IMPORTANT RACCOON BUSINESS"
              : run.innocent
                ? "AN ANGEL. AN INNOCENT ANGEL."
                : "SMALL PAWS. NO WITNESSES."}
          </Text>
          <Text style={s.controlHint}>
            {run.working
              ? "Keep holding. Nearly yours."
              : "Pause and take a look in your pouch anytime."}
          </Text>
        </View>
        <View style={s.actions}>
          <Action
            name="hand"
            label="Grab"
            shortcut="HOLD SPACE"
            onHold={g.collect}
            active={run.working}
            small={compact}
            primary
          />
          <Action
            name="hide"
            label={run.hidden ? "Come out" : "Hide / dodge"}
            shortcut="R"
            onPress={g.hide}
            active={run.hidden}
            small={compact}
          />
          <Action
            name="sparkle"
            label={run.innocenceLeft > 0 ? "Who, me?" : "No more lies"}
            shortcut={
              run.innocenceTime > 0
                ? `${run.innocenceTime.toFixed(1)}s TO ESCAPE`
                : danger
                  ? "E · GET OUT OF TROUBLE"
                  : "SAFE · TOKEN SAVED"
            }
            uses={run.innocenceLeft}
            onHold={g.innocent}
            active={run.innocenceTime > 0}
            small={compact}
          />
        </View>
      </View>
      {progress.saveError && (
        <Pressable onPress={progress.retrySave} style={s.saveError}>
          <Text style={{ color: C.cream }}>
            Progress could not be saved. Tap to retry.
          </Text>
        </Pressable>
      )}
      {(run.status === "ready" || g.modal || result) && (
        <View style={s.overlay}>
          {run.status === "ready" ? (
            <View style={[s.modal, compact && s.compactModal]}>
              <View style={[s.modalArt, compact && { display: "none" }]}>
                <Raccoon
                  size={compact ? 125 : 165}
                  mood="idle"
                  time={clock}
                />
              </View>
              <Text style={s.eyebrow}>
                MISSION 0{LEVELS.indexOf(level) + 1} · {level.minutes} MINUTES
              </Text>
              <Text style={[s.modalTitle, compact && { fontSize: 27 }]}>
                {level.name}, meet raccoon.
              </Text>
              <Text style={s.modalBody}>{level.task}</Text>
              <View style={s.instructions}>
                <Text style={s.instruction}>
                  <Text style={{ fontWeight: "700" }}>Move</Text> with the pad,
                  WASD, or tap an item. Walk across room edges to continue.
                </Text>
                <Text style={s.instruction}>
                  <Text style={{ fontWeight: "700" }}>Hold Grab</Text> near
                  treasures. Stop when people look.
                </Text>
                <Text style={s.instruction}>
                  <Text style={{ fontWeight: "700" }}>
                    Hide or use Who, me? (2 passes per heist)
                  </Text>{" "}
                  to escape suspicion.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Start heist"
                testID="start-heist"
                style={s.primary}
                onPress={g.start}
              >
                <Text style={s.primaryText}>START · 5-SECOND PREVIEW</Text>
                <Icon name="arrow" color={C.ink} size={19} />
              </Pressable>
              <Pressable onPress={home}>
                <Text style={s.secondaryText}>Back to my dumpster</Text>
              </Pressable>
            </View>
          ) : result ? (
            <View style={[s.modal, compact && s.compactModal]}>
              <View style={[s.resultArt, compact && { height: 100 }]}>
                {run.status === "success" ? (
                  <Raccoon
                    size={compact ? 110 : 165}
                    time={clock}
                    mood={run.level === "dining" ? "sleep" : "success"}
                    croissant={run.level === "dining"}
                  />
                ) : (
                  <Svg width="260" height="155" viewBox="0 0 400 220">
                    <G
                      transform={`translate(${95 - Math.max(0, Math.min(2, clock - g.outcomeAt) - 1.2) * 200},-25) scale(.8)`}
                    >
                      <RaccoonDrawing mood="caught" time={clock} />
                    </G>
                    {run.level === "library" && clock - g.outcomeAt < 1.7 && (
                      <G
                        transform={`translate(${270 + Math.sin(clock * 16) * 15},145)`}
                      >
                        <Path
                          d="M-34 -8 L18 -8 Q44 -6 31 10 L-5 21 L-40 10Z"
                          fill="#e1b498"
                          stroke="#836756"
                          strokeWidth="3"
                        />
                        <Path
                          d="M-59 -7 L-77 -21 M-59 2 L-82 4 M-56 12 L-72 28"
                          stroke="#dbb376"
                          strokeWidth="4"
                        />
                      </G>
                    )}
                  </Svg>
                )}
              </View>
              <Text
                style={[
                  s.eyebrow,
                  { color: run.status === "success" ? C.green : C.red },
                ]}
              >
                {run.status === "success"
                  ? "AN EXCELLENT LITTLE CRIME"
                  : run.reason === "timeout"
                    ? "TIME RAN OUT"
                    : "THEY NOTICED THE RACCOON"}
              </Text>
              <Text style={[s.modalTitle, compact && { fontSize: 33 }]}>
                {terminalText}
              </Text>
              <Text style={s.modalBody}>
                {run.reason === "no-innocence"
                  ? "The big eyes worked twice. This time, they remembered you."
                  : run.status === "success"
                    ? level.reward
                    : run.level === "dorm"
                      ? "The students screamed. You fled. The cushions remain."
                      : run.level === "library"
                        ? "A librarian deployed the ultimate “shhh.” Your dignity will recover."
                        : "Dining staff have questions. You are unavailable for comment."}
              </Text>
              {resultReady ? (
                <>
                  <Pressable
                    style={s.primary}
                    onPress={() => {
                      if (run.status === "evicted") retry();
                      else if (run.level === "dining") home();
                      else
                        router.replace({
                          pathname: "/game",
                          params: {
                            level: LEVELS[LEVELS.indexOf(level) + 1].id,
                          },
                        });
                    }}
                    accessibilityLabel={
                      run.status === "evicted" ? "Retry heist" : "Continue"
                    }
                  >
                    <Text style={s.primaryText}>
                      {run.status === "evicted"
                        ? "ONE MORE LITTLE ATTEMPT"
                        : run.level === "dining"
                          ? "HOME, SWEET DUMPSTER"
                          : "ON TO THE NEXT LITTLE CRIME"}
                    </Text>
                    <Icon name="arrow" color={C.ink} size={19} />
                  </Pressable>
                  <View style={s.resultLinks}>
                    <Pressable onPress={home}>
                      <Text style={s.secondaryText}>Back home</Text>
                    </Pressable>
                    {run.status === "success" && (
                      <Pressable onPress={retry}>
                        <Text style={s.secondaryText}>Play again</Text>
                      </Pressable>
                    )}
                  </View>
                </>
              ) : (
                <Pressable onPress={() => setSkipped(true)}>
                  <Text style={s.secondaryText}>Skip dramatic exit →</Text>
                </Pressable>
              )}
            </View>
          ) : g.modal === "pouch" ? (
            <View style={[s.modal, compact && s.compactModal]}>
              <View style={s.modalHeading}>
                <View>
                  <Text style={s.eyebrow}>PERSONAL PROPERTY, ALLEGEDLY</Text>
                  <Text style={s.modalTitle}>The little pouch.</Text>
                </View>
                <Pressable
                  onPress={() => g.openModal(null)}
                  accessibilityLabel="Close pouch"
                >
                  <Icon name="close" size={25} color={C.cream} />
                </Pressable>
              </View>
              <Text style={s.modalBody}>
                The clock is paused. Enjoy your questionable inventory.
              </Text>
              <ScrollView
                style={{ maxHeight: compact ? 125 : 260, width: "100%" }}
              >
                <View style={s.pouchGrid}>
                  {run.collected.length === 0 ? (
                    <Text style={s.modalBody}>
                      An empty pouch. An abundance of ambition.
                    </Text>
                  ) : (
                    level.items
                      .filter((i) => run.collected.includes(i.id))
                      .map((i) => (
                        <View key={i.id} style={s.pouchItem}>
                          <Svg width="42" height="42" viewBox="-40 -40 80 80">
                            <ItemArt kind={i.kind} color={i.color} />
                          </Svg>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{
                                color: C.cream,
                                fontFamily: sans,
                                fontWeight: "700",
                              }}
                            >
                              {ITEM_NAMES[i.kind]}
                            </Text>
                            <Text style={{ color: C.muted, fontSize: 10 }}>
                              {run.eaten.includes(i.id)
                                ? "Enjoyed. Objective still counts."
                                : i.kind === "croissant"
                                  ? "For hugging. Not for eating."
                                  : "Safely acquired."}
                            </Text>
                          </View>
                          {EDIBLE.includes(i.kind) &&
                            !run.eaten.includes(i.id) && (
                              <Pressable
                                onPress={() => g.eat(i.id)}
                                style={s.eat}
                              >
                                <Text
                                  style={{
                                    color: C.ink,
                                    fontSize: 12,
                                    fontWeight: "700",
                                  }}
                                >
                                  EAT +30
                                </Text>
                              </Pressable>
                            )}
                        </View>
                      ))
                  )}
                </View>
              </ScrollView>
              <Pressable style={s.primary} onPress={() => g.openModal(null)}>
                <Text style={s.primaryText}>BACK TO BUSINESS</Text>
                <Icon name="arrow" color={C.ink} size={19} />
              </Pressable>
            </View>
          ) : (
            <View style={[s.modal, compact && s.compactModal]}>
              <Raccoon
                size={compact ? 100 : 150}
                mood={g.modal === "abandon" ? "innocent" : "idle"}
                time={clock}
              />
              <Text style={s.eyebrow}>
                {g.modal === "abandon"
                  ? "A STRATEGIC RETREAT?"
                  : "A VERY NECESSARY BREATHER"}
              </Text>
              <Text style={s.modalTitle}>
                {g.modal === "abandon" ? "Head home?" : "Paws for a moment."}
              </Text>
              <Text style={s.modalBody}>
                {g.modal === "abandon"
                  ? "This run’s treasures will stay behind. Previous victories are safe."
                  : "Even extremely small criminals deserve a break. Your timer is paused."}
              </Text>
              <Pressable
                style={s.primary}
                onPress={() => g.openModal(null)}
                accessibilityLabel="Resume game"
              >
                <Text style={s.primaryText}>KEEP THE HEIST GOING</Text>
                <Icon name="arrow" color={C.ink} size={19} />
              </Pressable>
              <Pressable onPress={home}>
                <Text style={s.secondaryText}>
                  {g.modal === "abandon"
                    ? "Abandon this run and go home"
                    : "Abandon run / back home"}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  hud: {
    height: 76,
    paddingHorizontal: 27,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  back: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#515e4f",
    borderRadius: 4,
  },
  location: {
    fontFamily: display,
    fontSize: 25,
    fontWeight: "400",
    color: C.cream,
  },
  area: {
    fontFamily: sans,
    fontSize: 11,
    letterSpacing: 0.2,
    color: C.muted,
    marginTop: 2,
  },
  energy: { flexDirection: "row", alignItems: "center", gap: 7 },
  energyTrack: {
    width: 70,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#505d4c",
    overflow: "hidden",
  },
  energyFill: { height: 5, backgroundColor: C.green },
  energyNumber: { fontSize: 10, fontFamily: sans, color: C.paper, width: 23 },
  timer: {
    backgroundColor: "#38443a",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 4,
    alignItems: "center",
    minWidth: 115,
  },
  timerLabel: {
    fontFamily: sans,
    fontSize: 11,
    color: C.muted,
    letterSpacing: 0.3,
  },
  timerValue: {
    fontFamily: display,
    color: C.gold,
    fontSize: 29,
    fontWeight: "400",
  },
  hudButton: { padding: 7 },
  main: {
    flex: 1,
    flexDirection: "column",
    gap: 6,
    paddingHorizontal: 25,
    paddingTop: 3,
  },
  scene: {
    flex: 1,
    backgroundColor: "#233039",
    borderWidth: 1,
    borderColor: "#686b5c",
    borderRadius: 4,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
  },
  sceneTag: {
    position: "absolute",
    top: 13,
    left: 14,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    backgroundColor: "#f0eadc",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 3,
    opacity: 0.94,
  },
  tagDot: { height: 4, width: 4, borderRadius: 2, backgroundColor: "#91a285" },
  sceneTagText: {
    fontSize: 13,
    fontFamily: sans,
    letterSpacing: 0,
    color: C.ink,
    fontWeight: "700",
  },
  sceneCaption: {
    height: 44,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  sceneNote: {
    alignSelf: "center",
    maxWidth: "90%",
    backgroundColor: "#f0eadcea",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 3,
  },
  previewBanner: {
    alignSelf:"center", maxWidth:"100%",
    flexDirection:"row", alignItems:"center", gap:14,
    backgroundColor:"#f0e5ceeF", borderWidth:2, borderColor:"#bda578",
    paddingVertical:2, paddingHorizontal:14, borderRadius:4,
  },
  previewCount: {fontFamily:display,fontSize:32,lineHeight:36,color:C.ink,minWidth:25,textAlign:"center"},
  previewTitle: {fontFamily:display,fontSize:18,lineHeight:20,color:C.ink},
  previewBody: {fontFamily:sans,fontSize:13,lineHeight:16,color:"#536450"},
  sceneNoteText: {
    fontFamily: sans,
    color: "#445347",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  warning: {
    position: "absolute",
    top: 48,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 7,
    backgroundColor: "#b87568",
    borderRadius: 4,
  },
  warningText: {
    fontFamily: sans,
    color: "#fff3e5",
    fontSize: 11,
    fontWeight: "700",
  },
  eyebrow: {
    fontFamily: sans,
    color: C.gold,
    fontSize: 11,
    letterSpacing: 0.2,
    fontWeight: "700",
    marginBottom: 9,
  },
  questRibbon: {
    position:"absolute", right:10, top:10, flexDirection:"row", gap:5,
    backgroundColor:"#25332fe8", borderWidth:1, borderColor:"#7e8067",
    borderRadius:3, paddingHorizontal:8, paddingVertical:4,
  },
  objective: { alignItems:"center", minWidth:29 },
  objectiveCount: { fontFamily:sans, fontSize:12, fontWeight:"700", color:C.paper },
  controls: {
    height: 104,
    paddingHorizontal: 30,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  move: { flexDirection: "row", alignItems: "center", gap: 15 },
  controlLabel: {
    fontSize: 11,
    letterSpacing: 0.3,
    color: C.paper,
    fontFamily: sans,
    fontWeight: "700",
  },
  controlHint: {
    fontSize: 12,
    color: "#87937e",
    fontFamily: sans,
    marginTop: 5,
  },
  controlsHint: { alignItems: "center", flex: 1 },
  actions: { flexDirection: "row", gap: 9 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#19231fe8",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modal: {
    width: "100%",
    maxWidth: 530,
    maxHeight: "96%",
    padding: 29,
    backgroundColor: "#354136",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#5e6b54",
    alignItems: "center",
  },
  compactModal: {
    maxWidth: 580,
    padding: 12,
    maxHeight: "99%",
    borderRadius: 5,
  },
  modalArt: {
    height: 162,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -17,
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: display,
    fontSize: 36,
    color: C.cream,
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 9,
  },
  modalBody: {
    fontFamily: sans,
    fontSize: 14,
    lineHeight: 20,
    color: "#c1c7b3",
    textAlign: "center",
    marginBottom: 11,
  },
  instructions: {
    padding: 11,
    backgroundColor: "#2e382f",
    width: "100%",
    borderRadius: 4,
    gap: 6,
    marginBottom: 11,
  },
  instruction: {
    fontFamily: sans,
    fontSize: 13,
    color: "#bdc6ad",
    lineHeight: 17,
  },
  primary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    backgroundColor: "#dfc48f",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 4,
    width: "100%",
  },
  primaryText: {
    color: C.ink,
    fontFamily: sans,
    fontSize: 12,
    letterSpacing: 0.3,
    fontWeight: "700",
  },
  secondaryText: {
    fontFamily: sans,
    color: "#aab79b",
    fontSize: 11,
    marginTop: 11,
    padding: 3,
  },
  resultArt: { height: 172, alignItems: "center", justifyContent: "center" },
  resultLinks: { flexDirection: "row", gap: 40 },
  modalHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    alignItems: "center",
  },
  pouchGrid: { width: "100%", gap: 8, paddingBottom: 14 },
  pouchItem: {
    width: "100%",
    padding: 10,
    borderRadius: 4,
    backgroundColor: "#2b352c",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  eat: { padding: 8, backgroundColor: "#b9c49e", borderRadius: 8 },
  saveError: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 9,
    backgroundColor: "#865b53",
    alignItems: "center",
  },
});
