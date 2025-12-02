
export interface Note {
  id: string;
  content: string;
  timestamp: number;
  tags: string[];
}

export interface Moment {
  id: string;
  content: string;
  date: string; // ISO 8601 YYYY-MM-DD
  image?: string; // Base64 data URL
  location?: string;
  peopleIds: string[]; // IDs of people associated with this moment
  tags?: string[];
}

export interface Person {
  id: string;
  name: string;
  role?: string;
  company?: string;
  location?: string;
  avatarSeed: string; // For generating consistent placeholder images
  topics: string[]; // Interests or conversation topics
  notes: Note[]; // Deprecated, migrated to Moments
  lastMet?: number;
  actionItems?: string[]; // To-dos related to this person
  email?: string;
}

export interface ExtractedData {
  name: string;
  role?: string;
  company?: string;
  location?: string;
  topics?: string[];
  summary?: string;
  actionItems?: string[];
  email?: string;
}

export type ViewState = 'LIST' | 'DETAIL' | 'JOURNAL';
