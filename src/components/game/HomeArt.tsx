import { sans } from "./theme";
import React from "react";
import Svg, { G, Path, Rect, Circle, Ellipse, Text } from "react-native-svg";
import { RaccoonDrawing } from "./Raccoon";
export default function HomeArt({
  time = 0,
  sleep = false,
  cushions = false,
  bedding = false,
}: {
  time?: number;
  sleep?: boolean;
  cushions?: boolean;
  bedding?: boolean;
}) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid meet"
    >
      <Rect width="600" height="600" fill="#eae3d8" />
      <Circle cx="305" cy="276" r="225" fill="#d8bcc3" opacity=".58" />
      <Path
        d="M0 197 L90 197 L90 124 L170 124 L170 181 L243 181 L243 102 L327 102 L327 158 L377 158 L377 90 L449 90 L449 190 L510 190 L510 141 L600 141 V473 H0Z"
        fill="#c9c9b8"
        opacity=".5"
      />
      {[30, 100, 180, 260, 350, 440, 520].map((x, i) => (
        <G key={x}>
          <Rect
            x={x}
            y={220 + (i % 3) * 15}
            width="27"
            height="45"
            fill="#e7e3d6"
          />
          <Rect x={x} y="315" width="27" height="40" fill="#e7e3d6" />
        </G>
      ))}
      <Circle cx="475" cy="86" r="28" fill="#f9edc4" />
      <Path
        d="M488 56 Q448 88 488 111 Q447 115 448 87 Q447 60 488 56"
        fill="#d8bcc3"
      />
      <G transform="translate(91,286)">
        <Path
          d="M35 29 L73 -77 H360 L386 29"
          fill="#99aa97"
          stroke="#56685c"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <Path d="M77 -65 H349 L366 9 H51Z" fill="#6e8673" />
        {[92, 156, 220, 284, 340].map((x) => (
          <Path
            key={x}
            d={`M${x} -55 l-12 54`}
            stroke="#576d5b"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
      </G>
      {bedding && (
        <G fill="#c5ab82" stroke="#7d725d" strokeWidth="2">
          <Path d="M102 339 L146 299 L178 354Z M399 350 L460 303 L473 366Z" />
        </G>
      )}
      <G transform={`translate(178,${sleep ? 108 : 130}) scale(1.02)`}>
        <RaccoonDrawing
          mood={sleep ? "sleep" : "idle"}
          time={time}
          croissant={sleep}
        />
      </G>
      <G transform="translate(104,378)">
        <Path
          d="M0 0 H382 L363 155 H20Z"
          fill="#91a58f"
          stroke="#526759"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <Rect
          x="-12"
          y="-11"
          width="407"
          height="26"
          rx="8"
          fill="#aebba1"
          stroke="#526759"
          strokeWidth="5"
        />
        <Path
          d="M47 36 v80 M105 36 v80 M277 36 v80 M337 36 v80"
          stroke="#708c73"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <Rect
          x="142"
          y="48"
          width="102"
          height="46"
          rx="6"
          fill="#dbe0c2"
          transform="rotate(-5,190,70)"
        />
        <Text fontFamily={sans}
          x="193"
          y="70"
          textAnchor="middle"
          fill="#526759"
          fontSize="12"
          fontWeight="700"
          transform="rotate(-5,190,70)"
        >
          HOME, SWEET
        </Text>
        <Text fontFamily={sans}
          x="193"
          y="85"
          textAnchor="middle"
          fill="#526759"
          fontSize="14"
          fontWeight="800"
          transform="rotate(-5,190,70)"
        >
          DUMPSTER.
        </Text>
        <Circle cx="57" cy="161" r="13" fill="#58655d" />
        <Circle cx="325" cy="161" r="13" fill="#58655d" />
        {cushions && (
          <Path
            d="M7 -7 Q55 -39 103 -8Z"
            fill="#c8a3b6"
            stroke="#82677a"
            strokeWidth="3"
          />
        )}
      </G>
      <Ellipse cx="303" cy="559" rx="224" ry="14" fill="#969c83" opacity=".2" />
      {[0, 1, 2].map((i) => (
        <G
          key={i}
          transform={`translate(${sleep ? 440 : 115 + i * 183},${sleep ? 190 - i * 24 : 175 + i * 45})`}
          opacity={0.5 + 0.4 * Math.sin(time * 2 + i)}
        >
          {sleep ? (
            <Text fontFamily={sans} fill="#9b8ca0" fontSize={19 + i * 5} fontWeight="700">
              z
            </Text>
          ) : (
            <Path
              d="M0 -9 L3 -3 L9 0 L3 3 L0 9 L-3 3 L-9 0 L-3 -3Z"
              fill="#b8957b"
            />
          )}
        </G>
      ))}
    </Svg>
  );
}
