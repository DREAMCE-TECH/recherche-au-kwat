
export interface WantedDetails {
  crime: string;
  reward: string;
  lastSeen: string;
  dangerLevel: string;
  alias: string;
}

export interface GenerationResult {
  details: WantedDetails;
  targetName: string;
  photoUrl?: string;
}

// Fix: Added missing GameCategory interface to resolve "Module '../types' has no exported member 'GameCategory'" error in CategoryCard.tsx
export interface GameCategory {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
}
