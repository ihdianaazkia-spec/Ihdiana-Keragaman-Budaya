export type RegionId = 'sumbar' | 'jateng' | 'bali' | 'papua' | 'sulsel' | 'kaltim';

export type CultureCategory = 'rumah' | 'pakaian' | 'tarian' | 'musik';

export type AvatarId = 'girl' | 'boy';

export type ScreenId =
  | 'title'
  | 'char_select'
  | 'home'
  | 'map'
  | 'region'
  | 'festival'
  | 'mission_hunt'
  | 'mission_match'
  | 'mission_map'
  | 'quiz'
  | 'ending';

export type MissionId = 'hunt' | 'match' | 'map';

export type VoiceRole = 'pemandu' | 'galeri' | 'festival' | 'narrator' | 'player';

export type MusicTrackId =
  | 'none'
  | 'gate'
  | 'home'
  | 'map'
  | 'festival'
  | 'region_sumbar'
  | 'region_jateng'
  | 'region_bali'
  | 'region_papua'
  | 'region_sulsel'
  | 'region_kaltim';

export interface AudioSettings {
  musicEnabled: boolean;
  narrationEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  narrationVolume: number; // 0..1
  sfxVolume: number; // 0..1
  narrationRate: number; // 0.75..1.25
}

export interface CultureItem {
  id: string;
  regionId: RegionId;
  category: CultureCategory;
  name: string;
  origin: string;
  image: string;
  description: string;
  funFact: string;
  clue: string;
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  shortName: string;
  tagline: string;
  accentColor: string;
  bgTint: string;
  mapX: number; // percentage on IMG_7068
  mapY: number; // percentage on IMG_7068
  greeting: string;
  miniQuiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface DialogueMessage {
  speaker: string;
  avatar: string;
  role: string;
  voiceRole: VoiceRole;
  text: string;
}

export interface HuntChallenge {
  id: string;
  targetItemId: string;
  clue: string;
  hint: string;
  /** Hidden item positions inside 16:9 festival scene (percentages) */
  placements: Array<{
    itemId: string;
    x: number;
    y: number;
    size: number; // width %
    rotate?: number;
  }>;
}

export interface MapChallengeItem {
  id: string;
  itemId: string;
  question: string;
  hint: string;
  targetRegionId: RegionId;
}

export interface QuizQuestion {
  id: string;
  type: 'pilihan_ganda' | 'gambar_nama' | 'daerah_asal' | 'jenis_budaya' | 'sikap';
  typeLabel: string;
  question: string;
  image?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface SaveState {
  version: number;
  playerName: string;
  avatar: AvatarId;
  lastScreen: ScreenId;
  activeRegionId: RegionId;
  visitedRegions: RegionId[];
  completedRegions: RegionId[];
  discoveredItems: string[];
  regionQuizAnswered: RegionId[];
  completedMissions: MissionId[];
  coins: number;
  stars: number;
  hasBadge: boolean;
  hasChest: boolean;
  homeIntroSeen: boolean;
  quizAnswers: Record<string, string>;
  quizCompleted: boolean;
  quizScore: number;
  quizCorrectCount: number;
  huntProgress: number;
  matchRoundCompleted: number;
  mapChallengeProgress: number;
}
