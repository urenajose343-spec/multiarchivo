// Audio / Voice Note recorder utility using standard MediaRecorder API

export interface RecordingResult {
  blob: Blob;
  base64: string;
  duration: number; // in seconds
  mimeType: string;
  blobUrl: string;
}

export function getSupportedAudioMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return 'audio/webm';
  }
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }
  return '';
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function base64ToBlobUrl(base64: string, mimeType: string): string {
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch (err) {
    console.warn('Error converting base64 to blob url:', err);
    return '';
  }
}

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private startTime: number = 0;
  private durationInterval: any = null;
  private onDurationUpdate?: (seconds: number) => void;

  public isRecording: boolean = false;

  async start(onDurationUpdate?: (seconds: number) => void): Promise<boolean> {
    try {
      this.onDurationUpdate = onDurationUpdate;
      this.audioChunks = [];

      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const mimeType = getSupportedAudioMimeType();
      const options: MediaRecorderOptions = mimeType ? { mimeType } : {};

      this.mediaRecorder = new MediaRecorder(this.stream, options);

      this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.startTime = Date.now();
      this.isRecording = true;
      this.mediaRecorder.start(200); // 200ms slice for smooth recording

      if (this.onDurationUpdate) {
        this.durationInterval = setInterval(() => {
          const secs = (Date.now() - this.startTime) / 1000;
          this.onDurationUpdate?.(secs);
        }, 100);
      }

      return true;
    } catch (err: any) {
      console.error('Error starting audio recording:', err);
      this.cleanup();
      throw err;
    }
  }

  async stop(): Promise<RecordingResult | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        this.cleanup();
        resolve(null);
        return;
      }

      const calculatedDuration = (Date.now() - this.startTime) / 1000;

      this.mediaRecorder.onstop = async () => {
        try {
          const finalMimeType = this.mediaRecorder?.mimeType || 'audio/webm';
          const blob = new Blob(this.audioChunks, { type: finalMimeType });
          const blobUrl = URL.createObjectURL(blob);
          const base64 = await blobToBase64(blob);

          const result: RecordingResult = {
            blob,
            base64,
            duration: Math.max(1, Math.round(calculatedDuration)),
            mimeType: finalMimeType,
            blobUrl,
          };

          this.cleanup();
          resolve(result);
        } catch (e) {
          console.error('Error stopping recording:', e);
          this.cleanup();
          resolve(null);
        }
      };

      try {
        this.mediaRecorder.stop();
      } catch (e) {
        this.cleanup();
        resolve(null);
      }
    });
  }

  cancel() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {}
    }
    this.cleanup();
  }

  private cleanup() {
    if (this.durationInterval) {
      clearInterval(this.durationInterval);
      this.durationInterval = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isRecording = false;
  }
}
