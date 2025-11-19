import * as d3 from 'd3';

export enum ViewState {
  AUTH = 'AUTH',
  HOME = 'HOME',
  BREATHE = 'BREATHE',
  DRAW = 'DRAW',
  REFLECT = 'REFLECT',
  UNITY = 'UNITY',
}

export interface DailyCard {
  theme: string;
  prompt: string;
  question: string;
  symbol: string;
}

export interface UserProfile {
  id: string;
  name: string;
  archetype: string;
  bio: string;
  joinedDate: string;
  connections: string[]; // IDs of connected spirits
}

export interface CollectiveThought {
  id: string;
  text: string;
  distance: number;
  authorName: string;
  authorArchetype: string;
}

export interface UnityNode extends d3.SimulationNodeDatum {
  id: string;
  group: number; // 1 = user, 2 = close match, 3 = distant match
  text: string;
  authorName?: string;
  authorArchetype?: string;
  r?: number;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface UnityLink extends d3.SimulationLinkDatum<UnityNode> {
  value: number;
  source: string | UnityNode;
  target: string | UnityNode;
}

export const SPIRITUAL_ARCHETYPES = [
  "The Seeker",
  "The Healer",
  "The Weaver",
  "The Void Walker",
  "The Star Seed",
  "The Earth Keeper",
  "The Mystic",
  "The Alchemist"
];