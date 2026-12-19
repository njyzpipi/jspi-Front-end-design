const DEFAULT_PREFERENCES = { bgm: false, effects: true, volume: 0.24 };
const STORAGE_KEY = 'orbit-audio-preferences';
const SCENES = {
  situation: { notes: [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [43, 50, 55, 59]], pulse: [69, 72, 76, 72, 67, 71, 74, 71] },
  analysis: { notes: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], pulse: [72, 76, 79, 76, 71, 74, 79, 74] },
  intel: { notes: [[38, 45, 50, 53], [36, 43, 48, 52], [34, 41, 46, 50], [36, 43, 48, 51]], pulse: [65, 69, 72, 69, 64, 67, 71, 67] },
  playback: { notes: [[41, 48, 53, 57], [43, 50, 55, 59], [38, 45, 50, 53], [45, 52, 57, 60]], pulse: [69, 72, 76, 79, 76, 72, 71, 74] }
};

let preferences = readPreferences();
let audioContext;
let masterGain;
let musicGain;
let effectsGain;
let scene = 'situation';
let sceneStep = 0;
let musicTimer;
let lastEffectAt = new Map();

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return saved ? { ...DEFAULT_PREFERENCES, ...saved } : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function persistPreferences() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch { /* Storage may be unavailable in private browsing. */ }
}

function ensureAudio() {
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return false;
    audioContext = new AudioContextConstructor();
    masterGain = audioContext.createGain();
    musicGain = audioContext.createGain();
    effectsGain = audioContext.createGain();
    musicGain.connect(masterGain);
    effectsGain.connect(masterGain);
    masterGain.connect(audioContext.destination);
    masterGain.gain.value = preferences.volume;
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return true;
}

function noteFrequency(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function playNote(note, start, duration, volume, type, destination, filterFrequency) {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(noteFrequency(note), start);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFrequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.35);
  envelope.gain.setValueAtTime(volume, start + Math.max(0.4, duration - 0.65));
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(filter);
  filter.connect(envelope);
  envelope.connect(destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function scheduleMusic() {
  if (!audioContext || !preferences.bgm) return;
  const track = SCENES[scene] ?? SCENES.situation;
  const start = audioContext.currentTime + 0.08;
  const chord = track.notes[sceneStep % track.notes.length];
  chord.forEach((note, index) => playNote(note, start, 4.5, index === 0 ? 0.065 : 0.042, 'sine', musicGain, 720));
  if (sceneStep % 2 === 0) {
    const melody = track.pulse[(sceneStep / 2) % track.pulse.length];
    playNote(melody, start + 0.15, 1.9, 0.045, 'triangle', musicGain, 1350);
    playNote(melody + 12, start + 2.1, 1.2, 0.025, 'sine', musicGain, 1800);
  }
  sceneStep += 1;
  musicTimer = window.setTimeout(scheduleMusic, 4000);
}

function startMusic() {
  if (!ensureAudio()) return;
  window.clearTimeout(musicTimer);
  musicGain.gain.cancelScheduledValues(audioContext.currentTime);
  musicGain.gain.setTargetAtTime(0.72, audioContext.currentTime, 1.2);
  scheduleMusic();
}

function stopMusic() {
  window.clearTimeout(musicTimer);
  if (!audioContext || !musicGain) return;
  musicGain.gain.cancelScheduledValues(audioContext.currentTime);
  musicGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.45);
}

export function getAudioPreferences() {
  return { ...preferences };
}

export function setAudioPreferences(next) {
  preferences = { ...preferences, ...next };
  persistPreferences();
  if (masterGain) masterGain.gain.setTargetAtTime(preferences.volume, audioContext.currentTime, 0.04);
  if (preferences.bgm) startMusic(); else stopMusic();
  if (preferences.effects || preferences.bgm) ensureAudio();
  return getAudioPreferences();
}

export function setMusicScene(nextScene) {
  if (!SCENES[nextScene] || scene === nextScene) return;
  scene = nextScene;
  sceneStep = 0;
  if (preferences.bgm && audioContext) startMusic();
}

export function playUiSound(kind = 'click') {
  if (!preferences.effects || !ensureAudio()) return;
  const nowMs = performance.now();
  const throttle = kind === 'scrub' ? 180 : 55;
  if (nowMs - (lastEffectAt.get(kind) ?? 0) < throttle) return;
  lastEffectAt.set(kind, nowMs);

  const now = audioContext.currentTime + 0.005;
  const presets = {
    select: { notes: [76, 84], duration: 0.11, type: 'sine' },
    layer: { notes: [68, 76], duration: 0.16, type: 'triangle' },
    navigation: { notes: [72, 79, 84], duration: 0.19, type: 'sine' },
    playback: { notes: [60, 67], duration: 0.24, type: 'triangle' },
    scrub: { notes: [64], duration: 0.08, type: 'sine' },
    action: { notes: [70, 78], duration: 0.13, type: 'triangle' },
    click: { notes: [72], duration: 0.075, type: 'sine' }
  };
  const preset = presets[kind] ?? presets.click;
  preset.notes.forEach((note, index) => playNote(note, now + index * 0.065, preset.duration, 0.11, preset.type, effectsGain, 2600));
}
