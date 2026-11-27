import React, { useMemo, useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import type { GestureResponderEvent, PointerEvent as NativePointerEvent } from "react-native";
import { createStickController, RESTING_STICK } from "@/game/touchControls";
import type { StickTouch } from "@/game/touchControls";
import { Icon } from "./Icons";
import { C, sans } from "./theme";
export function Stick({onMove,small=false,enabled=true}:{
  onMove:(x:number,y:number)=>void;small?:boolean;enabled?:boolean;
}) {
  const size=small?96:112,plate=size-16;
  const [position,setPosition]=useState(RESTING_STICK);
  const controller=useMemo(()=>createStickController(size,state=>{
    setPosition(state);
    onMove(state.x,state.y);
  }),[size,onMove]);
  useEffect(()=>{
    if(!enabled)controller.cancel();
    return ()=>controller.cancel();
  },[controller,enabled]);
  const nativeHandlers={
    onTouchStart:(event:GestureResponderEvent)=>{if(enabled)controller.begin(event.nativeEvent);},
    onTouchMove:(event:GestureResponderEvent)=>{if(enabled)controller.move(event.nativeEvent.touches);},
    onTouchEnd:(event:GestureResponderEvent)=>controller.end(event.nativeEvent.changedTouches,event.nativeEvent.touches),
    onTouchCancel:()=>controller.cancel(),
  };
  const pointerTouch=(event:NativePointerEvent):StickTouch=>{
    const p=event.nativeEvent;
    return {identifier:p.pointerId,pageX:p.pageX,pageY:p.pageY,locationX:p.offsetX,locationY:p.offsetY};
  };
  const webHandlers={
    onPointerDown:(event:NativePointerEvent)=>{
      if(!enabled||event.nativeEvent.pointerType==="mouse"&&event.nativeEvent.button!==0)return;
      if(controller.begin(pointerTouch(event))){
        // react-native-web forwards this handler to a DOM element.
        const element=(event as unknown as {currentTarget:HTMLElement}).currentTarget;
        element.setPointerCapture(event.nativeEvent.pointerId);
      }
    },
    onPointerMove:(event:NativePointerEvent)=>{if(enabled)controller.move([pointerTouch(event)]);},
    onPointerUp:(event:NativePointerEvent)=>controller.release(event.nativeEvent.pointerId),
    onPointerCancel:(event:NativePointerEvent)=>controller.release(event.nativeEvent.pointerId),
    onLostPointerCapture:(event:NativePointerEvent)=>controller.release(event.nativeEvent.pointerId),
  };
  const webStyle=Platform.OS==="web"?{touchAction:"none" as const,userSelect:"none" as const}:{};
  return <View
    style={[{width:size,height:size,alignItems:"center",justifyContent:"center"},webStyle]}
    {...(Platform.OS==="web"?webHandlers:nativeHandlers)}
    accessibilityLabel="Movement joystick. Drag to move, release to stop."
    testID="joystick"
  >
    <View pointerEvents="none" style={[s.stick,{width:plate,height:plate,borderRadius:plate/2}]}>
      <Text style={[s.arrow,{top:3}]}>⌃</Text>
      <Text style={[s.arrow,{bottom:2,transform:[{rotate:"180deg"}]}]}>⌃</Text>
      <View style={[s.knob,{transform:[{translateX:position.knobX},{translateY:position.knobY}]}]}/>
    </View>
  </View>;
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
