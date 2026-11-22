import { sans } from "./theme";
import React from "react";
import {
  G,
  Path,
  Rect,
  Circle,
  Ellipse,
  Line,
  Text,
  Defs,
  Pattern,
} from "react-native-svg";
import { RoomZone } from "./RoomZones";
import { Exterior } from "./Exteriors";
import { RoomFloor, RoomClutter } from "./RoomDetails";
import type { LevelId, AreaId } from "@/game/levels";
const ink = "#554b4b";
function Window({
  x,
  y,
  w = 155,
  h = 210,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  return (
    <G>
      <Rect x={x - 5} y={y - 2} width={w + 24} height={h + 22} fill="#554b3c" opacity=".14"/>
      <Rect
        x={x - 10}
        y={y - 9}
        width={w + 20}
        height={h + 20}
        fill="#d4cbbd"
        stroke={ink}
        strokeWidth="3"
      />
      <Rect x={x} y={y} width={w} height={h} fill="#a8bdc2" />
      <Path
        d={`M${x + 10} ${y + 12} L${x + w - 10} ${y + 12} L${x + 10} ${y + h - 15}Z`}
        fill="#d1dcda"
        opacity=".65"
      />
      {[1, 2].map((i) => (
        <Line
          key={i}
          x1={x}
          y1={y + (h * i) / 3}
          x2={x + w}
          y2={y + (h * i) / 3}
          stroke="#e8e6db"
          strokeWidth="8"
        />
      ))}
      <Line
        x1={x + w / 2}
        y1={y}
        x2={x + w / 2}
        y2={y + h}
        stroke="#e8e6db"
        strokeWidth="8"
      />
      <Rect
        x={x - 12}
        y={y + h}
        width={w + 24}
        height="12"
        fill="#c9b9a2"
        stroke={ink}
        strokeWidth="2"
      />
    </G>
  );
}
function Chair({
  x,
  y,
  color = "#a3aba4",
  scale = 1,
}: {
  x: number;
  y: number;
  color?: string;
  scale?: number;
}) {
  return (
    <G
      transform={`translate(${x},${y}) scale(${scale})`}
      stroke={ink}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <Ellipse cy="57" rx="43" ry="10" fill="#51453c" opacity=".16" stroke="none"/>
      <Path d="M-32 -61 Q0 -79 32 -61 L38 4 H-38 Z" fill={color} />
      <Path d="M-39 -1 Q0 -15 39 -1 L35 19 H-35 Z" fill="#bfc2b5" />
      <Path
        d="M-33 17 l-5 40 M33 17 l5 40 M-25 -2 l-8 -35 M25 -2 l8 -35"
        fill="none"
        strokeWidth="5"
      />
    </G>
  );
}
function WoodChair({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <G
      transform={`translate(${x},${y}) scale(${scale})`}
      stroke={ink}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <Path d="M-30 -65 Q0 -77 30 -65 L26 -8 H-26Z" fill="#b4876b" />
      <Path d="M-29 -62 Q0 -72 29 -62" stroke="#805b49" strokeWidth="6" />
      {[-17, -6, 6, 17].map((x) => (
        <Path key={x} d={`M${x} -59 v42`} stroke="#815d4c" strokeWidth="4" />
      ))}
      <Path d="M-32 -7 H32 L28 6 H-28Z" fill="#aa795e" />
      <Path d="M-26 5 l-6 47 M26 5 l6 47" stroke="#805b49" strokeWidth="7" />
    </G>
  );
}
function DiningTable({ x, y, w = 160 }: { x: number; y: number; w?: number }) {
  return (
    <G transform={`translate(${x},${y})`} stroke={ink} strokeWidth="3">
      <Path
        d={`M${-w / 2 + 8} 0 l-7 59 M${w / 2 - 8} 0 l7 59`}
        strokeWidth="7"
      />
      <Path
        d={`M${-w / 2} -22 L${w / 2} -22 L${w / 2 + 12} 0 L${-w / 2 - 12} 0 Z`}
        fill="#b98366"
      />
      <Path
        d={`M${-w / 2 - 12} 0 H${w / 2 + 12} v9 H${-w / 2 - 12} Z`}
        fill="#94664f"
      />
    </G>
  );
}
function Sconce({ x, y }: { x: number; y: number }) {
  return (
    <G opacity=".9">
      <Circle cx={x} cy={y} r="31" fill="#e7cf99" opacity=".22" />
      <Path
        d={`M${x} ${y - 15} v40 M${x - 9} ${y - 9} h18 l-3 15 h-12Z`}
        fill="#e8d9b7"
        stroke={ink}
        strokeWidth="2"
      />
    </G>
  );
}
function RoomDrawing({ level, area }: { level: LevelId; area: AreaId }) {
  if (area === "outside") return <Exterior level={level} />;
  if ((level !== "dining" && area === "floor3") || (level === "dining" && (area === "floor5" || area === "floor6"))) return <RoomZone level={level} area={area}/>;
  const upstairs = area === "floor2" || area === "floor4";
  return (
    <G>
      <Defs>
        <Pattern
          id="carpet"
          width="19"
          height="15"
          patternUnits="userSpaceOnUse"
        >
          <Rect width="19" height="15" fill="#92928b" />
          <Path
            d="M2 4 l4 3 M12 1 l-2 5 M9 12 l5 -2"
            stroke="#b5b0a2"
            strokeWidth="1.4"
            opacity=".7"
          />
        </Pattern>
        <Pattern
          id="wood"
          width="150"
          height="37"
          patternUnits="userSpaceOnUse"
        >
          <Rect width="150" height="37" fill="#cba986" />
          <Path
            d="M0 0 H150 M0 37 V0 M35 12 h60 M85 27 h40"
            stroke="#aa896e"
            strokeWidth="1"
          />
        </Pattern>
      </Defs>
      <Rect
        width="1000"
        height="600"
        fill={level === "library" ? "#d0d0c6" : "#e8e3d7"}
      />
      <Rect
        y="357"
        width="1000"
        height="243"
        fill={level === "dorm" ? "url(#wood)" : "url(#carpet)"}
      />
      <RoomFloor level={level}/>
      <Path d="M0 356 H1000" stroke="#766f65" strokeWidth="7" />
      {level === "dorm" ? (
        <>
          <Rect x="0" width="1000" height="47" fill="#dfd8cb" />
          <Path d="M0 47 H1000 M0 358 H1000" stroke="#bbb09c" strokeWidth="3" />
          <Window x={355} y={83} w={265} h={210} />
          <Path
            d="M339 62 H636 V87 H339 Z"
            fill="#b49c80"
            stroke={ink}
            strokeWidth="2"
          />
          <Path
            d="M338 85 L361 85 L352 294 L328 294 Z M616 85 L639 85 L650 294 L624 294 Z"
            fill="#b7a184"
            stroke={ink}
            strokeWidth="2"
          />
          <Rect
            x="368"
            y="314"
            width="236"
            height="40"
            rx="3"
            fill="#b5aea1"
            stroke="#8d877f"
            strokeWidth="2"
          />
          <Chair x={665} y={326} color="#a3a89f" />
          <Chair x={769} y={326} color="#a3a89f" />
          <G transform="translate(222,338)">
            <Ellipse
              cx="0"
              cy="42"
              rx="94"
              ry="13"
              fill="#77667c"
              opacity=".2"
            />
            <Path
              d="M-85 28 Q-92 -22 -50 -40 Q-19 -67 29 -39 Q77 -38 85 15 Q91 49 9 50 Q-66 55 -85 28"
              fill={upstairs ? "#b7a7bc" : "#8e7b9e"}
              stroke={ink}
              strokeWidth="3"
            />
            <Path
              d="M-67 12 Q-10 -14 59 12 M-25 -34 Q-12 3 -35 29 M20 -33 Q14 -1 35 30"
              fill="none"
              stroke="#b5a5bc"
              strokeWidth="3"
            />
          </G>
          <G transform="translate(883,266)">
            <Path d="M0 0 v107 M-27 107 h54" stroke={ink} strokeWidth="5" />
            <Path
              d="M-25 -40 H24 L31 0 H-32 Z"
              fill="#8caead"
              stroke={ink}
              strokeWidth="2"
            />
          </G>
          <G transform="translate(72,209)">
            <Rect
              width="145"
              height="104"
              rx="4"
              fill="#454d4e"
              stroke={ink}
              strokeWidth="3"
            />
            <Rect x="8" y="8" width="129" height="85" fill="#708b8c" />
            <Path d="M15 18 L125 18 L15 81Z" fill="#8ba2a1" opacity=".5" />
            <Path
              d="M45 104 l-7 13 M100 104 l7 13"
              stroke={ink}
              strokeWidth="4"
            />
            <Rect
              x="-6"
              y="120"
              width="157"
              height="43"
              rx="3"
              fill="#b5a58d"
              stroke={ink}
              strokeWidth="3"
            />
            <Path
              d="M66 120 v43 M0 143 h151"
              stroke="#887b68"
              strokeWidth="2"
            />
          </G>
          <Sconce x={277} y={151} />
          <Sconce x={754} y={127} />
          <Rect
            x="738"
            y="62"
            width="115"
            height="50"
            fill="#a89985"
            stroke={ink}
            strokeWidth="3"
          />
          <Rect x="747" y="70" width="97" height="33" fill="#a5b6b3" />
          <Path d="M749 95 l19 -13 l14 7 l18 -11 l40 17" fill="#677e7a" />
          <Text fontFamily={sans}
            x="42"
            y="57"
            fontSize="14"
            letterSpacing="2"
            fill="#786e62"
            fontWeight="700"
          >
            WEST WING / {upstairs ? "UPSTAIRS" : "LOUNGE"}
          </Text>
        </>
      ) : level === "library" ? (
        <>
          <Rect width="1000" height="358" fill="#cbcfc9" />
          {[150, 400, 650, 900].map((x) => (
            <G key={x}>
              <Path d={`M${x} 0 V355`} stroke="#aeb4ad" strokeWidth="2" />
              {[70, 230].map((y) => (
                <Circle key={y} cx={x - 12} cy={y} r="3" fill="#9ca49d" />
              ))}
            </G>
          ))}
          <G opacity=".8">
            <Rect
              x="38"
              y="75"
              width="230"
              height="263"
              fill="#c2d2d0"
              stroke="#6e817d"
              strokeWidth="3"
            />
            <Path
              d="M112 75 V338 M192 75 V338 M38 165 H268 M38 246 H268"
              stroke="#79908b"
              strokeWidth="4"
            />
            <Path d="M49 93 L251 93 L49 290Z" fill="#e8eddd" opacity=".5" />
          </G>
          {!upstairs ? (
            <G stroke="#9e7f54" strokeWidth="2">
              <Path
                d="M300 0 H752 V340 H690 V123 Q525 212 353 123 V340 H298 Z"
                fill="#c7a671"
              />
              {Array.from({ length: 16 }, (_, i) => (
                <Path
                  key={i}
                  d={`M${311 + i * 27} 0 V${i < 2 || i > 13 ? 338 : 124 + Math.sin((i / 15) * Math.PI) * 75}`}
                  stroke="#e5c798"
                  strokeWidth="11"
                />
              ))}
              <Path d="M299 205 Q490 228 693 205 V340 H300Z" fill="#b3915f" />
              {Array.from({ length: 24 }, (_, i) => (
                <Line
                  key={i}
                  x1={306 + i * 16}
                  y1={220}
                  x2={306 + i * 16}
                  y2={338}
                  stroke="#cfb17f"
                  strokeWidth="5"
                />
              ))}
              <Path
                d="M350 340 H650 V367 H328 V390 H312"
                fill="#c0a273"
                stroke="#927a53"
                strokeWidth="3"
              />
              <Rect
                x="356"
                y="289"
                width="110"
                height="56"
                rx="11"
                fill="#6d9ba6"
                stroke={ink}
              />
              <Rect
                x="365"
                y="316"
                width="95"
                height="40"
                rx="8"
                fill="#75a4ac"
                stroke={ink}
              />
              <Rect
                x="548"
                y="289"
                width="110"
                height="56"
                rx="11"
                fill="#6d9ba6"
                stroke={ink}
              />
              <Rect
                x="555"
                y="316"
                width="95"
                height="40"
                rx="8"
                fill="#75a4ac"
                stroke={ink}
              />
              <Ellipse
                cx="510"
                cy="353"
                rx="37"
                ry="18"
                fill="#91a75e"
                stroke={ink}
                strokeWidth="2"
              />
            </G>
          ) : (
            <>
              <Rect
                x="305"
                y="65"
                width="390"
                height="275"
                fill="#d7e1da"
                stroke="#758b85"
                strokeWidth="4"
              />
              {[400, 500, 600].map((x) => (
                <Line
                  key={x}
                  x1={x}
                  y1="65"
                  x2={x}
                  y2="338"
                  stroke="#81978e"
                  strokeWidth="5"
                />
              ))}
              <Path d="M305 154 H695" stroke="#81978e" strokeWidth="5" />
              <DiningTable x={500} y={310} w={250} />
              <Chair x={355} y={314} scale={0.65} />
              <Chair x={651} y={314} scale={0.65} />
            </>
          )}
          <Rect
            x="815"
            y="100"
            width="112"
            height="240"
            fill="#9d9279"
            stroke={ink}
            strokeWidth="3"
          />
          {[138, 190, 242, 294].map((y, i) => (
            <G key={y}>
              <Path d={`M818 ${y} H924`} stroke="#665f52" strokeWidth="5" />
              {Array.from({ length: 8 }, (_, j) => (
                <Rect
                  key={j}
                  x={822 + j * 12}
                  y={y - 34 - (j % 3) * 4}
                  width="9"
                  height={30 + (j % 3) * 4}
                  fill={
                    ["#8b8f7c", "#c39b8e", "#aeb3bd", "#b9aa7a"][(i + j) % 4]
                  }
                />
              ))}
            </G>
          ))}
          <Rect x="30" y="10" width="151" height="37" rx="2" fill="#bdb29b" />
          <Text fontFamily={sans} x="46" y="35" fontSize="17" fontWeight="700" fill="#4e625a">
            SORRELLS
          </Text>
          {[130, 460, 820].map((x) => (
            <G key={x}>
              <Line x1={x} y1="0" x2={x} y2="72" stroke={ink} strokeWidth="2" />
              <Ellipse
                cx={x}
                cy="80"
                rx="42"
                ry="11"
                fill="#ece9d8"
                stroke="#7b8580"
                strokeWidth="2"
              />
            </G>
          ))}
        </>
      ) : (
        <>
          <Path d="M0 0 H1000 V345 H0Z" fill="#eae8df" />
          <Path
            d="M0 0 Q500 140 1000 0"
            fill="#dddcd2"
            stroke="#c8c7bd"
            strokeWidth="3"
          />
          <Window x={67} y={75} w={148} h={234} />
          <Window x={388} y={75} w={148} h={234} />
          <Window x={726} y={75} w={148} h={234} />
          {[55, 219, 376, 540, 714, 877].map((x) => (
            <Path
              key={x}
              d={`M${x} 65 h13 v245 h-17Z`}
              fill="#c1b7a3"
              stroke="#a59783"
              strokeWidth="1.5"
            />
          ))}
          {[290, 620, 939].map((x) => (
            <Sconce key={x} x={x} y={169} />
          ))}
          {[310, 680].map((x) => (
            <G key={x}>
              <Line
                x1={x}
                y1="0"
                x2={x}
                y2="59"
                stroke="#737879"
                strokeWidth="2"
              />
              <Ellipse
                cx={x}
                cy="70"
                rx="46"
                ry="15"
                fill="#f5f0d9"
                stroke="#7b8580"
                strokeWidth="3"
              />
            </G>
          ))}
          {upstairs ? (
            <G>
              <Rect
                x="200"
                y="278"
                width="620"
                height="77"
                fill="#b9b8aa"
                stroke={ink}
                strokeWidth="3"
              />
              <Rect
                x="187"
                y="265"
                width="646"
                height="20"
                rx="4"
                fill="#d7d9cd"
                stroke={ink}
                strokeWidth="3"
              />
              {[285, 455, 625].map((x) => (
                <G key={x}>
                  <Rect
                    x={x}
                    y="245"
                    width="120"
                    height="18"
                    rx="8"
                    fill="#7e8b80"
                  />
                  <Path
                    d={`M${x + 6} 245 v-75 h108 v75`}
                    fill="none"
                    stroke="#818d84"
                    strokeWidth="4"
                  />
                </G>
              ))}
              <Text fontFamily={sans}
                x="365"
                y="329"
                fontSize="20"
                letterSpacing="5"
                fill="#53655b"
              >
                {area === "floor4" ? "HOT FOOD" : "SALAD & SIDES"}
              </Text>
            </G>
          ) : (
            <>
              {(area === "floor3" ? [250, 710] : [170, 510, 835]).map((x, i) => (
                <G key={x}>
                  <WoodChair x={x - 45} y={300} scale={0.72} />
                  <WoodChair x={x + 45} y={300} scale={0.72} />
                  <DiningTable x={x} y={343} w={i === 1 ? 225 : 145} />
                </G>
              ))}
            </>
          )}
          <Text fontFamily={sans}
            x="42"
            y="39"
            fontSize="15"
            letterSpacing="3"
            fill="#867767"
            fontWeight="700"
          >
            SCHATZ / COHON CENTER
          </Text>
        </>
      )}
      {/* Deliberate foreground furniture also provides actual collision / sight cover. */}
      <G>
        <Ellipse
          cx="500"
          cy="408"
          rx="94"
          ry="12"
          fill="#62594f"
          opacity=".16"
        />
        {level === "dorm" ? (
          <>
            <Path
              d="M437 364 H574 L583 396 H428Z"
              fill="#a99982"
              stroke={ink}
              strokeWidth="3"
            />
            <Path d="M445 396 v17 M568 396 v17" stroke={ink} strokeWidth="6" />
          </>
        ) : (
          <>
            <Path
              d="M450 360 H546 V407 H450Z"
              fill={level === "library" ? "#bba582" : "#b18467"}
              stroke={ink}
              strokeWidth="3"
            />
            <Path d="M450 370 h96" stroke="#d7c19b" strokeWidth="4" />
          </>
        )}
      </G>
      <G transform="translate(110,412)">
        <Rect
          x="-35"
          y="-30"
          width="70"
          height="62"
          rx="9"
          fill={level === "dorm" ? "#a18daf" : "#a7b3a0"}
          stroke={ink}
          strokeWidth="3"
        />
        <Path d="M-38 -17 h76" stroke="#c5c7b4" strokeWidth="6" />
        <Path
          d="M-20 -4 v22 M0 -4 v22 M20 -4 v22"
          stroke="#7c8b7b"
          strokeWidth="3"
        />
      </G>
      <G transform="translate(880,419)">
        <Rect
          x="-33"
          y="-31"
          width="66"
          height="64"
          rx="8"
          fill="#a5b39d"
          stroke={ink}
          strokeWidth="3"
        />
        <Path d="M-36 -19 h72" stroke="#d0d3bb" strokeWidth="7" />
      </G>
      <RoomClutter level={level} upstairs={upstairs}/>
    </G>
  );
}
export const RoomBackground = React.memo(RoomDrawing);
