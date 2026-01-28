// Sound Service - Quản lý âm thanh cho game

class SoundService {
  private sounds: { [key: string]: HTMLAudioElement } = {};
  private isMuted: boolean = false;
  private isLoaded: boolean = false;

  constructor() {
    this.initSounds();
  }

  private initSounds() {
    // Khởi tạo với đúng tên file MP3 của bạn:
    // Background.mp3, Correct.mp3, Waiting.mp3, Wrong.mp3
    this.sounds = {
      correct: new Audio('/sounds/Correct.mp3'),
      incorrect: new Audio('/sounds/Wrong.mp3'),
      waiting: new Audio('/sounds/Waiting.mp3'),
      background: new Audio('/sounds/Background.mp3'),
    };

    // Preload sounds
    Object.entries(this.sounds).forEach(([key, sound]) => {
      sound.load();
      sound.volume = key === 'background' ? 0.3 : 0.5;
    });

    // Background music loop
    this.sounds.background.loop = true;

    this.isLoaded = true;
  }

  // Background music controls
  playBackground() {
    if (this.isMuted || !this.isLoaded) return;
    this.sounds.background?.play().catch(err => {
      console.log('Background music error:', err);
    });
  }

  stopBackground() {
    if (this.sounds.background) {
      this.sounds.background.pause();
      this.sounds.background.currentTime = 0;
    }
  }

  playWaiting() {
    this.play('waiting');
  }

  play(soundName: string) {
    if (this.isMuted || !this.isLoaded) return;

    const sound = this.sounds[soundName];
    if (sound) {
      // Clone để có thể play nhiều lần liên tiếp
      const clone = sound.cloneNode() as HTMLAudioElement;
      clone.volume = sound.volume;
      clone.play().catch(err => {
        console.log('Sound play error:', err);
      });
    }
  }

  playCorrect() {
    this.play('correct');
  }

  playIncorrect() {
    this.play('incorrect');
  }

  playSelect() {
    this.play('waiting'); // Sử dụng Waiting.mp3
  }

  playTick() {
    this.play('waiting'); // Sử dụng Waiting.mp3
  }

  playWin() {
    this.play('correct'); // Sử dụng Correct.mp3
  }

  playGameOver() {
    this.play('incorrect'); // Sử dụng Wrong.mp3
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.sounds.background?.pause();
    }
    return this.isMuted;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  isSoundMuted(): boolean {
    return this.isMuted;
  }

  setVolume(volume: number) {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    Object.values(this.sounds).forEach(sound => {
      sound.volume = clampedVolume;
    });
  }
}

// Singleton instance
export const soundService = new SoundService();

export default soundService;
