import React, { useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, PanResponder } from "react-native";
import { Icon } from "./Icons";
import { C, sans } from "./theme";
export function Stick({
  onMove,
  small = false,
}: {
  onMove: (x: number, y: number) => void;
  small?: boolean;
}) {
  const size = small ? 68 : 87;
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const x = (e.nativeEvent.locationX - size / 2) / (size / 3),
            y = (e.nativeEvent.locationY - size / 2) / (size / 3),
            m = Math.max(1, Math.hypot(x, y));
          setKnob({ x: (x / m) * 16, y: (y / m) * 16 });
          onMove(x / m, y / m);
        },
        onPanResponderMove: (e) => {
          const x = (e.nativeEvent.locationX - size / 2) / (size / 3),
            y = (e.nativeEvent.locationY - size / 2) / (size / 3),
            m = Math.max(1, Math.hypot(x, y));
          setKnob({ x: (x / m) * 16, y: (y / m) * 16 });
          onMove(x / m, y / m);
        },
        onPanResponderRelease: () => {
          setKnob({ x: 0, y: 0 });
          onMove(0, 0);
        },
        onPanResponderTerminate: () => {
          setKnob({ x: 0, y: 0 });
          onMove(0, 0);
        },
      }),
    [onMove, size],
  );
  return (
    <View
      style={[s.stick, { width: size, height: size, borderRadius: size / 2 }]}
      {...responder.panHandlers}
      accessibilityLabel="Movement joystick"
      testID="joystick"
    >
      <Text style={[s.arrow, { top: 3 }]}>⌃</Text>
      <Text style={[s.arrow, { bottom: 2, transform: [{ rotate: "180deg" }] }]}>
        ⌃
      </Text>
      <View
        style={[
          s.knob,
          { transform: [{ translateX: knob.x }, { translateY: knob.y }] },
        ]}
      />
    </View>
  );
}
export function Action({
  name,
  label,
  shortcut,
  onHold,
  onPress,
  active = false,
  small = false,
  primary = false,
  uses,
}: {
  name: string;
  label: string;
  shortcut?: string;
  onHold?: (held: boolean) => void;
  onPress?: () => void;
  active?: boolean;
  small?: boolean;
  primary?: boolean;
  uses?: number;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        uses === undefined ? label : `${label}, ${uses} innocent passes left`
      }
      testID={`action-${name}`}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true);
        onHold?.(true);
      }}
      onPressOut={() => {
        setPressed(false);
        onHold?.(false);
      }}
      style={[
        s.action,
        small && { minWidth: 73, paddingVertical: 8, paddingHorizontal: 12 },
        primary && { backgroundColor: "#dfc48f", borderColor: "#edd7a7" },
        uses === 0 && { borderColor: "#9c7166" },
        (pressed || active) && {
          backgroundColor: primary ? "#cdb47d" : "#7c8d73",
          transform: [{ translateY: 2 }],
        },
      ]}
    >
      {uses !== undefined && (
        <View
          style={{
            position: "absolute",
            top: -7,
            right: 6,
            minWidth: 25,
            height: 22,
            borderRadius: 11,
            backgroundColor: uses > 0 ? C.rose : "#a47668",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 5,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: C.bg,
              fontWeight: "900",
              fontFamily: sans,
            }}
          >
            {uses}/2
          </Text>
        </View>
      )}
      <Icon
        name={name}
        size={small ? 18 : 24}
        color={primary ? C.ink : C.cream}
      />
      <View>
        <Text
          style={[
            s.actionLabel,
            { color: primary ? C.ink : C.cream },
            small && { fontSize: 14 },
          ]}
        >
          {label}
        </Text>
        {shortcut && !small && (
          <Text style={[s.key, { color: primary ? "#887950" : "#a5ad9a" }]}>
            {shortcut}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  stick: {
    backgroundColor: "#3a453b",
    borderWidth: 1,
    borderColor: "#596653",
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: { position: "absolute", fontSize: 17, color: "#85917e" },
  knob: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#9aab8e",
    borderWidth: 2,
    borderColor: "#bfccb0",
  },
  action: {
    minWidth: 116,
    paddingVertical: 13,
    paddingHorizontal: 17,
    borderRadius: 4,
    backgroundColor: "#3c493e",
    borderWidth: 2,
    borderColor: "#796c51",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  actionLabel: { fontFamily: sans, fontSize: 16, fontWeight: "700" },
  key: { fontFamily: sans, fontSize: 11, marginTop: 2, letterSpacing: 0.2 },
});
