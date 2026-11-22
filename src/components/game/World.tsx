import React, { useState, useCallback } from "react";
import { View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { INITIAL_VIEWPORT, stableViewport } from "@/game/camera";
import type { Viewport } from "@/game/camera";
import Svg, { G, Path, Rect, Ellipse, Circle, Text, Defs, ClipPath } from "react-native-svg";
import { ROOM_ORIGINS, stageFrame, sceneProgress, easeScene } from "@/game/scenes";
import type { SceneChange } from "@/game/scenes";
import { RoomBackground } from "./Rooms";
import { RoomShell, Foreground, RoomPlaque, StageBackdrop, Circulation } from "./Architecture";
import { RaccoonDrawing, RACCOON_ANCHOR, RACCOON_WORLD_SCALE } from "./Raccoon";
import type { Mood } from "./Raccoon";
import { ItemArt } from "./Icons";
import Student from "./Students";
import { getLevel, getAreaName } from "@/game/levels";
import type { Point, AreaId, LevelId } from "@/game/levels";
import { nearestItem, patrols, visibleTo, dist } from "@/game/engine";
import type { Run } from "@/game/engine";
import { portals } from "@/game/useGame";
import type { Portal } from "@/game/useGame";
import { sans } from "./theme";
type Actions = {onWalk:(p:Point)=>void;onPortal:(p:Portal)=>void};
type SceneProps = Actions & {run:Run;clock:number;change?:SceneChange|null};

export default function World(props:SceneProps) {
  const [viewport,setViewport]=useState(INITIAL_VIEWPORT);
  const measure=useCallback(({nativeEvent:{layout}}:LayoutChangeEvent)=>{
    setViewport(previous=>stableViewport(previous,layout.width,layout.height));
  },[]);
  return <View onLayout={measure} style={{flex:1,alignSelf:"stretch",position:"relative",overflow:"hidden"}}>
    <View style={{position:"absolute",left:0,top:0,right:0,bottom:0}} pointerEvents={props.change||props.run.status!=="playing"?"none":"auto"}>
      <SceneDrawing {...props} viewport={viewport}/>
    </View>
  </View>;
}
const Backdrop=React.memo(function Backdrop({level,area}:{level:LevelId;area:AreaId}){
  return <G><RoomBackground level={level} area={area}/></G>;
});
export function SceneDrawing({run,clock,change,viewport=INITIAL_VIEWPORT,onWalk,onPortal}:SceneProps & {viewport?:Viewport}){
  const frame=stageFrame(viewport,run.area,change,clock);
  const t=change?easeScene(sceneProgress(change.startedAt,clock)):1;
  const level=getLevel(run.level);
  return <Svg width="100%" height="100%" viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`} preserveAspectRatio="xMidYMid meet" testID="game-world">
    <StageBackdrop/>
    {level.areas.filter(area => Math.abs(level.areas.indexOf(area)-level.areas.indexOf(run.area)) <= 1 || area === change?.previous.area).map(area=>{
      const active=area===run.area;
      const exiting=change?.previous.area===area;
      const opacity=active?.24+.76*t:exiting?1-.76*t:.24;
      const origin=ROOM_ORIGINS[area];
      const occupant=active?run:exiting?change.previous:null;
      return <G key={area} transform={`translate(${origin.x},${origin.y})`} opacity={opacity}>
        <Defs><ClipPath id={`room-clip-${area}`}><Rect width={1000} height={585}/></ClipPath></Defs>
        <G clipPath={`url(#room-clip-${area})`}><Backdrop level={run.level} area={area}/></G>
        {area!=="outside"&&<RoomShell level={run.level} playerX={occupant?.player.x} active={!!occupant}/>}
        {area!=="outside"&&<Circulation hasNext={level.areas.indexOf(area)<level.areas.length-1}/>}
        <RoomPlaque title={getAreaName(run.level,area).split(" · ")[1] ?? "Entrance"} subtitle={area==="outside"?"Walk right to enter.":`${level.areas.indexOf(area)} / ${level.areas.length-1} • Walk across either edge to change rooms.`}/>
        {occupant&&<G opacity={active?t:1-t}><RoomActors run={occupant} clock={active?clock:change!.startedAt} onWalk={onWalk} onPortal={onPortal}/></G>}
        {area!=="outside"&&occupant&&<Foreground playerX={occupant.player.x} playerY={occupant.player.y}/>}
      </G>;
    })}
  </Svg>;
}
function RoomActors({run,clock,onWalk,onPortal}:SceneProps){
  const level = getLevel(run.level);
  const near = nearestItem(run);
  const npcs = patrols(run);
  const mood: Mood =
    run.status === "evicted"
      ? "caught"
      : run.status === "success"
        ? "success"
      : run.hidden
        ? "hidden"
        : run.innocent
          ? "innocent"
          : run.dash > 0
            ? "dash"
          : run.exposure > 0 || run.remaining < 30
            ? "panic"
            : run.working
              ? "work"
              : run.moving
                ? "walk"
                : "idle";
  const sorted = [
    ...npcs.map((p) => ({ type: "npc" as const, y: p.y, p })),
    { type: "player" as const, y: run.player.y },
  ].sort((a, b) => a.y - b.y);
  return <G>
      {npcs.filter(p=>p.alert!==false).map((p) => (
        <Path
          key={`cone-${p.id}`}
          d={`M${p.x} ${p.y} L${p.x + p.direction * 245} ${p.y - 125} L${p.x + p.direction * 245} ${p.y + 125}Z`}
          fill={visibleTo(run, p) ? "#d88a78" : "#f5dba1"}
          opacity={visibleTo(run, p) ? 0.18 : 0.1}
        />
      ))}
      {level.items
        .filter((i) => i.area === run.area && !run.collected.includes(i.id))
        .map((i) => (
          <G
            key={i.id}
            transform={`translate(${i.x},${i.y - 12})`}
            onPress={() => onWalk(i)}
            testID={`pickup-${i.id}`}
            accessible
            accessibilityLabel={`Walk to ${i.kind}`}
          >
            <Ellipse
              cy="21"
              rx="38"
              ry="12"
              fill="#f2d8a0"
              opacity={0.2 + 0.12 * Math.sin(clock * 4)}
            />
            <Circle
              cy="-2"
              r={near?.id === i.id ? 45 : 39}
              fill="#fff0c9"
              opacity={near?.id === i.id ? 0.45 : 0.16}
            />
            <G transform={`translate(0,${Math.sin(clock * 3 + i.x) * 2})`}>
              <ItemArt kind={i.kind} color={i.color} />
            </G>
            {near?.id === i.id && (
              <>
                <Rect
                  x="-42"
                  y="-66"
                  width="84"
                  height="25"
                  rx="12"
                  fill="#344b43"
                />
                <Text
                  y="-49"
                  fontSize="12"
            fontFamily={sans}
                  textAnchor="middle"
                  fill="#fff5de"
                  fontWeight="700"
                >
                  HOLD GRAB
                </Text>
              </>
            )}
            {(run.work[i.id] ?? 0) > 0 && (
              <>
                <Rect
                  x="-28"
                  y="34"
                  width="56"
                  height="6"
                  rx="3"
                  fill="#596b5a"
                />
                <Rect
                  x="-28"
                  y="34"
                  width={56 * (run.work[i.id] / i.seconds)}
                  height="6"
                  rx="3"
                  fill="#e6be73"
                />
              </>
            )}
          </G>
        ))}
      {portals(run.level,run.area).map((p) => (
        <G
          key={p.id}
          transform={`translate(${p.x},${p.y - 8})`}
          onPress={() => onPortal(p)}
          testID={`portal-${p.id}`}
          accessible
          accessibilityLabel={p.label}
        >
          <Path d={p.direction===1?"M-10 -16 L5 0 L-10 16 M4 -16 L19 0 L4 16":"M10 -16 L-5 0 L10 16 M-4 -16 L-19 0 L-4 16"} stroke="#dbd8bd" strokeWidth={4} fill="none" opacity=".7"/>
          <Text y={38} textAnchor="middle" fontSize={13} fontFamily={sans} fill="#425b4c">{p.label}</Text>
        </G>
      ))}
      {sorted.map((a) =>
        a.type === "npc" ? (
          <Student
            key={`person-${a.p.id}`}
            p={a.p}
            alarm={visibleTo(run, a.p)}
            fade={a.p.y>run.player.y&&dist(a.p,run.player)<110}
          />
        ) : (
          <G
            key="player"
            transform={`translate(${run.player.x - RACCOON_ANCHOR.x * RACCOON_WORLD_SCALE},${run.player.y - RACCOON_ANCHOR.y * RACCOON_WORLD_SCALE}) scale(${RACCOON_WORLD_SCALE})`}
          >
            <RaccoonDrawing
              mood={mood}
              time={run.status === "evicted" ? clock : run.elapsed}
              distance={run.walkDistance}
              facing={run.facing}
              working={run.working}
              moving={run.moving}
            />
          </G>
        ),
      )}
      {run.hidden && (
        <Text
          x={run.player.x}
          y={run.player.y - 150}
          textAnchor="middle"
          fill="#eff2dc"
          fontSize="15"
          fontFamily={sans}
          fontWeight="700"
        >
          totally invisible.
        </Text>
      )}
      {run.innocent && (
        <Text
          x={run.player.x}
          y={run.player.y - 153}
          textAnchor="middle"
          fill="#866079"
          fontSize="15"
          fontFamily={sans}
          fontWeight="700"
        >
          who, me?
        </Text>
      )}
      {run.exposure > 0 && (
        <Rect
          x="4"
          y="4"
          width="992"
          height="592"
          rx="12"
          fill="none"
          stroke="#d38379"
          strokeWidth={7 + Math.sin(clock * 8) * 3}
          opacity=".8"
        />
      )}
  </G>;
}
