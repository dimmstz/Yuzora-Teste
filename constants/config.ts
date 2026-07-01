// Eden Emulator Configuration Defaults
// Reference: Galaxy M23 (Snapdragon 750G / Adreno 619)

export const DEVICE_PROFILES = {
  galaxyM23: {
    name: 'Galaxy M23',
    cpu: 'Snapdragon 750G',
    gpu: 'Adreno 619',
    ram: '4GB / 6GB',
    maxResolution: '1080p',
    recommendedResolution: '720p',
    supportsVulkan: true,
    supportsOpenGL: true,
    driver: 'turnip',
  },
};

export const RESOLUTION_OPTIONS = [
  { label: '0.5x (540p)', value: '540p', width: 960, height: 540, description: 'Máximo FPS' },
  { label: 'Nativo (720p)', value: '720p', width: 1280, height: 720, description: 'Melhor performance' },
  { label: '1080p', value: '1080p', width: 1920, height: 1080, description: 'Qualidade balanceada' },
  { label: '2x Upscale (1440p)', value: '1440p', width: 2560, height: 1440, description: 'Alta qualidade' },
];

export const ANTI_ALIASING_OPTIONS = [
  { label: 'Nenhum', value: 'none' },
  { label: 'FXAA', value: 'fxaa' },
  { label: 'SMAA', value: 'smaa' },
  { label: 'TAA', value: 'taa' },
];

export const ANISOTROPIC_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '2x', value: 2 },
  { label: '4x', value: 4 },
  { label: '8x', value: 8 },
  { label: '16x', value: 16 },
];

export const PERFORMANCE_PROFILES = [
  {
    id: 'powersave',
    name: 'Bateria',
    icon: 'battery-saver',
    color: '#00D4FF',
    description: 'Menor consumo de energia',
    settings: {
      cpuBoost: false,
      gpuBoost: false,
      limitFPS: 30,
      asyncShaders: false,
      nvidiaFsrEnabled: false,
      resolution: '540p',
      accuracyLevel: 'low',
    },
  },
  {
    id: 'balanced',
    name: 'Balanceado',
    icon: 'balance',
    color: '#FFB800',
    description: 'Equilíbrio entre performance e bateria',
    settings: {
      cpuBoost: false,
      gpuBoost: false,
      limitFPS: 60,
      asyncShaders: true,
      nvidiaFsrEnabled: false,
      resolution: '720p',
      accuracyLevel: 'normal',
    },
  },
  {
    id: 'performance',
    name: 'Desempenho',
    icon: 'speed',
    color: '#39FF14',
    description: 'Máxima performance para jogos exigentes',
    settings: {
      cpuBoost: true,
      gpuBoost: true,
      limitFPS: 0,
      asyncShaders: true,
      nvidiaFsrEnabled: true,
      resolution: '720p',
      accuracyLevel: 'high',
    },
  },
  {
    id: 'ultra',
    name: 'Ultra',
    icon: 'bolt',
    color: '#FF4444',
    description: 'Overclock máximo (pode esquentar)',
    settings: {
      cpuBoost: true,
      gpuBoost: true,
      limitFPS: 0,
      asyncShaders: true,
      nvidiaFsrEnabled: true,
      resolution: '1080p',
      accuracyLevel: 'high',
    },
  },
];

export const DRIVER_OPTIONS = [
  {
    id: 'system',
    name: 'Driver do Sistema',
    description: 'Driver Adreno padrão do Android',
    compatible: true,
    recommended: false,
  },
  {
    id: 'turnip',
    name: 'Turnip (Mesa)',
    description: 'Mesa Vulkan para Adreno — maior compatibilidade',
    compatible: true,
    recommended: true,
  },
  {
    id: 'custom',
    name: 'Driver Personalizado',
    description: 'Carregue um driver .so customizado',
    compatible: true,
    recommended: false,
  },
];

export const SUPPORTED_FORMATS = ['.nsp', '.xci', '.nca', '.nro'];

export const SHADER_BACKEND_OPTIONS = [
  { label: 'GLSL', value: 'glsl', description: 'Compatibilidade padrão' },
  { label: 'GLASM', value: 'glasm', description: 'Assembly OpenGL — Adreno 619' },
  { label: 'SPIRV', value: 'spirv', description: 'Melhor para Vulkan (requer suporte)' },
];

export const AUDIO_BACKEND_OPTIONS = [
  { label: 'SDL2', value: 'sdl2', description: 'Backend padrão Android' },
  { label: 'OpenAL', value: 'openal', description: 'Áudio 3D completo' },
  { label: 'Desativado', value: 'none', description: 'Sem áudio (máx. performance)' },
];

export const AUDIO_LATENCY_OPTIONS = [
  { label: 'Baixa (melhor sync)', value: 'low' },
  { label: 'Normal', value: 'normal' },
  { label: 'Alta (menos travadas)', value: 'high' },
];

export const FPS_CAP_OPTIONS = [
  { label: 'Sem limite', value: 0 },
  { label: '30 FPS', value: 30 },
  { label: '60 FPS', value: 60 },
  { label: '90 FPS', value: 90 },
  { label: '120 FPS', value: 120 },
];

export const ACCURACY_LEVEL_OPTIONS = [
  { label: 'Baixa (+ FPS)', value: 'low', description: 'Pode causar glitches em alguns jogos' },
  { label: 'Normal', value: 'normal', description: 'Equilíbrio recomendado para M23' },
  { label: 'Alta (+ compatibilidade)', value: 'high', description: 'Mais lenta mas mais precisa' },
];

export const ASPECT_RATIO_OPTIONS = [
  { label: '16:9 (padrão)', value: '16:9' },
  { label: '4:3 (retro)', value: '4:3' },
  { label: '21:9 (ultrawide)', value: '21:9' },
  { label: 'Esticar tela', value: 'stretch' },
];

export const MEMORY_LAYOUT_OPTIONS = [
  { label: 'Padrão (6 GB)', value: '6gb', description: 'Configuração padrão do Switch' },
  { label: 'Estendida (8 GB)', value: '8gb', description: 'Pode melhorar jogos open-world' },
  { label: 'Ultra (unsafe)', value: 'unsafe', description: 'Risco de crash — apenas avançado' },
];

export const LOG_LEVEL_OPTIONS = [
  { label: 'Nenhum', value: 'off' },
  { label: 'Erro', value: 'error' },
  { label: 'Aviso', value: 'warning' },
  { label: 'Info', value: 'info' },
  { label: 'Debug (lento)', value: 'debug' },
];

export const TEXTURE_FILTER_OPTIONS = [
  { label: 'Nearest (retro)', value: 'nearest' },
  { label: 'Bilinear', value: 'bilinear' },
  { label: 'Bicubic', value: 'bicubic' },
  { label: 'ScaleForce', value: 'scaleforce' },
  { label: 'xBRZ Freescale', value: 'xbrz' },
];

export const VSYNC_OPTIONS = [
  { label: 'Desativado', value: 'off' },
  { label: 'Ativado', value: 'on' },
  { label: 'FIFO Relaxado', value: 'fifo_relaxed', description: 'Reduz stutters Vulkan' },
  { label: 'Mailbox', value: 'mailbox', description: 'Melhor latência' },
];

export const COMPATIBILITY_LEVELS = {
  perfect: { label: 'Perfeito', color: '#39FF14', desc: 'Funciona sem problemas' },
  great: { label: 'Ótimo', color: '#00D4FF', desc: 'Pequenos problemas gráficos' },
  good: { label: 'Bom', color: '#FFB800', desc: 'Jogável com pequenos bugs' },
  ingame: { label: 'Em Jogo', color: '#FF8C00', desc: 'Chega ao menu, bugs notáveis' },
  bad: { label: 'Ruim', color: '#FF4444', desc: 'Crashes frequentes' },
  nothing: { label: 'Nada', color: '#555555', desc: 'Não inicia' },
};
