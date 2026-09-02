import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { inputManager } from './InputManager';

export interface LandmarkPoint {
  x: number;
  y: number;
  z?: number;
}

export class FingerAdapter {
  private handLandmarker: HandLandmarker | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private isRunning: boolean = false;
  private animFrameId: number | null = null;

  // Cached landmarks for rendering
  private currentLandmarks: LandmarkPoint[] = [];

  // Calibration neutral point & scaling
  private scaleX: number = 1.6;
  private scaleY: number = 1.6;

  private onTrackingStatus?: (status: { tracking: boolean; message: string }) => void;

  public setTrackingStatusCallback(cb: typeof this.onTrackingStatus) {
    this.onTrackingStatus = cb;
  }

  public async initialize(): Promise<boolean> {
    try {
      if (this.handLandmarker) return true;

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      } catch (gpuErr) {
        console.warn('GPU delegate failed for HandLandmarker, falling back to CPU:', gpuErr);
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      }

      return true;
    } catch (err) {
      console.warn('MediaPipe HandLandmarker initialization error:', err);
      if (this.onTrackingStatus) {
        this.onTrackingStatus({ tracking: false, message: 'Could not load hand tracking model.' });
      }
      return false;
    }
  }

  public async startCamera(video: HTMLVideoElement): Promise<boolean> {
    this.videoElement = video;
    const initialized = await this.initialize();
    if (!initialized) return false;

    try {
      if (!video.srcObject) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        });
        this.videoElement.srcObject = stream;
      }

      await this.videoElement.play();

      if (!this.isRunning) {
        this.isRunning = true;
        this.detectLoop();
      }
      return true;
    } catch (err: any) {
      console.error('Camera permission denied or camera missing:', err);
      if (this.onTrackingStatus) {
        this.onTrackingStatus({ tracking: false, message: 'Camera permission denied or unavailable.' });
      }
      return false;
    }
  }

  public getHandLandmarks(): LandmarkPoint[] {
    return this.currentLandmarks;
  }

  private detectLoop = () => {
    if (!this.isRunning || !this.videoElement || !this.handLandmarker) return;

    if (this.videoElement.readyState >= 2) {
      const startTimeMs = performance.now();
      const results = this.handLandmarker.detectForVideo(this.videoElement, startTimeMs);

      if (results.landmarks && results.landmarks.length > 0) {
        const hand = results.landmarks[0];
        this.currentLandmarks = hand.map(pt => ({
          x: 1.0 - pt.x, // Mirrored normalized X
          y: pt.y,
          z: pt.z,
        }));

        const indexTip = hand[8]; // INDEX_FINGER_TIP landmark

        // Mirror X coordinate for intuitive webcam mirror effect
        const rawX = 1.0 - indexTip.x;
        const rawY = indexTip.y;

        // Apply scale & mapping centered around neutral
        const mappedX = (rawX - 0.5) * this.scaleX + 0.5;
        const mappedY = (rawY - 0.5) * this.scaleY + 0.5;

        const screenX = Math.max(0, Math.min(window.innerWidth, mappedX * window.innerWidth));
        const screenY = Math.max(0, Math.min(window.innerHeight, mappedY * window.innerHeight));

        inputManager.updateRawInput(screenX, screenY, true, 'finger');

        if (this.onTrackingStatus) {
          this.onTrackingStatus({ tracking: true, message: 'Hand & Index Fingertip Active' });
        }
      } else {
        this.currentLandmarks = [];
        const curr = inputManager.getCurrentInput();
        inputManager.updateRawInput(curr.x, curr.y, false, 'finger');

        if (this.onTrackingStatus) {
          this.onTrackingStatus({ tracking: false, message: 'Searching for hand in camera...' });
        }
      }
    }

    this.animFrameId = requestAnimationFrame(this.detectLoop);
  };

  public stop() {
    this.isRunning = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.videoElement && this.videoElement.srcObject) {
      const stream = this.videoElement.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      this.videoElement.srcObject = null;
    }

    this.currentLandmarks = [];
    const curr = inputManager.getCurrentInput();
    inputManager.updateRawInput(curr.x, curr.y, false, 'finger');
  }
}

export const fingerAdapter = new FingerAdapter();
