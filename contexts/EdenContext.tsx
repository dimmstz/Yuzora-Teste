import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { storageService, Game, GlobalSettings, CustomDriver } from '@/services/storageService';
import { PERFORMANCE_PROFILES } from '@/constants/config';

interface EdenContextType {
  games: Game[];
  settings: GlobalSettings;
  activeProfile: string;
  isLoading: boolean;
  searchQuery: string;
  activeFilter: string;
  sortBy: string;
  customDrivers: CustomDriver[];
  setSearchQuery: (q: string) => void;
  setActiveFilter: (f: string) => void;
  setSortBy: (s: string) => void;
  toggleFavorite: (id: string) => void;
  deleteGame: (id: string) => void;
  addGame: (game: Game) => Promise<void>;
  updateSettings: (settings: Partial<GlobalSettings>) => Promise<void>;
  applyProfile: (profileId: string) => Promise<void>;
  exportConfig: () => Promise<string>;
  refreshGames: () => Promise<void>;
  filteredGames: Game[];
  addCustomDriver: (driver: CustomDriver) => Promise<void>;
  removeCustomDriver: (driverId: string) => Promise<void>;
}

export const EdenContext = createContext<EdenContextType | undefined>(undefined);

export function EdenProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>([]);
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [customDrivers, setCustomDrivers] = useState<CustomDriver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [gamesResult, settingsResult, driversResult] = await Promise.allSettled([
        storageService.getGames(),
        storageService.getSettings(),
        storageService.getCustomDrivers(),
      ]);

      setGames(gamesResult.status === 'fulfilled' ? gamesResult.value : []);
      setSettings(
        settingsResult.status === 'fulfilled'
          ? settingsResult.value
          : await storageService.getSettings()
      );
      setCustomDrivers(driversResult.status === 'fulfilled' ? driversResult.value : []);
    } catch (error) {
      console.error('[Yuzora] Falha ao carregar dados iniciais:', error);
      try {
        setSettings(await storageService.getSettings());
      } catch (fallbackError) {
        console.error('[Yuzora] Falha ao carregar configurações padrão:', fallbackError);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const refreshGames = useCallback(async () => {
    const data = await storageService.getGames();
    setGames(data);
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const updated = await storageService.toggleFavorite(id);
    setGames(updated);
  }, []);

  const deleteGame = useCallback(async (id: string) => {
    const updated = await storageService.deleteGame(id);
    setGames(updated);
  }, []);

  const addGame = useCallback(async (game: Game) => {
    await storageService.addGame(game);
    setGames(prev => [...prev, game]);
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<GlobalSettings>) => {
    const updated = await storageService.saveSettings(newSettings);
    setSettings(updated);
  }, []);

  const applyProfile = useCallback(async (profileId: string) => {
    const updated = await storageService.applyProfile(profileId);
    setSettings(updated);
  }, []);

  const exportConfig = useCallback(async () => {
    if (!settings) return '';
    return storageService.exportConfig(settings);
  }, [settings]);

  const addCustomDriver = useCallback(async (driver: CustomDriver) => {
    const updated = await storageService.addCustomDriver(driver);
    setCustomDrivers(updated);
  }, []);

  const removeCustomDriver = useCallback(async (driverId: string) => {
    const updated = await storageService.removeCustomDriver(driverId);
    setCustomDrivers(updated);
  }, []);

  const filteredGames = React.useMemo(() => {
    let result = [...games];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(g => g.title.toLowerCase().includes(q));
    }

    switch (activeFilter) {
      case 'favorites':
        result = result.filter(g => g.favorite);
        break;
      case 'nsp':
        result = result.filter(g => g.format === '.nsp');
        break;
      case 'xci':
        result = result.filter(g => g.format === '.xci');
        break;
      case 'perfect':
      case 'great':
      case 'good':
      case 'ingame':
        result = result.filter(g => g.compatibility === activeFilter);
        break;
    }

    switch (sortBy) {
      case 'recent':
        result = result.sort((a, b) => {
          if (!a.lastPlayed) return 1;
          if (!b.lastPlayed) return -1;
          return new Date(b.lastPlayed).getTime() - new Date(a.lastPlayed).getTime();
        });
        break;
      case 'title':
        result = result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'playtime':
        result = result.sort((a, b) => b.playTime - a.playTime);
        break;
      case 'added':
        result = result.sort((a, b) =>
          new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
        );
        break;
    }

    return result;
  }, [games, searchQuery, activeFilter, sortBy]);

  const activeProfile = settings?.activeProfileId ?? 'balanced';

  if (!settings) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={{ color: '#FFFFFF', marginTop: 16, fontSize: 14 }}>Iniciando Yuzora...</Text>
      </View>
    );
  }

  return (
    <EdenContext.Provider
      value={{
        games,
        settings,
        activeProfile,
        isLoading,
        searchQuery,
        activeFilter,
        sortBy,
        customDrivers,
        setSearchQuery,
        setActiveFilter,
        setSortBy,
        toggleFavorite,
        deleteGame,
        addGame,
        updateSettings,
        applyProfile,
        exportConfig,
        refreshGames,
        filteredGames,
        addCustomDriver,
        removeCustomDriver,
      }}
    >
      {children}
    </EdenContext.Provider>
  );
}
