import React, { useState, useCallback, memo, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';
import { Game } from '@/services/storageService';
import { COMPATIBILITY_LEVELS } from '@/constants/config';
import { requestStoragePermission } from '@/services/permissionsService';

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'favorites', label: 'Favoritos' },
  { id: 'nsp', label: '.NSP' },
  { id: 'xci', label: '.XCI' },
  { id: 'perfect', label: 'Perfeito' },
  { id: 'great', label: 'Ótimo' },
  { id: 'good', label: 'Bom' },
  { id: 'ingame', label: 'Em Jogo' },
];

const SORTS = [
  { id: 'recent', label: 'Recente' },
  { id: 'title', label: 'A-Z' },
  { id: 'playtime', label: 'Tempo' },
  { id: 'added', label: 'Adicionado' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

const GAME_COVERS: Record<string, string> = {
  '.nsp': 'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=400&q=80',
  '.xci': 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=400&q=80',
  '.nca': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80',
  '.nro': 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80',
};

const GameCard = memo(({ game, onPress, onToggleFavorite, onDelete, colors }: {
  game: Game;
  onPress: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
  colors: typeof DarkColors;
}) => {
  const compat = COMPATIBILITY_LEVELS[game.compatibility as keyof typeof COMPATIBILITY_LEVELS];
  const hours = Math.floor(game.playTime / 60);
  const mins = game.playTime % 60;
  const playTimeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  return (
    <Pressable
      style={({ pressed }) => [
        {
          flex: 1,
          height: 200,
          borderRadius: BorderRadius.lg,
          overflow: 'hidden',
          backgroundColor: colors.surfaceCard,
          borderWidth: 1,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
      onPress={onPress}
    >
      <Image
        source={{ uri: game.coverUrl }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
      />
      <View style={StyleSheet.absoluteFill}>
        <View style={{ flex: 1, padding: 8, justifyContent: 'space-between', backgroundColor: 'rgba(0,0,0,0.28)' }}>
          <View style={[{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.full, gap: 4 }, { backgroundColor: (compat?.color ?? '#888') + '33' }]}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: compat?.color }} />
            <Text style={{ fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: compat?.color }}>{compat?.label}</Text>
          </View>
          <View>
            <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#F0F0F0', marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }} numberOfLines={2}>{game.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
              <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>{game.format.toUpperCase().replace('.', '')}</Text>
              <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>·</Text>
              <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>{game.size}</Text>
              {game.playTime > 0 && (
                <>
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>·</Text>
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>{playTimeStr}</Text>
                </>
              )}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 4, marginTop: 6 }}>
              <TouchableOpacity
                style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center' }}
                onPress={onToggleFavorite}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={game.favorite ? 'heart' : 'heart-outline'} size={16} color={game.favorite ? '#FF4444' : 'rgba(255,255,255,0.7)'} />
              </TouchableOpacity>
              <TouchableOpacity
                style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center' }}
                onPress={onDelete}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons name="delete-outline" size={16} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
});

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { colors: C, isDark } = useThemeColors();
  const {
    filteredGames,
    isLoading,
    searchQuery,
    activeFilter,
    sortBy,
    setSearchQuery,
    setActiveFilter,
    setSortBy,
    toggleFavorite,
    deleteGame,
    addGame,
    activeProfile,
  } = useEden();
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [importing, setImporting] = useState(false);

  const styles = useMemo(() => makeStyles(C), [C]);

  const handleImportROM = useCallback(async () => {
    try {
      setImporting(true);

      const granted = await requestStoragePermission();
      if (!granted) {
        showAlert(
          'Permissão Necessária',
          'O Yuzora precisa de acesso ao armazenamento para importar ROMs.\n\nVá em: Configurações → Apps → Yuzora → Permissões → Armazenamento → Permitir.',
          [{ text: 'OK', style: 'cancel' }]
        );
        setImporting(false);
        return;
      }

      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: false,
        multiple: true,
      });

      if (result.canceled) {
        setImporting(false);
        return;
      }

      const VALID_FORMATS = ['.nsp', '.xci', '.nca', '.nro'];
      const added: string[] = [];
      const invalid: string[] = [];

      for (const asset of result.assets) {
        const name = asset.name ?? 'unknown';
        const lowerName = name.toLowerCase();
        const format = VALID_FORMATS.find(f => lowerName.endsWith(f));

        if (!format) {
          invalid.push(name);
          continue;
        }

        const titleClean = name
          .replace(/\.[^.]+$/, '')
          .replace(/[\[\(].*?[\]\)]/g, '')
          .replace(/[_-]+/g, ' ')
          .trim();

        const newGame: Game = {
          id: `rom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title: titleClean || name,
          path: asset.uri,
          format,
          size: asset.size ? formatFileSize(asset.size) : 'Desconhecido',
          coverUrl: GAME_COVERS[format] ?? GAME_COVERS['.nsp'],
          compatibility: 'good',
          playTime: 0,
          lastPlayed: null,
          addedAt: new Date().toISOString().split('T')[0],
          favorite: false,
        };

        await addGame(newGame);
        added.push(titleClean || name);
      }

      if (added.length > 0 && invalid.length === 0) {
        showAlert(
          `${added.length} ROM${added.length > 1 ? 's' : ''} Importada${added.length > 1 ? 's' : ''}`,
          added.map(n => `• ${n}`).join('\n')
        );
      } else if (added.length > 0 && invalid.length > 0) {
        showAlert(
          `${added.length} importada${added.length > 1 ? 's' : ''}, ${invalid.length} ignorada${invalid.length > 1 ? 's' : ''}`,
          `Importadas:\n${added.map(n => `• ${n}`).join('\n')}\n\nFormato inválido:\n${invalid.map(n => `• ${n}`).join('\n')}`
        );
      } else {
        showAlert(
          'Formato Inválido',
          `Apenas arquivos .NSP, .XCI, .NCA e .NRO são suportados.\n\nArquivo${invalid.length > 1 ? 's' : ''} selecionado${invalid.length > 1 ? 's' : ''}:\n${invalid.map(n => `• ${n}`).join('\n')}`
        );
      }
    } catch {
      showAlert('Erro ao Importar', 'Não foi possível importar a ROM. Verifique as permissões de armazenamento.');
    } finally {
      setImporting(false);
    }
  }, [addGame, showAlert]);

  const handleDeleteGame = useCallback((game: Game) => {
    showAlert(
      'Remover jogo',
      `Remover "${game.title}" da biblioteca? (O arquivo original não será deletado)`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => deleteGame(game.id) },
      ]
    );
  }, [showAlert, deleteGame]);

  const renderGame = useCallback(({ item }: { item: Game }) => (
    <GameCard
      game={item}
      onPress={() => router.push(`/game/${item.id}`)}
      onToggleFavorite={() => toggleFavorite(item.id)}
      onDelete={() => handleDeleteGame(item)}
      colors={C}
    />
  ), [router, toggleFavorite, handleDeleteGame, C]);

  const keyExtractor = useCallback((item: Game) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={C.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.logoMark, { backgroundColor: C.primary }]}>
            <MaterialIcons name="videogame-asset" size={16} color={C.textOnPrimary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Yuzora</Text>
            <Text style={styles.headerSub}>
              {filteredGames.length} jogos · <Text style={[styles.profileName, { color: C.primary }]}>{activeProfile}</Text>
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: importing ? C.primaryDim : C.accent }, importing && { opacity: 0.7 }]}
          onPress={handleImportROM}
          disabled={importing}
          activeOpacity={0.8}
        >
          {importing
            ? <ActivityIndicator size="small" color="#FFFFFF" />
            : <MaterialIcons name="add" size={22} color="#FFFFFF" />}
        </TouchableOpacity>
      </View>

      {/* Import hint banner (shown when library is empty) */}
      {filteredGames.length === 0 && !isLoading && searchQuery.length === 0 && (
        <TouchableOpacity style={[styles.importBanner, { backgroundColor: C.primaryMuted, borderColor: C.primary + '55' }]} onPress={handleImportROM} activeOpacity={0.85}>
          <MaterialIcons name="upload-file" size={22} color={C.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.importBannerTitle, { color: C.primary }]}>Importar ROMs</Text>
            <Text style={[styles.importBannerDesc, { color: C.textSecondary }]}>Toque para adicionar arquivos .NSP, .XCI, .NCA do armazenamento</Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color={C.primary} />
        </TouchableOpacity>
      )}

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={18} color={C.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar jogos..."
            placeholderTextColor={C.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialIcons name="close" size={16} color={C.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.sortBtn, showSortMenu && { borderColor: C.primary, backgroundColor: C.primaryMuted }]}
          onPress={() => setShowSortMenu(s => !s)}
        >
          <MaterialIcons name="sort" size={20} color={showSortMenu ? C.primary : C.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Sort dropdown */}
      {showSortMenu && (
        <View style={styles.sortMenu}>
          {SORTS.map(s => (
            <TouchableOpacity
              key={s.id}
              style={[styles.sortOption, sortBy === s.id && { backgroundColor: C.primaryMuted }]}
              onPress={() => { setSortBy(s.id); setShowSortMenu(false); }}
            >
              <Text style={[styles.sortOptionText, sortBy === s.id && { color: C.primary, fontWeight: FontWeight.semibold }]}>
                {s.label}
              </Text>
              {sortBy === s.id && <MaterialIcons name="check" size={14} color={C.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Filter Chips */}
      <View style={{ height: 44, marginBottom: Spacing.sm }}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={item => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: Spacing.md, gap: Spacing.sm, alignItems: 'center' }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, activeFilter === item.id && { backgroundColor: C.primaryMuted, borderColor: C.primary }]}
              onPress={() => setActiveFilter(item.id)}
            >
              <Text style={[styles.chipText, activeFilter === item.id && { color: C.primary, fontWeight: FontWeight.semibold }]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Game Grid */}
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={{ color: C.textSecondary, marginTop: 12, fontSize: FontSize.sm }}>Carregando biblioteca...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredGames}
          renderItem={renderGame}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.gameList}
          columnWrapperStyle={{ gap: Spacing.sm, marginBottom: Spacing.sm }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="videogame-asset-off" size={64} color={C.textMuted} />
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'Nenhum resultado' : 'Biblioteca vazia'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? `Nenhum jogo encontrado para "${searchQuery}"`
                  : 'Toque no + para adicionar ROMs (.NSP, .XCI, .NCA)'}
              </Text>
              {!searchQuery && (
                <TouchableOpacity
                  style={[styles.emptyAddBtn, { backgroundColor: C.primary }]}
                  onPress={handleImportROM}
                  activeOpacity={0.85}
                >
                  <MaterialIcons name="add" size={18} color={C.textOnPrimary} />
                  <Text style={[styles.emptyAddText, { color: C.textOnPrimary }]}>Importar ROM</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 36, height: 36, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: C.textPrimary, letterSpacing: -0.5 },
  headerSub: { fontSize: FontSize.sm, color: C.textSecondary, marginTop: 2 },
  profileName: { fontWeight: FontWeight.semibold, textTransform: 'capitalize' },
  addBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  importBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: Spacing.md, marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg, borderWidth: 1,
    padding: Spacing.md,
  },
  importBannerTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  importBannerDesc: { fontSize: FontSize.xs, marginTop: 2 },
  searchRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm, gap: Spacing.sm },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.surfaceElevated, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, height: 42, borderWidth: 1, borderColor: C.border },
  searchInput: { flex: 1, fontSize: FontSize.md, color: C.textPrimary, paddingVertical: 0 },
  sortBtn: { width: 42, height: 42, borderRadius: BorderRadius.md, backgroundColor: C.surfaceElevated, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.border },
  sortMenu: { marginHorizontal: Spacing.md, backgroundColor: C.surfaceElevated, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: C.border, marginBottom: Spacing.sm, overflow: 'hidden' },
  sortOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  sortOptionText: { fontSize: FontSize.md, color: C.textSecondary },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full, backgroundColor: C.surfaceElevated, borderWidth: 1, borderColor: C.border },
  chipText: { fontSize: FontSize.sm, color: C.textSecondary, fontWeight: FontWeight.medium },
  gameList: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: Spacing.md, paddingHorizontal: Spacing.xl },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: C.textSecondary },
  emptySubtitle: { fontSize: FontSize.sm, color: C.textMuted, textAlign: 'center', lineHeight: 20 },
  emptyAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.lg, paddingVertical: 12, borderRadius: BorderRadius.lg, marginTop: Spacing.sm },
  emptyAddText: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
});
