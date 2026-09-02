import { io, Socket } from 'socket.io-client';
import { inputManager } from './InputManager';

export interface GyroMotionPayload {
  roomId: string;
  x: number; // 0..1 normalized phone tilt/drag
  y: number; // 0..1 normalized phone tilt/drag
  active: boolean;
  timestamp: number;
}

export class GyroAdapter {
  private socket: Socket | null = null;
  private roomId: string | null = null;
  private isConnected: boolean = false;
  private isMobileConnected: boolean = false;

  private onStatusChange?: (status: { connected: boolean; mobileConnected: boolean; roomId: string | null }) => void;
  private onGameStartedCallback?: () => void;

  public setStatusCallback(cb: typeof this.onStatusChange) {
    this.onStatusChange = cb;
  }

  public setGameStartedCallback(cb: () => void) {
    this.onGameStartedCallback = cb;
  }

  public connect(serverUrl?: string) {
    if (this.socket) return;

    // Use current origin or target server
    const target = serverUrl || window.location.origin;
    this.socket = io(target, {
      reconnectionAttempts: 10,
      timeout: 5000,
    });

    this.socket.on('connect', () => {
      this.isConnected = true;
      this.notifyStatus();
      // Request desktop room creation
      this.socket?.emit('room:create');
    });

    this.socket.on('room:created', (data: { roomId: string }) => {
      this.roomId = data.roomId;
      this.notifyStatus();
    });

    this.socket.on('mobile:connected', () => {
      this.isMobileConnected = true;
      this.notifyStatus();
    });

    this.socket.on('mobile:disconnected', () => {
      this.isMobileConnected = false;
      this.notifyStatus();
    });

    this.socket.on('game:started', () => {
      if (this.onGameStartedCallback) {
        this.onGameStartedCallback();
      }
    });

    this.socket.on('controller:motion', (payload: GyroMotionPayload) => {
      if (inputManager.getControlMode() === 'gyro') {
        const screenX = payload.x * window.innerWidth;
        const screenY = payload.y * window.innerHeight;
        inputManager.updateRawInput(screenX, screenY, payload.active, 'gyro');
      }
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      this.isMobileConnected = false;
      this.notifyStatus();
    });
  }

  public startGame() {
    if (this.socket && this.roomId) {
      this.socket.emit('game:start', { roomId: this.roomId });
    }
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.isMobileConnected = false;
    this.roomId = null;
    this.notifyStatus();
  }

  public getRoomId(): string | null {
    return this.roomId;
  }

  private notifyStatus() {
    if (this.onStatusChange) {
      this.onStatusChange({
        connected: this.isConnected,
        mobileConnected: this.isMobileConnected,
        roomId: this.roomId,
      });
    }
  }
}

export const gyroAdapter = new GyroAdapter();
