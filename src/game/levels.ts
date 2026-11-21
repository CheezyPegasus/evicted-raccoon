import { Area, LevelId, LevelObjective, ObjectKind } from './types';

export interface LevelDefinition {
  id: LevelId;
  name: string;
  subtitle: string;
  limit: number;
  required: { kind: ObjectKind; label: string; count: number }[];
  objectives: LevelObjective[];
  patrolCount: number;
  failureTitle: string;
  failureSubtitle: string;
}

const objective = (
  id: string,
  kind: ObjectKind,
  label: string,
  area: Area,
  x: number,
  y: number
): LevelObjective => ({
  id,
  kind,
  label,
  area,
  x,
  y,
  workTime: kind === 'crate' ? 3 : kind === 'cardboard' || kind === 'cushion' ? 2 : ['apple', 'strawberry', 'nuts', 'chocolate', 'fruit', 'vegetables', 'croissant'].includes(kind) ? 1.5 : 1,
  progress: 0,
  collected: false,
});

export const LEVELS: LevelDefinition[] = [
  {
    id: 'dorm',
    name: 'Dorm lounge',
    subtitle: 'Quietly borrow three cushions',
    limit: 300,
    required: [{ kind: 'cushion', label: 'Cushions', count: 3 }],
    objectives: [
      objective('d1', 'cushion', 'Cushion', 'outside', 18, 68),
      objective('d2', 'cushion', 'Cushion', 'floor1', 72, 64),
      objective('d3', 'cushion', 'Cushion', 'floor2', 68, 28),
    ],
    patrolCount: 1,
    failureTitle: 'WASTED.',
    failureSubtitle: 'The lounge students caught you.',
  },
  {
    id: 'library',
    name: 'Library',
    subtitle: 'Build bedding from books and boxes',
    limit: 480,
    required: [
      { kind: 'crate', label: 'Crates', count: 5 },
      { kind: 'cardboard', label: 'Cardboard', count: 4 },
      { kind: 'paper', label: 'Paper bundles', count: 6 },
    ],
    objectives: [
      objective('l1', 'crate', 'Crate', 'outside', 15, 70),
      objective('l2', 'crate', 'Crate', 'floor1', 22, 30),
      objective('l3', 'crate', 'Crate', 'floor1', 78, 70),
      objective('l4', 'crate', 'Crate', 'floor2', 25, 68),
      objective('l5', 'crate', 'Crate', 'floor2', 72, 30),
      objective('l6', 'cardboard', 'Cardboard', 'floor1', 56, 28),
      objective('l7', 'cardboard', 'Cardboard', 'floor2', 52, 72),
      objective('l8', 'cardboard', 'Cardboard', 'outside', 58, 68),
      objective('l9', 'cardboard', 'Cardboard', 'floor1', 85, 38),
      objective('l10', 'paper', 'Paper bundle', 'outside', 82, 72),
      objective('l11', 'paper', 'Paper bundle', 'floor1', 38, 72),
      objective('l12', 'paper', 'Paper bundle', 'floor1', 62, 48),
      objective('l13', 'paper', 'Paper bundle', 'floor2', 34, 28),
      objective('l14', 'paper', 'Paper bundle', 'floor2', 55, 48),
      objective('l15', 'paper', 'Paper bundle', 'floor2', 84, 72),
    ],
    patrolCount: 2,
    failureTitle: 'CAUGHT.',
    failureSubtitle: 'A brief library spanking gag, then a getaway.',
  },
  {
    id: 'dining',
    name: 'Dining hall',
    subtitle: 'Grab the feast and the croissant',
    limit: 420,
    required: [
      { kind: 'apple', label: 'Apple', count: 1 },
      { kind: 'strawberry', label: 'Strawberry pack', count: 1 },
      { kind: 'nuts', label: 'Mixed nuts', count: 1 },
      { kind: 'chocolate', label: 'Chocolate bar', count: 1 },
      { kind: 'fruit', label: 'Fruit basket', count: 1 },
      { kind: 'vegetables', label: 'Vegetable bag', count: 1 },
      { kind: 'croissant', label: 'Croissant', count: 1 },
    ],
    objectives: [
      objective('f1', 'apple', 'Apple', 'outside', 14, 68),
      objective('f2', 'strawberry', 'Strawberry pack', 'floor1', 32, 26),
      objective('f3', 'nuts', 'Mixed-nut pack', 'floor1', 76, 64),
      objective('f4', 'chocolate', 'Chocolate bar', 'floor2', 20, 72),
      objective('f5', 'fruit', 'Fruit basket', 'floor2', 64, 30),
      objective('f6', 'vegetables', 'Vegetable bag', 'floor1', 82, 30),
      objective('f7', 'croissant', 'Croissant', 'floor2', 82, 70),
    ],
    patrolCount: 3,
    failureTitle: 'EVICTED!',
    failureSubtitle: 'Dining staff chase you from the kitchen.',
  },
];

export function getLevel(id: LevelId) {
  return LEVELS.find((level) => level.id === id)!;
}
