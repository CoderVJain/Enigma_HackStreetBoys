import RecordRTC, { StereoAudioRecorder } from 'recordrtc';

export interface AudioRecorderConfig {
  sampleRate?: number;
  numberOfAudioChannels?: number;
  desiredSampRate?: number;
  bufferSize?: number;
  timeSlice?: number;
}

export interface AudioRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  recorder: RecordRTC | null;
  stream: MediaStream | null;
  audioBlob: Blob | null;
  duration: number;
}

export class AudioRecorder {
  private config: AudioRecorderConfig;
  private state: AudioRecorderState;
  private onDataAvailable?: (blob: Blob) => void;
  private onStateChange?: (state: AudioRecorderState) => void;

  constructor(config: AudioRecorderConfig = {}) {
    this.config = {
      sampleRate: 44100,
      numberOfAudioChannels: 1,
      desiredSampRate: 16000,
      bufferSize: 4096,
      timeSlice: 1000, // 1 second chunks
      ...config
    };

    this.state = {
      isRecording: false,
      isPaused: false,
      recorder: null,
      stream: null,
      audioBlob: null,
      duration: 0
    };
  }

  // Set callback for data chunks
  setOnDataAvailable(callback: (blob: Blob) => void) {
    this.onDataAvailable = callback;
  }

  // Set callback for state changes
  setOnStateChange(callback: (state: AudioRecorderState) => void) {
    this.onStateChange = callback;
  }

  // Request microphone permission and initialize
  async initialize(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: this.config.sampleRate,
          channelCount: this.config.numberOfAudioChannels,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      this.state.stream = stream;
      this.emitStateChange();
    } catch (error) {
      console.error('Failed to initialize microphone:', error);
      throw new Error('Microphone access denied or not available');
    }
  }

  // Start recording
  async startRecording(): Promise<void> {
    if (!this.state.stream) {
      await this.initialize();
    }

    if (this.state.isRecording) {
      console.warn('Recording already in progress');
      return;
    }

    try {
      const options = {
        type: 'audio',
        mimeType: 'audio/wav',
        recorderType: StereoAudioRecorder,
        numberOfAudioChannels: this.config.numberOfAudioChannels,
        desiredSampRate: this.config.desiredSampRate,
        bufferSize: this.config.bufferSize,
        timeSlice: this.config.timeSlice,
        ondataavailable: (blob: Blob) => {
          if (this.onDataAvailable) {
            this.onDataAvailable(blob);
          }
        }
      };

      this.state.recorder = new RecordRTC(this.state.stream!, options);
      this.state.recorder.startRecording();
      this.state.isRecording = true;
      this.state.isPaused = false;

      // Start duration tracking
      this.startDurationTracking();
      this.emitStateChange();
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  // Stop recording
  async stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.state.recorder || !this.state.isRecording) {
        reject(new Error('No active recording to stop'));
        return;
      }

      this.state.recorder.stopRecording(() => {
        const blob = this.state.recorder!.getBlob();
        this.state.audioBlob = blob;
        this.state.isRecording = false;
        this.state.isPaused = false;
        
        this.stopDurationTracking();
        this.emitStateChange();
        resolve(blob);
      });
    });
  }

  // Pause recording
  pauseRecording(): void {
    if (this.state.recorder && this.state.isRecording) {
      this.state.recorder.pauseRecording();
      this.state.isPaused = true;
      this.emitStateChange();
    }
  }

  // Resume recording
  resumeRecording(): void {
    if (this.state.recorder && this.state.isPaused) {
      this.state.recorder.resumeRecording();
      this.state.isPaused = false;
      this.emitStateChange();
    }
  }

  // Get current state
  getState(): AudioRecorderState {
    return { ...this.state };
  }

  // Check if microphone is supported
  static isSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  // Get available audio devices
  static async getAudioDevices(): Promise<MediaDeviceInfo[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'audioinput');
    } catch (error) {
      console.error('Failed to get audio devices:', error);
      return [];
    }
  }

  // Clean up resources
  destroy(): void {
    this.stopRecording().catch(() => {}); // Ignore errors on cleanup
    
    if (this.state.stream) {
      this.state.stream.getTracks().forEach(track => track.stop());
      this.state.stream = null;
    }

    if (this.state.recorder) {
      this.state.recorder.destroy();
      this.state.recorder = null;
    }

    this.stopDurationTracking();
    this.state = {
      isRecording: false,
      isPaused: false,
      recorder: null,
      stream: null,
      audioBlob: null,
      duration: 0
    };
  }

  // Private methods
  private durationInterval?: number;

  private startDurationTracking(): void {
    this.state.duration = 0;
    this.durationInterval = window.setInterval(() => {
      this.state.duration += 100;
      this.emitStateChange();
    }, 100);
  }

  private stopDurationTracking(): void {
    if (this.durationInterval) {
      clearInterval(this.durationInterval);
      this.durationInterval = undefined;
    }
  }

  private emitStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange({ ...this.state });
    }
  }
}

// Audio Player utilities
export class AudioPlayer {
  private audioElement: HTMLAudioElement;
  private onStateChange?: (state: AudioPlayerState) => void;

  constructor() {
    this.audioElement = new Audio();
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.audioElement.addEventListener('loadstart', () => this.emitStateChange());
    this.audioElement.addEventListener('canplay', () => this.emitStateChange());
    this.audioElement.addEventListener('play', () => this.emitStateChange());
    this.audioElement.addEventListener('pause', () => this.emitStateChange());
    this.audioElement.addEventListener('ended', () => this.emitStateChange());
    this.audioElement.addEventListener('error', () => this.emitStateChange());
  }

  // Set callback for state changes
  setOnStateChange(callback: (state: AudioPlayerState) => void): void {
    this.onStateChange = callback;
  }

  // Play audio from URL
  async playFromUrl(url: string): Promise<void> {
    try {
      this.audioElement.src = url;
      await this.audioElement.play();
    } catch (error) {
      console.error('Failed to play audio from URL:', error);
      throw error;
    }
  }

  // Play audio from Blob
  async playFromBlob(blob: Blob): Promise<void> {
    try {
      const url = URL.createObjectURL(blob);
      this.audioElement.src = url;
      await this.audioElement.play();
      
      // Clean up object URL when playback ends
      this.audioElement.addEventListener('ended', () => {
        URL.revokeObjectURL(url);
      }, { once: true });
    } catch (error) {
      console.error('Failed to play audio from Blob:', error);
      throw error;
    }
  }

  // Play audio from base64 data
  async playFromBase64(base64Data: string, mimeType: string = 'audio/wav'): Promise<void> {
    try {
      const blob = this.base64ToBlob(base64Data, mimeType);
      await this.playFromBlob(blob);
    } catch (error) {
      console.error('Failed to play audio from base64:', error);
      throw error;
    }
  }

  // Control methods
  pause(): void {
    this.audioElement.pause();
  }

  resume(): void {
    this.audioElement.play();
  }

  stop(): void {
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
  }

  setVolume(volume: number): void {
    this.audioElement.volume = Math.max(0, Math.min(1, volume));
  }

  // Get current state
  getState(): AudioPlayerState {
    return {
      isPlaying: !this.audioElement.paused,
      isLoading: this.audioElement.readyState < 3,
      currentTime: this.audioElement.currentTime,
      duration: this.audioElement.duration || 0,
      volume: this.audioElement.volume,
      hasError: this.audioElement.error !== null
    };
  }

  // Utility methods
  private base64ToBlob(base64: string, mimeType: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }

  private emitStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange(this.getState());
    }
  }

  // Clean up
  destroy(): void {
    this.stop();
    this.audioElement.removeEventListener('loadstart', () => {});
    this.audioElement.removeEventListener('canplay', () => {});
    this.audioElement.removeEventListener('play', () => {});
    this.audioElement.removeEventListener('pause', () => {});
    this.audioElement.removeEventListener('ended', () => {});
    this.audioElement.removeEventListener('error', () => {});
  }
}

export interface AudioPlayerState {
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  hasError: boolean;
}

// Utility functions
export const formatDuration = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      // Remove data URL prefix
      const base64Data = base64.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};