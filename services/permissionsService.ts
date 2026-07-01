import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';

/**
 * Solicita permissões de armazenamento compatíveis com Android 10–14.
 *
 * Android 10 (API 29): READ/WRITE_EXTERNAL_STORAGE via MediaLibrary
 * Android 11–12 (API 30–32): READ_EXTERNAL_STORAGE (sem WRITE direto)
 * Android 13 (API 33): READ_MEDIA_IMAGES / READ_MEDIA_VIDEO / READ_MEDIA_AUDIO
 * Android 14 (API 34): READ_MEDIA_VISUAL_USER_SELECTED (granular)
 */
export async function requestStoragePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync(true);

    if (status === 'granted') return true;

    // Android 14+ aceita acesso parcial
    if (status === 'limited') return true;

    if (!canAskAgain) return false;

    return false;
  } catch {
    // Em alguns casos o expo-media-library falha no Android 13+
    // Mas expo-document-picker ainda pode funcionar com sua própria intent
    return true;
  }
}

/**
 * Verifica se permissões de leitura estão concedidas sem pedir ao usuário.
 */
export async function checkStoragePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const { status } = await MediaLibrary.getPermissionsAsync();
    return status === 'granted' || status === 'limited';
  } catch {
    return true;
  }
}
