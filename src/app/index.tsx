import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import Svg from "react-native-svg";
import { useProgress } from "@/game/ProgressContext";
import { useClock } from "@/game/useClock";
import { LEVELS } from "@/game/levels";
import HomeArt from "@/components/game/HomeArt";
import { RoomBackground } from "@/components/game/Rooms";
import { Icon } from "@/components/game/Icons";
import { C, display, sans, timeLabel } from "@/components/game/theme";
export default function Home() {
  const { width, height } = useWindowDimensions();
  const compact = height < 540;
  const portrait = width < 650 && width < height;
  const clock = useClock();
  const { progress, loaded, loadError, saveError, retrySave, reset } =
    useProgress();
  const finished = progress.completed.includes("dining");
  return (
    <View style={s.root}>
      <View style={[s.nav, compact && { height: 47, paddingHorizontal: 22 }]}>
        <View style={s.brand}>
          <View style={s.brandMark}>
            <Icon name="bag" size={18} color={C.bg} />
          </View>
          <Text style={s.brandName}>
            Evicted Raccoon<Text style={s.brandDot}>.</Text>
          </Text>
        </View>
        <Text style={[s.navTag, compact && { display: "none" }]}>A small campus caper</Text>
        <View style={s.night}>
          <View style={s.dot} />
          <Text style={s.nightText}>After hours</Text>
        </View>
      </View>
      <View
        style={[
          s.content,
          compact && { padding: 15, paddingTop: 0, gap: 22 },
          portrait && { flexDirection: "column" },
        ]}
      >
        <View style={[s.hero, portrait && { flex: 0.8 }]}>
          <HomeArt
            time={clock}
            sleep={finished}
            cushions={progress.completed.includes("dorm")}
            bedding={progress.completed.includes("library")}
          />
          <View style={s.heroCaption}>
            <Text style={[s.heroLine, compact && { fontSize: 22, lineHeight: 25 }]}>
              {finished
                ? "A croissant. A home. A life."
                : "Small paws. Big plans."}
            </Text>
            <Text style={s.heroEyebrow}>Pittsburgh, PA</Text>
          </View>
          <View style={s.heroSticker} accessibilityLabel={`${progress.completed.length} of 3 heists complete`}>
            <Icon name="sparkle" size={14} color={C.ink} />
            <Text style={s.stickerText}>
              {progress.completed.length}/3
            </Text>
          </View>
        </View>
        <View style={s.missions}>
          <Text
            style={[s.eyebrow, compact && { fontSize: 12, marginBottom: 4 }]}
          >
            Choose your next heist
          </Text>
          <Text
            numberOfLines={compact ? 1 : 2}
            adjustsFontSizeToFit={compact}
            minimumFontScale={0.78}
            style={[
              s.title,
              compact && { fontSize: 28, lineHeight: 32, marginBottom: 6 },
            ]}
          >
            {finished ? "You made it home." : "Make yourself at home."}
          </Text>
          <Text
            style={[
              s.subtitle,
              compact && { fontSize: 13, lineHeight: 18, marginBottom: 12 },
            ]}
          >
            {finished
              ? "Take a nap. Or commit a little more mischief."
              : compact ? "Three places. One cozy dumpster." : "Borrow cushions, gather bedding, and bring home a croissant."}
          </Text>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: compact ? 7 : 12, paddingBottom: 4 }}
          >
            {LEVELS.map((level, i) => {
              const done = progress.completed.includes(level.id);
              return (
                <Pressable
                  key={level.id}
                  testID={`level-${level.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Play ${level.name}`}
                  disabled={!loaded || loadError}
                  onPress={() =>
                    router.push({
                      pathname: "/game",
                      params: { level: level.id },
                    })
                  }
                  style={({ pressed }) => [
                    s.card,
                    {borderWidth:1,borderColor:"#c0ac86"},
                    compact && { height: 70, padding: 7 },
                    pressed && {
                      backgroundColor: "#f4ead6",
                      transform: [{ scale: 0.985 }],
                    },
                  ]}
                >
                  <View style={[s.thumb, compact && { width: 83 }]}>
                    <Svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 1000 600"
                      preserveAspectRatio="xMidYMid slice"
                    >
                      <RoomBackground level={level.id} area="floor1" />
                    </Svg>
                  </View>
                  <View style={{ flex: 1, gap: compact ? 1 : 4 }}>
                    <View style={s.cardTop}>
                      <Text style={[s.levelNum, { color: level.color }]}>
                        0{i + 1}
                      </Text>
                      <Text
                        style={[s.levelBuilding, compact && { fontSize: 11 }]}
                      >
                        {["Dorm lounge", "Library", "Dining hall"][i]}
                      </Text>
                    </View>
                    <Text style={[s.levelName, compact && { fontSize: 19, lineHeight: 23 }]}>
                      {level.name}
                    </Text>
                    <Text style={[s.caption, compact && { fontSize: 11, lineHeight: 14 }]}>
                      {done
                        ? `Best: ${timeLabel(progress.best[level.id] ?? 0)} left`
                        : level.caption}
                    </Text>
                  </View>
                  <View
                    style={[
                      s.cardAction,
                      {
                        backgroundColor: done
                          ? "#d1ddc8"
                          : "#e5d2a7",
                      },
                      compact && { width: 28, height: 28 },
                    ]}
                  >
                    <Icon
                      name={done ? "check" : "arrow"}
                      color={C.ink}
                      size={compact ? 16 : 20}
                    />
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={[s.footer, compact && { display: "none" }]}>
            <Icon name="eye" size={14} color={C.muted} />
            <Text style={s.footerText}>
              No witnesses. Just very good intentions.
            </Text>
          </View>
        </View>
      </View>
      {(loadError || saveError) && (
        <View style={s.error}>
          <Text style={{ color: C.cream, fontFamily: sans, flex: 1 }}>
            {loadError
              ? "We could not read your saved progress."
              : "Progress could not be saved."}
          </Text>
          <Pressable onPress={loadError ? reset : retrySave}>
            <Text style={{ color: C.gold, fontWeight: "700" }}>
              {loadError ? "START FRESH" : "RETRY SAVE"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  nav: {
    height: 83,
    paddingHorizontal: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: {
    width: 29,
    height: 31,
    borderRadius: 3,
    backgroundColor: C.rose,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
  },
  brandName: {
    fontFamily: display,
    fontWeight: "400",
    fontSize: 22,
    letterSpacing: -0.5,
    color: C.cream,
  },
  brandDot: { color: C.rose },
  navTag: {
    fontFamily: sans,
    fontSize: 13,
    letterSpacing: 0,
    color: "#999d8f",
  },
  night: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.gold },
  nightText: {
    fontSize: 12,
    color: C.paper,
    letterSpacing: 0,
    fontFamily: sans,
  },
  content: {
    flex: 1,
    padding: 30,
    paddingTop: 8,
    paddingBottom: 25,
    flexDirection: "row",
    gap: 38,
  },
  hero: {
    flex: 1,
    backgroundColor: "#eae3d8",
    borderRadius: 6,
    overflow: "hidden",
    position: "relative",
  },
  heroCaption: { position: "absolute", left: 22, top: 20, right: 94 },
  heroEyebrow: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: sans,
    fontWeight: "500",
    color: "#697565",
    marginTop: 5,
  },
  heroLine: {
    fontFamily: display,
    color: C.ink,
    fontSize: 27,
    lineHeight: 30,
    letterSpacing: -0.5,
    fontWeight: "400",
  },
  heroSticker: {
    position: "absolute",
    top: 20,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 4,
    backgroundColor: "#f2ead7",
  },
  stickerText: {
    fontFamily: sans,
    fontSize: 13,
    color: C.ink,
    letterSpacing: 0,
    fontWeight: "700",
  },
  missions: { flex: 1, justifyContent: "center", paddingVertical: 4 },
  eyebrow: {
    fontFamily: sans,
    color: C.gold,
    letterSpacing: 0,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  title: {
    fontFamily: display,
    color: C.cream,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1,
    fontWeight: "400",
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: sans,
    color: "#c6ccbd",
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 18,
  },
  card: {
    height: 114,
    padding: 11,
    backgroundColor: C.cream,
    borderRadius: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  thumb: {
    width: 118,
    height: "100%",
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#c3bead",
  },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  levelNum: { fontSize: 13, fontWeight: "700", fontFamily: sans },
  levelBuilding: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: "#7f8274",
    fontFamily: sans,
    fontWeight: "700",
  },
  levelName: {
    fontFamily: display,
    color: C.ink,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.4,
    fontWeight: "400",
  },
  caption: { fontFamily: sans, color: "#66715f", fontSize: 12, lineHeight: 16 },
  cardAction: {
    height: 36,
    width: 36,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: { flexDirection: "row", gap: 7, alignItems: "center", marginTop: 16 },
  footerText: { fontSize: 12, fontFamily: sans, color: C.muted },
  error: {
    padding: 14,
    backgroundColor: "#754d4b",
    flexDirection: "row",
    gap: 20,
    alignItems: "center",
  },
});
