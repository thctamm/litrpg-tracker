export interface Chapter {
  id: string;
  title: string;
  order: number;
}

export interface Book {
  id: string;
  title: string;
  chapters: Chapter[];
}

export interface ClassLevel {
  name: string;
  level: number;
  note?: string;
}

export interface SkillEntry {
  name: string;
  description: string;
  rarity?: string;
}

export interface GearEntry {
  name: string;
  description: string;
  status?: string;
}

export interface CharacterUpdate {
  bookId: string;
  chapterId: string;
  order: number;
  characterId?: string;
  characterName?: string;
  classes?: ClassLevel[];
  skills?: SkillEntry[];
  gear?: GearEntry[];
  location?: string;
  notes?: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  aliases: string[];
  summary: string;
  updates: CharacterUpdate[];
}

export interface ItemRecord {
  id: string;
  name: string;
  description: string;
  firstSeenOrder: number;
  updates: CharacterUpdate[];
}

export interface SkillRecord {
  id: string;
  name: string;
  description: string;
  firstSeenOrder: number;
}

export interface SeriesData {
  id: string;
  name: string;
  books: Book[];
  characters: CharacterProfile[];
  items: ItemRecord[];
  skills: SkillRecord[];
}

export interface CharacterStateSnapshot {
  profile: CharacterProfile;
  latestUpdate?: CharacterUpdate;
  classes: ClassLevel[];
  skills: SkillEntry[];
  gear: GearEntry[];
  location?: string;
  notes?: string;
}
