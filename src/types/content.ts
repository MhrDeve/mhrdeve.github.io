export type CardAccent = 'cobalt' | 'forest' | 'ochre' | 'vermilion';

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
}

export interface ProjectCardData {
  id: string;
  title: string;
  year: string;
  summary: string;
  notes: string;
  tags: string[];
  liveUrl: string;
  liveLabel: string;
  sourceUrl: string;
  sourceLabel: string;
  accent: CardAccent;
  image: string;
}

export interface UpcomingSlotData {
  id: string;
  label: string;
  status: string;
}

export interface SiteContent {
  brand: string;
  tagline: string;
  email: string;
  emailIsPlaceholder: boolean;
  showEditButton: boolean;
  socials: SocialLink[];
  projects: ProjectCardData[];
  upcoming: UpcomingSlotData[];
}
