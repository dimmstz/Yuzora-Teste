# Yuzora — Nintendo Switch Emulator Launcher

**Pacote:** `com.dimm.yuzora`  
**Stack:** React Native + Expo (SDK 52) · TypeScript · Expo Router  
**Dispositivo de referência:** Samsung Galaxy M23 (Snapdragon 750G / Adreno 619)

---

## ⚠️ Importante sobre Emulação

O **Yuzora** é um **launcher e configurador** para o [Eden Emulator](https://git.eden-emu.dev/eden-emu/eden) (fork do Yuzu). O núcleo de emulação é escrito em **C++ nativo** e **não pode ser compilado via Expo/React Native**. O app gerencia biblioteca de ROMs, perfis de desempenho, drivers Vulkan e controles virtuais, exportando configurações compatíveis com o Eden.

Para emulação real, é necessário instalar o **Eden APK nativo** (compilado com Android NDK) junto com este app.

---

## 📦 Funcionalidades

- **Biblioteca de ROMs** — Importar e gerenciar arquivos `.NSP`, `.XCI`, `.NCA`
- **Perfis de desempenho** — Bateria / Balanceado / Desempenho / Ultra
- **Seleção de resolução** — 540p, 720p, 1080p, 1440p
- **Gerenciador de drivers Vulkan** — Turnip (Mesa), Sistema, Custom `.so`
- **Controles touch** — Overlay completo do Nintendo Switch
- **Configurações avançadas** — GPU shader, CPU multicore, FSR, VSync, áudio
- **Tema** — Automático / Claro / Escuro
- **Permissões** — Android 10–14 (storage, media)

---

## 🛠️ Pré-requisitos

```bash
# Node.js 18+ 
node --version   # >= 18.0.0

# Expo CLI
npm install -g expo-cli@latest
npm install -g eas-cli@latest

# Android Studio (para emulador ou compilação local)
# https://developer.android.com/studio

# Java 17 (para builds locais)
java --version   # >= 17
```

---

## 🚀 Instalação e Execução

### 1. Instalar dependências

```bash
npm install
```

### 2. Rodar em modo de desenvolvimento

```bash
# Expo Go (apenas JS, sem módulos nativos)
npx expo start

# Com tunnel (para testar no celular físico via QR)
npx expo start --tunnel

# Android específico
npx expo start --android
```

### 3. Prebuild (gera pasta android/ nativa)

```bash
npx expo prebuild --platform android
```

---

## 📱 Compilar APK via EAS Build (Recomendado)

### Configuração inicial (apenas uma vez)

```bash
# Fazer login na conta Expo
eas login

# Configurar projeto (já possui eas.json configurado)
eas build:configure
```

### Build de desenvolvimento (APK para instalar direto)

```bash
eas build --platform android --profile development
```

### Build de preview (APK standalone, sem Expo Go)

```bash
eas build --platform android --profile preview
```

### Build de produção (AAB para Google Play)

```bash
eas build --platform android --profile production
```

> Os builds ficam disponíveis em: https://expo.dev/accounts/[sua-conta]/projects/yuzora/builds  
> Faça download do APK e instale via `adb install yuzora.apk` ou direto no dispositivo.

---

## 📱 Compilar APK Localmente (sem EAS)

```bash
# 1. Gerar pasta android/
npx expo prebuild --platform android --clean

# 2. Entrar na pasta android
cd android

# 3. Build debug APK
./gradlew assembleDebug

# 4. APK gerado em:
# android/app/build/outputs/apk/debug/app-debug.apk

# 5. Instalar via ADB
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔧 Configurações de Build Local

### Variáveis de ambiente necessárias

```bash
# No arquivo .env (criar na raiz)
EXPO_PUBLIC_APP_VERSION=1.0.0
```

### Configuração do Android SDK

```bash
# No ~/.bashrc ou ~/.zshrc:
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## 📂 Estrutura do Projeto

```
yuzora/
├── app/                    # Telas (Expo Router)
│   ├── (tabs)/             # Tabs: Biblioteca, Desempenho, Configurações, Sobre
│   │   ├── index.tsx       # Biblioteca de jogos
│   │   ├── performance.tsx # Perfis e resolução
│   │   ├── settings.tsx    # Configurações principais
│   │   └── about.tsx       # Sobre o app
│   ├── advanced-settings.tsx  # Configurações avançadas
│   ├── driver-manager.tsx     # Gerenciador de drivers Vulkan
│   ├── controls-mapping.tsx   # Mapeamento de controles touch
│   └── game/[id].tsx          # Detalhes do jogo
├── assets/images/          # Ícone e imagens
├── constants/
│   ├── theme.ts            # Design tokens (cores, fontes, espaçamentos)
│   └── config.ts           # Configurações do emulador
├── contexts/
│   └── EdenContext.tsx     # Estado global do app
├── hooks/
│   ├── useEden.ts          # Hook de acesso ao contexto
│   └── useThemeColors.ts   # Hook de tema dinâmico
└── services/
    ├── storageService.ts   # AsyncStorage (jogos, settings)
    └── permissionsService.ts  # Permissões Android 10–14
```

---

## 🔑 Permissões Android

O app solicita as seguintes permissões em runtime:

| Permissão | Android | Uso |
|-----------|---------|-----|
| `READ_EXTERNAL_STORAGE` | 10–12 | Leitura de ROMs e drivers |
| `WRITE_EXTERNAL_STORAGE` | 10 | Salvar configurações |
| `MANAGE_EXTERNAL_STORAGE` | 11+ | Acesso amplo ao armazenamento |
| `READ_MEDIA_IMAGES` | 13+ | Capas de jogos |
| `READ_MEDIA_VIDEO` | 13+ | Vídeos de gameplay |
| `READ_MEDIA_AUDIO` | 13+ | Áudio |
| `READ_MEDIA_VISUAL_USER_SELECTED` | 14+ | Acesso granular (Android 14) |

---

## 🎮 Integração com Eden Emulator

Para usar o Yuzora como launcher real do Eden:

1. Baixe o Eden APK: https://git.eden-emu.dev/eden-emu/eden
2. Instale o Eden APK no dispositivo
3. O Yuzora exporta configurações em formato `.ini` compatível com Eden
4. Coloque as ROMs em `/sdcard/yuzora/roms/`
5. O Eden lê automaticamente a pasta de ROMs configurada

### Compilar Eden nativamente (avançado)

```bash
git clone https://git.eden-emu.dev/eden-emu/eden.git
cd eden

# Requisitos: Android NDK r26b, CMake 3.28+, Qt 6.5+
./build_android.sh
```

---

## 🐛 Solução de Problemas

### App não abre no dispositivo
```bash
adb logcat | grep "com.dimm.yuzora"
```

### Erro de permissão ao importar ROMs
- Acesse: Configurações → Apps → Yuzora → Permissões → Armazenamento → Permitir acesso a todos os arquivos

### Build falha no Gradle
```bash
cd android && ./gradlew clean
npx expo prebuild --platform android --clean
```

### Dependências desatualizadas
```bash
npx expo install --check
npx expo-doctor
```

---

## 📋 Changelog

### v1.0.0
- Biblioteca de ROMs com filtros e busca
- 4 perfis de desempenho otimizados para Galaxy M23
- Seleção de resolução (540p–1440p)
- Gerenciador de drivers Vulkan com importação `.so`
- Controles touch overlay completo Nintendo Switch
- Configurações avançadas GPU/CPU/Áudio
- Tema automático/claro/escuro
- Permissões Android 10–14

---

## 📄 Licença

Este projeto é um frontend/launcher open source. O Eden Emulator possui sua própria licença — consulte https://git.eden-emu.dev/eden-emu/eden
