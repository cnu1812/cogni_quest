const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY as string;
// Voice ID for soothing female tutor "Rachel" / "Bella"
const DEFAULT_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; 

class SpeechService {
  private currentAudio: HTMLAudioElement | null = null;

  /**
   * Speaks text using ElevenLabs TTS with automatic Web Speech fallback.
   */
  public async speakText(text: string, onStart?: () => void, onEnd?: () => void): Promise<void> {
    this.stopSpeaking();

    try {
      // Attempt ElevenLabs API call
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${DEFAULT_VOICE_ID}/stream`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.75,
            similarity_boost: 0.85,
            style: 0.1,
            use_speaker_boost: true
          }
        })
      });

      if (!response.ok) {
        throw new Error(`ElevenLabs API error: ${response.status}`);
      }

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      this.currentAudio = audio;

      audio.onplay = () => {
        if (onStart) onStart();
      };
      audio.onended = () => {
        if (onEnd) onEnd();
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = () => {
        console.warn('ElevenLabs audio playback failed, falling back to Web Speech.');
        this.fallbackWebSpeech(text, onStart, onEnd);
      };

      await audio.play();
    } catch (err) {
      console.warn('ElevenLabs API unavailable/quota limit, using Web Speech API:', err);
      this.fallbackWebSpeech(text, onStart, onEnd);
    }
  }

  public stopSpeaking() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private fallbackWebSpeech(text: string, onStart?: () => void, onEnd?: () => void) {
    if (!('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // slightly relaxed soothing pace
    utterance.pitch = 1.05;

    // Pick a pleasant voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.lang.startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };
    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const speechService = new SpeechService();
