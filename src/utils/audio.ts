// Simple Web Audio API synthesizer for retro-game sound effects
let audioCtx: AudioContext | null = null;
let soundVolume = 0.5; // Default volume (0 to 1)

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export const setGlobalVolume = (volume: number) => {
  soundVolume = Math.max(0, Math.min(1, volume));
};

export const playSound = (type: 'click' | 'tick' | 'lock' | 'win' | 'lose' | 'deposit') => {
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state === 'suspended') return;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        // High, short click
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.05);
        gainNode.gain.setValueAtTime(soundVolume * 0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }
      case 'tick': {
        // Wooden mechanical block tick (for countdowns < 10s)
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(350, now);
        gainNode.gain.setValueAtTime(soundVolume * 0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'lock': {
        // Descending sweeps for bet lock
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.35);
        gainNode.gain.setValueAtTime(soundVolume * 0.12, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
      case 'win': {
        // Uplifting major arpeggio
        osc.type = 'sine';
        const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        gainNode.gain.setValueAtTime(0.01, now);
        
        freqs.forEach((freq, idx) => {
          const noteTime = now + idx * 0.1;
          osc.frequency.setValueAtTime(freq, noteTime);
          gainNode.gain.setValueAtTime(soundVolume * 0.2, noteTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, noteTime + 0.15);
        });
        
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      }
      case 'lose': {
        // Sad sliding descending tone
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.4);
        gainNode.gain.setValueAtTime(soundVolume * 0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
      case 'deposit': {
        // High pitch cash register ring
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.setValueAtTime(1500, now + 0.08);
        gainNode.gain.setValueAtTime(soundVolume * 0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
    }
  } catch (err) {
    // Graceful fallback for browsers inhibiting AudioContext on startup
    console.warn('Audio context playback failed / blocked by privacy settings:', err);
  }
};

// Auto-enable audio context on standard human touch events
export const enableAudioContextOnInteraction = () => {
  const resume = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        // Context successfully started
        cleanup();
      });
    } else if (ctx) {
      cleanup();
    }
  };

  const cleanup = () => {
    window.removeEventListener('click', resume);
    window.removeEventListener('touchstart', resume);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('click', resume);
    window.addEventListener('touchstart', resume);
  }
};
