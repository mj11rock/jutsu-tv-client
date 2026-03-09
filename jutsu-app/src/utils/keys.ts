export const KeyCode = {
  LEFT: 37,
  UP: 38,
  RIGHT: 39,
  DOWN: 40,
  ENTER: 13,
  BACK: 10009,
  PLAY_PAUSE: 10252,
  PLAY: 415,
  PAUSE: 19,
  REWIND: 412,
  FAST_FORWARD: 417,
  STOP: 413,
  RED: 403,
  GREEN: 404,
  YELLOW: 405,
  BLUE: 406,
  NUM_0: 48,
  NUM_1: 49,
  NUM_2: 50,
  NUM_3: 51,
  NUM_4: 52,
  NUM_5: 53,
  NUM_6: 54,
  NUM_7: 55,
  NUM_8: 56,
  NUM_9: 57,
} as const;

export function registerTizenKeys(): void {
  try {
    const tizen = (window as any).tizen;
    if (!tizen?.tvinputdevice) return;

    const keysToRegister = [
      'MediaPlayPause',
      'MediaPlay',
      'MediaPause',
      'MediaRewind',
      'MediaFastForward',
      'MediaStop',
      'ColorF0Red',
      'ColorF1Green',
      'ColorF2Yellow',
      'ColorF3Blue',
    ];

    keysToRegister.forEach((key) => {
      try {
        tizen.tvinputdevice.registerKey(key);
      } catch {
        // Key might not be available on this device
      }
    });
  } catch {
    // Not running on Tizen
  }
}
