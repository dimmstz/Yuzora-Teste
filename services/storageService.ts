
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PERFORMANCE_PROFILES } from '@/constants/config';

const KEYS = {
  GAMES: 'eden_games',
  SETTINGS: 'eden_settings',
  ACTIVE_PROFILE: 'eden_active_profile',
  CUSTOM_SETTINGS: 'eden_custom_settings',
  DRIVERS: 'eden_drivers',
  CUSTOM_DRIVERS: 'eden_custom_drivers',
};

export interface Game {
  id: string;
  title: string;
  path: string;
  format: string;
  size: string;
  coverUrl: string;
  compatibility: string;
  playTime: number; // minutes
  lastPlayed: string | null;
  addedAt: string;
  favorite: boolean;
  customSettings?: Partial<GameSettings>;
}

export interface GameSettings {
  resolution: string;
  antiAliasing: string;
  anisotropicFiltering: number;
  limitFPS: number;
  asyncShaders: boolean;
  nvidiaFsrEnabled: boolean;
  accuracyLevel: string;
  cpuBoost: boolean;
  gpuBoost: boolean;
  graphicsBackend: string;
  fullscreen: boolean;
  aspectRatio: string;
}

export interface CustomDriver {
  id: string;
  name: string;
  path: string;
  size: string;
  addedAt: string;
  version?: string;
}

export interface GlobalSettings {
  activeProfileId: string;
  resolution: string;
  antiAliasing: string;
  anisotropicFiltering: number;
  limitFPS: number;
  asyncShaders: boolean;
  nvidiaFsrEnabled: boolean;
  accuracyLevel: string;
  cpuBoost: boolean;
  gpuBoost: boolean;
  graphicsBackend: string;
  driverId: string;
  aspectRatio: string;
  showFPS: boolean;
  enableDockedMode: boolean;
  enableHandheldMode: boolean;
  controllerVibration: boolean;
  touchControls: boolean;
  theme: string;
  // Advanced settings
  shaderBackend: string;
  textureFilter: string;
  vsyncMode: string;
  useVulkanValidation: boolean;
  useFastGPUTime: boolean;
  useGuestMemoryLayout: string;
  asyncPresentMode: boolean;
  multicore: boolean;
  audioBackend: string;
  audioLatency: string;
  audioVolume: number;
  enableLAN: boolean;
  enableCheats: boolean;
  enableMods: boolean;
  useVirtualSD: boolean;
  logLevel: string;
  showMemoryUsage: boolean;
  showGPUUsage: boolean;
  dumpShaders: boolean;
  enableNVIDIAFSRSharpness: number;
  colorspaceMode: string;
}

const DEFAULT_SETTINGS: GlobalSettings = {
  activeProfileId: 'balanced',
  resolution: '720p',
  antiAliasing: 'fxaa',
  anisotropicFiltering: 4,
  limitFPS: 60,
  asyncShaders: true,
  nvidiaFsrEnabled: false,
  accuracyLevel: 'normal',
  cpuBoost: false,
  gpuBoost: false,
  graphicsBackend: 'vulkan',
  driverId: 'turnip',
  aspectRatio: '16:9',
  showFPS: true,
  enableDockedMode: false,
  enableHandheldMode: true,
  controllerVibration: true,
  touchControls: true,
  theme: 'light',
  // Advanced
  shaderBackend: 'glsl',
  textureFilter: 'bilinear',
  vsyncMode: 'fifo_relaxed',
  useVulkanValidation: false,
  useFastGPUTime: true,
  useGuestMemoryLayout: '6gb',
  asyncPresentMode: true,
  multicore: true,
  audioBackend: 'sdl2',
  audioLatency: 'normal',
  audioVolume: 100,
  enableLAN: false,
  enableCheats: false,
  enableMods: false,
  useVirtualSD: true,
  logLevel: 'error',
  showMemoryUsage: false,
  showGPUUsage: false,
  dumpShaders: false,
  enableNVIDIAFSRSharpness: 70,
  colorspaceMode: 'srgb',
};

// Mock game library for demo
const MOCK_GAMES: Game[] = [
  {
    id: '1',
    title: 'The Legend of Zelda: Breath of the Wild',
    path: '/storage/roms/botw.xci',
    format: '.xci',
    size: '14.4 GB',
    coverUrl: 'https://images.unsplash.com/photo-1605979257913-1704eb7b6246?w=400&q=80',
    compatibility: 'perfect',
    playTime: 240,
    lastPlayed: '2025-06-15',
    addedAt: '2025-05-01',
    favorite: true,
  },
  {
    id: '2',
    title: 'Super Mario Odyssey',
    path: '/storage/roms/mario_odyssey.nsp',
    format: '.nsp',
    size: '5.7 GB',
    coverUrl: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=400&q=80',
    compatibility: 'perfect',
    playTime: 120,
    lastPlayed: '2025-06-10',
    addedAt: '2025-05-02',
    favorite: true,
  },
  {
    id: '3',
    title: 'Pokémon Scarlet',
    path: '/storage/roms/pokemon_scarlet.xci',
    format: '.xci',
    size: '7.5 GB',
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80',
    compatibility: 'great',
    playTime: 80,
    lastPlayed: '2025-06-08',
    addedAt: '2025-05-15',
    favorite: false,
  },
  {
    id: '4',
    title: 'Metroid Dread',
    path: '/storage/roms/metroid_dread.xci',
    format: '.xci',
    size: '5.8 GB',
    coverUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80',
    compatibility: 'good',
    playTime: 45,
    lastPlayed: '2025-06-01',
    addedAt: '2025-05-20',
    favorite: false,
  },
  {
    id: '5',
    title: 'Mario Kart 8 Deluxe',
    path: '/storage/roms/mk8dx.nsp',
    format: '.nsp',
    size: '6.8 GB',
    coverUrl: 'https://images.unsplash.com/photo-1520045892732-304bc3ac5d8e?w=400&q=80',
    compatibility: 'perfect',
    playTime: 300,
    lastPlayed: '2025-06-16',
    addedAt: '2025-04-01',
    favorite: true,
  },
  {
    id: '6',
    title: 'Hollow Knight: Silksong',
    path: '/storage/roms/silksong.nsp',
    format: '.nsp',
    size: '2.1 GB',
    coverUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&q=80',
    compatibility: 'ingame',
    playTime: 20,
    lastPlayed: null,
    addedAt: '2025-06-01',
    favorite: false,
  },
];

export const storageService = {
  async getGames(): Promise<Game[]> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.GAMES);
      if (raw) return JSON.parse(raw);
      await AsyncStorage.setItem(KEYS.GAMES, JSON.stringify(MOCK_GAMES));
      return MOCK_GAMES;
    } catch {
      return MOCK_GAMES;
    }
  },

  async saveGames(games: Game[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.GAMES, JSON.stringify(games));
  },

  async addGame(game: Game): Promise<void> {
    const games = await this.getGames();
    games.push(game);
    await this.saveGames(games);
  },

  async toggleFavorite(gameId: string): Promise<Game[]> {
    const games = await this.getGames();
    const updated = games.map(g =>
      g.id === gameId ? { ...g, favorite: !g.favorite } : g
    );
    await this.saveGames(updated);
    return updated;
  },

  async deleteGame(gameId: string): Promise<Game[]> {
    const games = await this.getGames();
    const updated = games.filter(g => g.id !== gameId);
    await this.saveGames(updated);
    return updated;
  },

  async getCustomDrivers(): Promise<CustomDriver[]> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.CUSTOM_DRIVERS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async addCustomDriver(driver: CustomDriver): Promise<CustomDriver[]> {
    const drivers = await this.getCustomDrivers();
    const updated = [...drivers, driver];
    await AsyncStorage.setItem(KEYS.CUSTOM_DRIVERS, JSON.stringify(updated));
    return updated;
  },

  async removeCustomDriver(driverId: string): Promise<CustomDriver[]> {
    const drivers = await this.getCustomDrivers();
    const updated = drivers.filter(d => d.id !== driverId);
    await AsyncStorage.setItem(KEYS.CUSTOM_DRIVERS, JSON.stringify(updated));
    return updated;
  },

  async getSettings(): Promise<GlobalSettings> { // Added this missing method signature
    try {
      const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: Partial<GlobalSettings>): Promise<GlobalSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  },

  async applyProfile(profileId: string): Promise<GlobalSettings> {
    const profile = PERFORMANCE_PROFILES.find(p => p.id === profileId);
    if (!profile) return this.getSettings();
    return this.saveSettings({
      activeProfileId: profileId,
      ...profile.settings,
    });
  },

  async exportConfig(settings: GlobalSettings): Promise<string> {
    const config = {
      Version: 1,
      Notes: 'Generated by Eden Launcher for Galaxy M23',
      Graphics: {
        backend: settings.graphicsBackend,
        resolution_setup: settings.resolution,
        anti_aliasing: settings.antiAliasing,
        anisotropic_filtering: settings.anisotropicFiltering,
        fsr_enabled: settings.nvidiaFsrEnabled,
        async_shaders: settings.asyncShaders,
        aspect_ratio: settings.aspectRatio,
        fps_cap: settings.limitFPS,
      },
      CPU: {
        accuracy: settings.accuracyLevel,
        cpu_boost: settings.cpuBoost,
      },
      System: {
        docked_mode: settings.enableDockedMode,
        show_fps: settings.showFPS,
      },
    };
    return JSON.stringify(config, null, 2);
  },
};
