import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { inputManager } from './InputManager';
import { LandmarkPoint } from './FingerAdapter';

export class NoseAdapter {
  private faceLandmarker: FaceLandmarker | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private isRunning: boolean = false;
  private animFrameId: number | null = null;

  // Cached landmarks for rendering
  private currentLandmarks: LandmarkPoint[] = [];
  private currentNosePos: LandmarkPoint | null = null;

  // Sensitivity multiplier for head/nose movement
  private scaleX: number = 2.4;
  private scaleY: number = 2.4;

  private onTrackingStatus?: (status: { tracking: boolean; message: string }) => void;

  public setTrackingStatusCallback(cb: typeof this.onTrackingStatus) {
    this.onTrackingStatus = cb;
  }

  public async initialize(): Promise<boolean> {
    try {
      if (this.faceLandmarker) return true;

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      try {
        this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
        });
      } catch (gpuErr) {
        console.warn('GPU delegate failed for FaceLandmarker, falling back to CPU:', gpuErr);
        this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numFaces: 1,
        });
      }

      return true;
    } catch (err) {
      console.warn('MediaPipe FaceLandmarker init error:', err);
      if (this.onTrackingStatus) {
        this.onTrackingStatus({ tracking: false, message: 'Could not load face tracking model.' });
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

  public getFaceLandmarks(): LandmarkPoint[] {
    return this.currentLandmarks;
  }

  public getNosePosition(): LandmarkPoint | null {
    return this.currentNosePos;
  }

  private detectLoop = () => {
    if (!this.isRunning || !this.videoElement || !this.faceLandmarker) return;

    if (this.videoElement.readyState >= 2) {
      const startTimeMs = performance.now();
      const results = this.faceLandmarker.detectForVideo(this.videoElement, startTimeMs);

      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        const face = results.faceLandmarks[0];
        this.currentLandmarks = face.map(pt => ({
          x: 1.0 - pt.x,
          y: pt.y,
          z: pt.z,
        }));

        const noseTip = face[1]; // NOSE_TIP landmark #1 in MediaPipe Face Mesh

        // Mirror X coordinate
        const rawX = 1.0 - noseTip.x;
        const rawY = noseTip.y;
        this.currentNosePos = { x: rawX, y: rawY };

        // Map nose translation from center (0.5, 0.5) to screen with scale sensitivity
        const mappedX = (rawX - 0.5) * this.scaleX + 0.5;
        const mappedY = (rawY - 0.5) * this.scaleY + 0.5;

        const screenX = Math.max(0, Math.min(window.innerWidth, mappedX * window.innerWidth));
        const screenY = Math.max(0, Math.min(window.innerHeight, mappedY * window.innerHeight));

        inputManager.updateRawInput(screenX, screenY, true, 'nose');

        if (this.onTrackingStatus) {
          this.onTrackingStatus({ tracking: true, message: 'Face & Nose Tracking Active' });
        }
      } else {
        this.currentLandmarks = [];
        this.currentNosePos = null;
        const curr = inputManager.getCurrentInput();
        inputManager.updateRawInput(curr.x, curr.y, false, 'nose');

        if (this.onTrackingStatus) {
          this.onTrackingStatus({ tracking: false, message: 'Searching for face in camera...' });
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
    this.currentNosePos = null;
    const curr = inputManager.getCurrentInput();
    inputManager.updateRawInput(curr.x, curr.y, false, 'nose');
  }
}

export const noseAdapter = new NoseAdapter();
