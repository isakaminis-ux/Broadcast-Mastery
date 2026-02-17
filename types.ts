
export interface Broadcast {
  id: string;
  source: string;
  category: string;
  title: string;
  duration: string;
  image: string;
  locked?: boolean;
  script?: string;
}

export enum AppScreen {
  WELCOME = 'welcome',
  HOME = 'home',
  EPISODE = 'episode',
  PROFILE = 'profile'
}

export interface TranscriptPart {
  text: string;
  highlight?: boolean;
  tooltip?: string;
  definition?: string;
}
