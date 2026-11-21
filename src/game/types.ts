export type Area = 'outside' | 'floor1' | 'floor2';

export type ObjectKind =
  | 'cushion'
  | 'crate'
  | 'cardboard'
  | 'paper'
  | 'apple'
  | 'strawberry'
  | 'nuts'
  | 'chocolate'
  | 'fruit'
  | 'vegetables'
  | 'croissant';

export type LevelId = 'dorm' | 'library' | 'dining';

export interface LevelObjective {
  id: string;
  kind: ObjectKind;
  label: string;
  area: Area;
  x: number;
  y: number;
  workTime: number;
  progress: number;
  collected: boolean;
}

export interface Patrol {
  id: string;
  area: Area;
  x: number;
  y: number;
  angle: number;
  route: { x: number; y: number }[];
  routeIndex: number;
  speed: number;
}

export interface PermanentProgress {
  completions: Partial<Record<LevelId, number>>;
  bestTimes: Partial<Record<LevelId, number>>;
  rewards: ('cushions' | 'bedding' | 'food' | 'croissant')[];
}
