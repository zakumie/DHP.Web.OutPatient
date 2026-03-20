/**
 * DTMF (Dual-Tone Multi-Frequency) tone frequencies
 * Standard telephone keypad frequencies
 */
const DTMF_FREQUENCIES: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

const TONE_DURATION_MS = 200;
const TONE_VOLUME = 0.1; // 10% volume to avoid being too loud

/**
 * Play a DTMF tone for the given digit using Web Audio API
 * @param digit The digit to play (0-9, *, #)
 */
export const playDTMFTone = (digit: string): void => {
  const frequencies = DTMF_FREQUENCIES[digit];
  
  if (!frequencies) {
    console.warn(`[playDTMFTone] Invalid digit: ${digit}`);
    return;
  }

  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const [freq1, freq2] = frequencies;

    // Create two oscillators for the dual-tone
    const oscillator1 = audioContext.createOscillator();
    const oscillator2 = audioContext.createOscillator();
    
    // Create gain node for volume control
    const gainNode = audioContext.createGain();
    
    // Configure oscillators
    oscillator1.type = 'sine';
    oscillator1.frequency.value = freq1;
    oscillator2.type = 'sine';
    oscillator2.frequency.value = freq2;
    
    // Set volume
    gainNode.gain.value = TONE_VOLUME;
    
    // Connect audio graph: oscillators -> gain -> destination
    oscillator1.connect(gainNode);
    oscillator2.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Play tone
    const startTime = audioContext.currentTime;
    oscillator1.start(startTime);
    oscillator2.start(startTime);
    
    // Stop after duration
    oscillator1.stop(startTime + TONE_DURATION_MS / 1000);
    oscillator2.stop(startTime + TONE_DURATION_MS / 1000);
    
    // Cleanup after tone completes
    setTimeout(() => {
      audioContext.close();
    }, TONE_DURATION_MS + 100);
  } catch (error) {
    console.error('[playDTMFTone] Failed to play tone:', error);
  }
};
