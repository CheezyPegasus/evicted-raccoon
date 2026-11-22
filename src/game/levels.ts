export type LevelId = "dorm" | "library" | "dining";
export type AreaId = "outside" | "floor1" | "floor2" | "floor3" | "floor4" | "floor5" | "floor6";
export type ItemKind =
  | "cushion"
  | "crate"
  | "cardboard"
  | "paper"
  | "apple"
  | "strawberry"
  | "nuts"
  | "chocolate"
  | "fruit"
  | "vegetables"
  | "croissant";
export type Point = { x: number; y: number };
export type Rect = Point & { w: number; h: number };
export type Pickup = Point & {
  id: string;
  kind: ItemKind;
  area: AreaId;
  seconds: number;
  color: string;
};
export type Level = {
  id: LevelId;
  name: string;
  building: string;
  caption: string;
  task: string;
  minutes: number;
  color: string;
  npcCount: number;
  staffCount: number;
  reward: string;
  areas: AreaId[];
  areaNames: Partial<Record<AreaId, string>>;
  items: Pickup[];
};
const pickupPlaces = [[245,515],[390,545],[535,505],[680,550],[805,475]];
const makeItems = (kinds: ItemKind[], level: string, rooms: number): Pickup[] =>
  kinds.map((kind, i) => {
    const room = Math.min(rooms - 1, Math.floor(i * rooms / kinds.length));
    const slot = i - Math.ceil(room * kinds.length / rooms);
    const [x,y] = pickupPlaces[(slot + room) % pickupPlaces.length];
    return {
      id: `${level}-${i}`, kind, area:`floor${room+1}` as AreaId, x, y,
      seconds: kind === "crate" ? 3 : kind === "paper" ? 1 : kind === "cushion" || kind === "cardboard" ? 2 : 1.5,
      color: ["#e8b7bf", "#e9ce8c", "#a0b8a2", "#c4b3cf"][i % 4],
    };
  });

export const LEVELS: Level[] = [
  {
    id: "dorm",
    name: "West Wing",
    building: "THE DORM LOUNGE",
    caption: "A softer place to land.",
    task: "Borrow 3 cushions. Permanently.",
    minutes: 5,
    color: "#c18ba8",
    npcCount: 4,
    staffCount: 0,
    reward: "Three extremely comfortable cushions",
    areas: ["outside", "floor1", "floor2", "floor3"],
    areaNames: {
      outside: "West Wing · courtyard",
      floor1: "West Wing · TV lounge",
      floor2: "West Wing · quiet lounge",
      floor3: "West Wing · study nook",
    },
    items: makeItems(["cushion", "cushion", "cushion"], "dorm", 3),
  },
  {
    id: "library",
    name: "Sorrells",
    building: "THE LIBRARY",
    caption: "Quiet feet. Loud ambitions.",
    task: "5 crates, 4 cardboard sheets, 6 paper bundles.",
    minutes: 8,
    color: "#bba16d",
    npcCount: 5,
    staffCount: 2,
    reward: "Enough bedding to call it a home",
    areas: ["outside", "floor1", "floor2", "floor3"],
    areaNames: {
      outside: "Wean Hall · entrance",
      floor1: "Sorrells · bamboo portal",
      floor2: "Sorrells · glass study rooms",
      floor3: "Sorrells · reading stacks",
    },
    items: makeItems(
      [
        "crate",
        "cardboard",
        "paper",
        "crate",
        "paper",
        "cardboard",
        "paper",
        "crate",
        "cardboard",
        "paper",
        "crate",
        "paper",
        "cardboard",
        "crate",
        "paper",
      ],
      "library", 3,
    ),
  },
  {
    id: "dining",
    name: "Schatz",
    building: "THE DINING HALL",
    caption: "The croissant is worth the risk.",
    task: "Collect seven snacks. Save the croissant.",
    minutes: 7,
    color: "#d99c6e",
    npcCount: 7,
    staffCount: 6,
    reward: "One croissant. Everything you ever wanted.",
    areas: ["outside", "floor1", "floor2", "floor3", "floor4", "floor5", "floor6"],
    areaNames: {
      outside: "Cohon Center · entrance",
      floor1: "Schatz · window tables",
      floor2: "Schatz · salad counter",
      floor3: "Schatz · central dining",
      floor4: "Schatz · hot food counter",
      floor5: "Schatz · far dining room",
      floor6: "Schatz · bakery counter",
    },
    items: makeItems(
      [
        "apple",
        "strawberry",
        "nuts",
        "chocolate",
        "fruit",
        "vegetables",
        "croissant",
      ],
      "dining", 6,
    ),
  },
];
export const getLevel = (id: string): Level =>
  LEVELS.find((l) => l.id === id) ?? LEVELS[0];
export const ITEM_NAMES: Record<ItemKind, string> = {
  cushion: "Cushion",
  crate: "Crate",
  cardboard: "Cardboard",
  paper: "Paper",
  apple: "Apple",
  strawberry: "Strawberries",
  nuts: "Mixed nuts",
  chocolate: "Chocolate",
  fruit: "Fruit basket",
  vegetables: "Vegetables",
  croissant: "Croissant",
};
export const EDIBLE: ItemKind[] = [
  "apple",
  "strawberry",
  "nuts",
  "chocolate",
  "fruit",
  "vegetables",
];
export const AREAS: AreaId[] = ["outside", "floor1", "floor2", "floor3", "floor4", "floor5", "floor6"];
export const getAreaName = (level: LevelId, area: AreaId) => getLevel(level).areaNames[area] ?? getLevel(level).name;
export const roomIndex = (area: AreaId) => area === "outside" ? -1 : Number(area.slice(5)) - 1;
export function obstacles(level: LevelId, area: AreaId): Rect[] {
  if (area === "outside")
    return [
      { x: 290, y: 370, w: 110, h: 45 },
      { x: 650, y: 375, w: 85, h: 30 },
    ];
  if (area === "floor3" && level !== "dining") return [{x:225,y:355,w:210,h:62},{x:605,y:355,w:210,h:62}];
  if (level === "dining" && area === "floor5") return [{x:180,y:355,w:215,h:55},{x:590,y:355,w:215,h:55}];
  if (level === "dining" && area === "floor6") return [];
  if (level === "library")
    return [
      { x: 450, y: 360, w: 95, h: 50 },
      { x: 90, y: 360, w: 90, h: 30 },
    ];
  if (level === "dining")
    return [
      { x: 430, y: 360, w: 115, h: 45 },
      { x: 780, y: 365, w: 75, h: 30 },
    ];
  return [{ x: 430, y: 355, w: 150, h: 45 }];
}

export const STUDENT_ROSTERS = {
  dorm: [0, 1, 3, 8],
  library: [4, 5, 6, 7, 8],
  dining: [6, 1, 3, 4, 7, 0, 5],
} as const;
export const CHEF_CREW = [
  {look:0, gender:"male", heritage:"white"},
  {look:1, gender:"female", heritage:"Hispanic"},
  {look:2, gender:"male", heritage:"Black/African"},
  {look:3, gender:"female", heritage:"white"},
  {look:4, gender:"female", heritage:"Black/African"},
  {look:5, gender:"female", heritage:"Hispanic"},
] as const;
