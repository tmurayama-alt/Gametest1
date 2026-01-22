import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  HIGH_SCORES: "@tetris_high_scores",
  SETTINGS: "@tetris_settings",
  PROFILE: "@tetris_profile",
};

export interface HighScore {
  score: number;
  level: number;
  lines: number;
  date: string;
}

export interface Settings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  particlesEnabled: boolean;
  glowIntensity: number;
}

export interface Profile {
  displayName: string;
  avatarIndex: number;
}

const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  hapticEnabled: true,
  particlesEnabled: true,
  glowIntensity: 1,
};

const DEFAULT_PROFILE: Profile = {
  displayName: "Player",
  avatarIndex: 0,
};

export async function getHighScores(): Promise<HighScore[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.HIGH_SCORES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading high scores:", error);
    return [];
  }
}

export async function saveHighScore(score: HighScore): Promise<void> {
  try {
    const scores = await getHighScores();
    scores.push(score);
    scores.sort((a, b) => b.score - a.score);
    const topScores = scores.slice(0, 10);
    await AsyncStorage.setItem(STORAGE_KEYS.HIGH_SCORES, JSON.stringify(topScores));
  } catch (error) {
    console.error("Error saving high score:", error);
  }
}

export async function clearHighScores(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HIGH_SCORES);
  } catch (error) {
    console.error("Error clearing high scores:", error);
  }
}

export async function getSettings(): Promise<Settings> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.error("Error reading settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  try {
    const current = await getSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  } catch (error) {
    console.error("Error saving settings:", error);
  }
}

export async function getProfile(): Promise<Profile> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? { ...DEFAULT_PROFILE, ...JSON.parse(data) } : DEFAULT_PROFILE;
  } catch (error) {
    console.error("Error reading profile:", error);
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: Partial<Profile>): Promise<void> {
  try {
    const current = await getProfile();
    const updated = { ...current, ...profile };
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
  } catch (error) {
    console.error("Error saving profile:", error);
  }
}
