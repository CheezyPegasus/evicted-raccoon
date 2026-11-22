import React from "react";
import { Image as SvgImage } from "react-native-svg";
const PROPS = {
  "apple": require("../../../assets/game/props/apple.png"),
  "books": require("../../../assets/game/props/books.png"),
  "cardboard": require("../../../assets/game/props/cardboard.png"),
  "chocolate": require("../../../assets/game/props/chocolate.png"),
  "crate": require("../../../assets/game/props/crate.png"),
  "croissant": require("../../../assets/game/props/croissant.png"),
  "cushion-gold": require("../../../assets/game/props/cushion-gold.png"),
  "cushion-rose": require("../../../assets/game/props/cushion-rose.png"),
  "cushion-sage": require("../../../assets/game/props/cushion-sage.png"),
  "discarded-box": require("../../../assets/game/props/discarded-box.png"),
  "fruit": require("../../../assets/game/props/fruit.png"),
  "litter": require("../../../assets/game/props/litter.png"),
  "newspaper": require("../../../assets/game/props/newspaper.png"),
  "nuts": require("../../../assets/game/props/nuts.png"),
  "paper-ball": require("../../../assets/game/props/paper-ball.png"),
  "paper": require("../../../assets/game/props/paper.png"),
  "strawberry": require("../../../assets/game/props/strawberry.png"),
  "vegetables": require("../../../assets/game/props/vegetables.png"),
} as const;
export type PropName = keyof typeof PROPS;
export default function PropArt({name,size=80}:{name:PropName;size?:number}){return <SvgImage href={PROPS[name]} x={-size/2} y={-size/2} width={size} height={size} preserveAspectRatio="xMidYMid meet"/>;}
