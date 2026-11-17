export type Lang = 'vi' | 'en';
export const LANGS: readonly Lang[] = ['vi', 'en'];
export type L = Record<Lang, string>;

export interface Profile {
  nickname: string;
  fullName: L;
  /** ISO date (yyyy-mm-dd), drives the age-based level on the player card */
  birthDate: string;
  role: L;
  roleShort: L;
  location: L;
  tagline: L;
  mainGame: string;
  status: L;
  avatar: string;
}

export interface Education {
  school: L;
  degree: L;
  faculty: L;
  major: L;
  period: string;
}

export interface Seo {
  siteUrl: string;
  siteName: string;
  title: L;
  description: L;
  keywords: L;
  ogImage: string;
  ogImageAlt: L;
  facebookAppId: string;
  googleVerification: string;
  indexable: boolean;
}

export interface WithId {
  id: number;
}
export interface InfoRow extends WithId {
  label: L;
  value: L;
}
export interface BioCard extends WithId {
  title: L;
  text: L;
}
export interface Perk extends WithId {
  kind: 'buff' | 'debuff';
  name: L;
  desc: L;
}
export interface Experience extends WithId {
  company: L;
  title: L;
  from: string;
  to: string;
  game: string;
}
export interface Skill extends WithId {
  name: L;
  level: number;
}
export interface Game extends WithId {
  name: string;
  genre: L;
  note: L;
}
export interface Hobby extends WithId {
  icon: 'anime' | 'music' | 'game';
  label: L;
  desc: L;
}
export interface Partner extends WithId {
  name: string;
  url: string;
  category: L;
  desc: L;
  tags: string;
}
export interface Contact extends WithId {
  type: 'phone' | 'email' | 'facebook' | 'steam' | 'link';
  label: L;
  display: string;
  href: string;
  action: L;
  copy: string;
}

export type UiStrings = Record<string, L>;

export interface SiteContent {
  profile: Profile;
  education: Education;
  seo: Seo;
  ui: UiStrings;
  info: InfoRow[];
  bio: BioCard[];
  perks: Perk[];
  experiences: Experience[];
  skills: Skill[];
  games: Game[];
  hobbies: Hobby[];
  partners: Partner[];
  contacts: Contact[];
}

export type SingleId = 'profile' | 'education' | 'seo' | 'ui';
export type ListId = 'info' | 'bio' | 'perks' | 'experiences' | 'skills' | 'games' | 'hobbies' | 'partners' | 'contacts';
